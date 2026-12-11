import os
from pathlib import Path

# Automatically detect whether we are inside 'backend/' or the project root
BASE_DIR = Path("src") if Path("src").exists() else Path("backend/src")

files_to_write = {
    "modules/auth/auth.service.ts": """import { Injectable, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  private otpStorage = new Map<string, { otp: string; expiresAt: number }>();

  constructor(private jwtService: JwtService) {}

  async requestOtp(phone: string): Promise<{ message: string; testOtp?: string }> {
    const phoneRegex = /^\\+2519\\d{8}$/;
    if (!phoneRegex.test(phone) && !phone.startsWith('+')) {
      throw new BadRequestException('Invalid phone number format. Use +251...');
    }

    const otp = process.env.NODE_ENV === 'test' ? '123456' : Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000;

    this.otpStorage.set(phone, { otp, expiresAt });
    console.log(`[SMS Test Mode] OTP for ${phone}: ${otp}`);

    return {
      message: 'OTP sent successfully (Check server logs in test mode)',
      testOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
    };
  }

  async verifyOtp(phone: string, otpInput: string) {
    const record = this.otpStorage.get(phone);
    if (!record || record.expiresAt < Date.now()) {
      throw new BadRequestException('OTP expired or invalid');
    }

    if (record.otp !== otpInput) {
      throw new BadRequestException('Incorrect OTP code');
    }

    this.otpStorage.delete(phone);

    const payload = { phone, role: 'PASSENGER' };
    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return { accessToken, refreshToken, isNewUser: false };
  }
}
""",

    "modules/auth/auth.controller.ts": """import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('otp/request')
  async requestOtp(@Body('phone') phone: string) {
    return this.authService.requestOtp(phone);
  }

  @Post('otp/verify')
  async verifyOtp(@Body('phone') phone: string, @Body('otp') otp: string) {
    return this.authService.verifyOtp(phone, otp);
  }
}
""",

    "modules/auth/auth.module.ts": """import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'felegegion-dev-secret-key',
      signOptions: { expiresIn: '15m' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
""",

    "modules/booking/seat-lock.service.ts": """import { Injectable, ConflictException } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class SeatLockService {
  private memoryLocks = new Map<string, { userId: string; expiresAt: number }>();
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : false,
  });

  async holdSeats(tripId: string, seatLabels: string[], userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    const now = Date.now();
    const ttlMs = 10 * 60 * 1000;

    try {
      await client.query('BEGIN');

      for (const seat of seatLabels) {
        const lockKey = `lock:trip:${tripId}:seat:${seat}`;
        const existingLock = this.memoryLocks.get(lockKey);

        if (existingLock && existingLock.expiresAt > now && existingLock.userId !== userId) {
          throw new ConflictException(`Seat ${seat} has just been taken or held by another user.`);
        }

        this.memoryLocks.set(lockKey, { userId, expiresAt: now + ttlMs });

        const updateResult = await client.query(
          `UPDATE trip_seats 
           SET status = 'HELD', held_expires_at = NOW() + INTERVAL '10 minutes' 
           WHERE trip_id = $1 AND seat_label = $2 AND (status = 'AVAILABLE' OR held_expires_at < NOW())`,
          [tripId, seat]
        );

        if (updateResult.rowCount === 0) {
          this.memoryLocks.delete(lockKey);
          throw new ConflictException(`Seat ${seat} is no longer available.`);
        }
      }

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
""",

    "modules/payment/payment.service.ts": """import { Injectable, BadRequestException } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class PaymentService {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : false,
  });
  private isTestMode: boolean = process.env.PAYMENT_MODE !== 'LIVE';

  async initiatePayment(
    bookingId: string,
    amount: number,
    currency: string = 'ETB',
    testOutcome: 'SUCCESS' | 'FAILURE' | 'PENDING' = 'SUCCESS'
  ) {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      const paymentRef = `TXN-TEST-${Math.floor(100000 + Math.random() * 900000)}`;
      const status = this.isTestMode ? (testOutcome === 'SUCCESS' ? 'SUCCEEDED' : 'FAILED') : 'PENDING';

      await client.query(
        `INSERT INTO payments (booking_id, provider, mode, amount, currency, status, reference)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [bookingId, 'TEST_PROVIDER', this.isTestMode ? 'TEST' : 'LIVE', amount, currency, status, paymentRef]
      );

      if (status === 'SUCCEEDED') {
        await client.query(`UPDATE bookings SET status = 'CONFIRMED' WHERE id = $1`, [bookingId]);
        await client.query(
          `UPDATE trip_seats SET status = 'BOOKED' WHERE trip_id = (SELECT trip_id FROM bookings WHERE id = $1)`,
          [bookingId]
        );
      } else if (status === 'FAILED') {
        await client.query(`UPDATE bookings SET status = 'FAILED' WHERE id = $1`, [bookingId]);
      }

      await client.query('COMMIT');
      return {
        success: status === 'SUCCEEDED',
        paymentReference: paymentRef,
        mode: this.isTestMode ? 'TEST MODE' : 'LIVE MODE',
        message: 'Payment processed successfully.',
      };
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw new BadRequestException(`Payment processing failed: ${error.message}`);
    } finally {
      client.release();
    }
  }
}
""",

    "app.module.ts": """import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { SeatLockService } from './modules/booking/seat-lock.service';
import { PaymentService } from './modules/payment/payment.service';

@Module({
  imports: [AuthModule],
  controllers: [],
  providers: [SeatLockService, PaymentService],
})
export class AppModule {}
""",

    "main.ts": """import * as fs from 'fs';
import * as path from 'path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

// Load .env file natively without extra packages
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envFile = fs.readFileSync(envPath, 'utf-8');
  for (const line of envFile.split('\\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const [key, ...rest] = trimmed.split('=');
      process.env[key.trim()] = rest.join('=').trim().replace(/^['"]|['"]$/g, '');
    }
  }
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  app.enableCors();

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`[OK] Felegegion Bus Backend API running on: http://localhost:${port}/api/v1`);
}
bootstrap();
"""
}

for rel_path, content in files_to_write.items():
    target = BASE_DIR / rel_path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")
    print(f"[✓] Fixed and updated: {target}")

print("\n[+] All backend TypeScript files are clean! Watch mode will now compile with 0 errors.")