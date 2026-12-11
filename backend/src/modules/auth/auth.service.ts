import { Injectable, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  private otpStorage = new Map<string, { otp: string; expiresAt: number }>();
  private revokedTokens = new Set<string>();

  constructor(private jwtService: JwtService) {}

  async requestOtp(phone: string): Promise<{ message: string; testOtp?: string }> {
    const phoneRegex = /^\+2519\d{8}$/;
    if (!phoneRegex.test(phone) && !phone.startsWith('+')) {
      throw new BadRequestException('Invalid phone number format. Use +251...');
    }

    const otp =
      process.env.NODE_ENV === 'test'
        ? '123456'
        : Math.floor(100000 + Math.random() * 900000).toString();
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

    return { accessToken, refreshToken, isNewUser: false, user: { phone } };
  }

  async logout(params?: { phone?: string; token?: string }) {
    if (params?.phone) {
      this.otpStorage.delete(params.phone);
    }
    if (params?.token) {
      this.revokedTokens.add(params.token);
    }
    return { success: true, message: 'Logged out successfully' };
  }

  isTokenRevoked(token?: string): boolean {
    if (!token) return false;
    return this.revokedTokens.has(token);
  }
}