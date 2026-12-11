from pathlib import Path

BASE_DIR = Path("src") if Path("src").exists() else Path("backend/src")

files = {
    "database/database.service.ts": """import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { Pool, PoolClient } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);
  public pool: Pool;

  constructor() {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl || dbUrl.includes('your_user:your_password')) {
      this.logger.warn('DATABASE_URL is not configured in backend/.env yet! Please add your Neon connection string.');
    }
    this.pool = new Pool({
      connectionString: dbUrl,
      ssl: dbUrl && !dbUrl.includes('localhost') ? { rejectUnauthorized: false } : false,
    });
  }

  async onModuleInit() {
    if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('your_user:your_password')) {
      return;
    }
    try {
      await this.initializeSchema();
      await this.seedInitialData();
      this.logger.log('Neon PostgreSQL schema verified and initial bilingual data ready.');
    } catch (err: any) {
      this.logger.error(`Database initialization error: ${err.message}`);
    }
  }

  async query(text: string, params?: any[]) {
    return this.pool.query(text, params);
  }

  async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }

  private async initializeSchema() {
    await this.pool.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

      CREATE TABLE IF NOT EXISTS companies (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name JSONB NOT NULL,
        logo TEXT,
        contact_phone VARCHAR(50),
        status VARCHAR(50) DEFAULT 'ACTIVE',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        phone VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(255),
        gender VARCHAR(20),
        date_of_birth DATE,
        email VARCHAR(255),
        language VARCHAR(10) DEFAULT 'en',
        role VARCHAR(50) DEFAULT 'PASSENGER',
        status VARCHAR(50) DEFAULT 'ACTIVE',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS bus_types (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        company_id UUID REFERENCES companies(id),
        name JSONB NOT NULL,
        description JSONB,
        amenities JSONB DEFAULT '[]',
        default_layout JSONB NOT NULL
      );

      CREATE TABLE IF NOT EXISTS buses (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        company_id UUID REFERENCES companies(id),
        plate_number VARCHAR(50) UNIQUE NOT NULL,
        name_code VARCHAR(100),
        bus_type_id UUID REFERENCES bus_types(id),
        capacity INT DEFAULT 45,
        status VARCHAR(50) DEFAULT 'ACTIVE',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS stations (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        city JSONB NOT NULL,
        name JSONB NOT NULL,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8)
      );

      CREATE TABLE IF NOT EXISTS routes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        company_id UUID REFERENCES companies(id),
        name JSONB NOT NULL,
        origin_station_id UUID REFERENCES stations(id),
        destination_station_id UUID REFERENCES stations(id),
        distance_km INT DEFAULT 100,
        duration_minutes INT DEFAULT 120
      );

      CREATE TABLE IF NOT EXISTS trips (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        route_id UUID REFERENCES routes(id),
        bus_id UUID REFERENCES buses(id),
        departure_at TIMESTAMP WITH TIME ZONE NOT NULL,
        status VARCHAR(50) DEFAULT 'SCHEDULED',
        base_price INT NOT NULL,
        currency VARCHAR(10) DEFAULT 'ETB'
      );

      CREATE TABLE IF NOT EXISTS trip_seats (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
        seat_label VARCHAR(20) NOT NULL,
        category VARCHAR(50) DEFAULT 'Standard',
        price INT NOT NULL,
        status VARCHAR(20) DEFAULT 'AVAILABLE',
        held_by VARCHAR(100),
        held_expires_at TIMESTAMP WITH TIME ZONE,
        UNIQUE(trip_id, seat_label)
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_phone VARCHAR(50) NOT NULL,
        trip_id UUID REFERENCES trips(id),
        status VARCHAR(50) DEFAULT 'PENDING',
        total_amount INT NOT NULL,
        currency VARCHAR(10) DEFAULT 'ETB',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS tickets (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
        seat_label VARCHAR(20) NOT NULL,
        passenger_name VARCHAR(255) NOT NULL,
        passenger_phone VARCHAR(50) NOT NULL,
        qr_code TEXT UNIQUE NOT NULL,
        boarded_at TIMESTAMP WITH TIME ZONE,
        status VARCHAR(20) DEFAULT 'VALID'
      );

      CREATE TABLE IF NOT EXISTS payments (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        booking_id UUID REFERENCES bookings(id),
        provider VARCHAR(50) NOT NULL,
        mode VARCHAR(20) DEFAULT 'TEST',
        amount INT NOT NULL,
        currency VARCHAR(10) DEFAULT 'ETB',
        status VARCHAR(50) NOT NULL,
        reference VARCHAR(100) UNIQUE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  private async seedInitialData() {
    const existing = await this.pool.query('SELECT COUNT(*) FROM companies');
    if (parseInt(existing.rows[0].count, 10) > 0) {
      return;
    }

    this.logger.log('Seeding initial Felegegion Bus bilingual (EN/AM) data...');

    const compRes = await this.pool.query(
      `INSERT INTO companies (name, contact_phone) VALUES ($1, $2) RETURNING id`,
      [JSON.stringify({ en: 'Felegegion Bus', am: 'ፈለገጊዮን ባስ' }), '+251911000000']
    );
    const companyId = compRes.rows[0].id;

    // Seed Bilingual Stations
    const addisRes = await this.pool.query(
      `INSERT INTO stations (city, name, latitude, longitude) VALUES ($1, $2, 9.0108, 38.7613) RETURNING id`,
      [JSON.stringify({ en: 'Addis Ababa', am: 'አዲስ አበባ' }), JSON.stringify({ en: 'Meskel Square Terminal', am: 'መስቀል አደባባይ ተርሚናል' })]
    );
    const bahirDarRes = await this.pool.query(
      `INSERT INTO stations (city, name, latitude, longitude) VALUES ($1, $2, 11.5936, 37.3908) RETURNING id`,
      [JSON.stringify({ en: 'Bahir Dar', am: 'ባህር ዳር' }), JSON.stringify({ en: 'Bahir Dar Main Station', am: 'ባህር ዳር ዋና መናኸሪያ' })]
    );
    const hawassaRes = await this.pool.query(
      `INSERT INTO stations (city, name, latitude, longitude) VALUES ($1, $2, 7.0504, 38.4955) RETURNING id`,
      [JSON.stringify({ en: 'Hawassa', am: 'ሀዋሳ' }), JSON.stringify({ en: 'Hawassa Bus Terminal', am: 'ሀዋሳ መናኸሪያ' })]
    );

    // Seed Dynamic 2x2 Seat Layout
    const cells = [];
    for (let r = 1; r <= 5; r++) {
      cells.push({ r, c: 1, type: 'seat', label: `${r}A`, category: r === 1 ? 'VIP' : 'Standard' });
      cells.push({ r, c: 2, type: 'seat', label: `${r}B`, category: r === 1 ? 'VIP' : 'Standard' });
      cells.push({ r, c: 3, type: 'aisle' });
      cells.push({ r, c: 4, type: 'seat', label: `${r}C`, category: r === 1 ? 'VIP' : 'Standard' });
      cells.push({ r, c: 5, type: 'seat', label: `${r}D`, category: r === 1 ? 'VIP' : 'Standard' });
    }

    const busTypeRes = await this.pool.query(
      `INSERT INTO bus_types (company_id, name, description, amenities, default_layout) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        companyId,
        JSON.stringify({ en: 'Luxury Coach 2x2', am: 'ሉክሰሪ ባስ 2x2' }),
        JSON.stringify({ en: 'AC, Wi-Fi, USB Charging', am: 'ኤሲ፣ ዋይፋይ እና ቻርጀር ያለው' }),
        JSON.stringify(['AC', 'Wi-Fi', 'USB', 'TV']),
        JSON.stringify({ rows: 5, columns: 5, cells }),
      ]
    );
    const busTypeId = busTypeRes.rows[0].id;

    // Seed Buses with Normalized Unique Plate Numbers (Targa)
    const bus1Res = await this.pool.query(
      `INSERT INTO buses (company_id, plate_number, name_code, bus_type_id, capacity) VALUES ($1, '3-A12345', 'FG-01 Abay', $2, 20) RETURNING id`,
      [companyId, busTypeId]
    );
    const bus2Res = await this.pool.query(
      `INSERT INTO buses (company_id, plate_number, name_code, bus_type_id, capacity) VALUES ($1, '3-B67890', 'FG-02 Tana', $2, 20) RETURNING id`,
      [companyId, busTypeId]
    );

    // Seed Routes
    const route1Res = await this.pool.query(
      `INSERT INTO routes (company_id, name, origin_station_id, destination_station_id, distance_km, duration_minutes)
       VALUES ($1, $2, $3, $4, 560, 540) RETURNING id`,
      [
        companyId,
        JSON.stringify({ en: 'Addis Ababa -> Bahir Dar', am: 'አዲስ አበባ -> ባህር ዳር' }),
        addisRes.rows[0].id,
        bahirDarRes.rows[0].id,
      ]
    );

    const route2Res = await this.pool.query(
      `INSERT INTO routes (company_id, name, origin_station_id, destination_station_id, distance_km, duration_minutes)
       VALUES ($1, $2, $3, $4, 275, 240) RETURNING id`,
      [
        companyId,
        JSON.stringify({ en: 'Addis Ababa -> Hawassa', am: 'አዲስ አበባ -> ሀዋሳ' }),
        addisRes.rows[0].id,
        hawassaRes.rows[0].id,
      ]
    );

    // Seed Active Trips + Trip Seats
    const trip1Res = await this.pool.query(
      `INSERT INTO trips (route_id, bus_id, departure_at, status, base_price)
       VALUES ($1, $2, NOW() + INTERVAL '4 hours', 'SCHEDULED', 1200) RETURNING id`,
      [route1Res.rows[0].id, bus1Res.rows[0].id]
    );

    const trip2Res = await this.pool.query(
      `INSERT INTO trips (route_id, bus_id, departure_at, status, base_price)
       VALUES ($1, $2, NOW() + INTERVAL '6 hours', 'BOARDING', 650) RETURNING id`,
      [route2Res.rows[0].id, bus2Res.rows[0].id]
    );

    for (const trip of [
      { id: trip1Res.rows[0].id, price: 1200 },
      { id: trip2Res.rows[0].id, price: 650 },
    ]) {
      for (const cell of cells) {
        if (cell.type === 'seat') {
          await this.pool.query(
            `INSERT INTO trip_seats (trip_id, seat_label, category, price, status) VALUES ($1, $2, $3, $4, 'AVAILABLE')`,
            [trip.id, cell.label, cell.category, cell.category === 'VIP' ? trip.price + 150 : trip.price]
          );
        }
      }
    }
  }
}
""",

    "database/database.module.ts": """import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service';

@Global()
@Module({
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
""",

    "modules/trips/trips.service.ts": """import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class TripsService {
  constructor(private readonly db: DatabaseService) {}

  async getStations() {
    const res = await this.db.query('SELECT * FROM stations ORDER BY id ASC');
    return res.rows;
  }

  async searchTrips() {
    const res = await this.db.query(`
      SELECT 
        t.id,
        t.departure_at,
        t.status,
        t.base_price,
        t.currency,
        b.plate_number,
        b.name_code AS bus_name,
        bt.name AS bus_type,
        bt.amenities,
        r.name AS route_name,
        r.distance_km,
        r.duration_minutes,
        (SELECT COUNT(*)::int FROM trip_seats ts WHERE ts.trip_id = t.id AND (ts.status = 'AVAILABLE' OR (ts.status = 'HELD' AND ts.held_expires_at < NOW()))) AS available_seats
      FROM trips t
      JOIN buses b ON t.bus_id = b.id
      JOIN bus_types bt ON b.bus_type_id = bt.id
      JOIN routes r ON t.route_id = r.id
      ORDER BY t.departure_at ASC
    `);
    return res.rows;
  }

  async getTripDetails(tripId: string) {
    const res = await this.db.query(
      `SELECT t.*, b.plate_number, b.name_code AS bus_name, bt.name AS bus_type, bt.default_layout, r.name AS route_name
       FROM trips t
       JOIN buses b ON t.bus_id = b.id
       JOIN bus_types bt ON b.bus_type_id = bt.id
       JOIN routes r ON t.route_id = r.id
       WHERE t.id = $1`,
      [tripId]
    );
    if (res.rows.length === 0) {
      throw new NotFoundException('Trip not found');
    }
    return res.rows[0];
  }

  async getTripSeats(tripId: string) {
    // Automatically release expired holds before returning live seat map
    await this.db.query(
      `UPDATE trip_seats SET status = 'AVAILABLE', held_by = NULL, held_expires_at = NULL
       WHERE trip_id = $1 AND status = 'HELD' AND held_expires_at < NOW()`,
      [tripId]
    );
    const res = await this.db.query(
      `SELECT id, seat_label, category, price, status, held_expires_at
       FROM trip_seats WHERE trip_id = $1 ORDER BY seat_label ASC`,
      [tripId]
    );
    return res.rows;
  }
}
""",

    "modules/trips/trips.controller.ts": """import { Controller, Get, Param } from '@nestjs/common';
import { TripsService } from './trips.service';

@Controller()
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Get('stations')
  async getStations() {
    return this.tripsService.getStations();
  }

  @Get('trips/search')
  async searchTrips() {
    return this.tripsService.searchTrips();
  }

  @Get('trips/:id')
  async getTripDetails(@Param('id') id: string) {
    return this.tripsService.getTripDetails(id);
  }

  @Get('trips/:id/seats')
  async getTripSeats(@Param('id') id: string) {
    return this.tripsService.getTripSeats(id);
  }
}
""",

    "modules/booking/seat-lock.service.ts": """import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class SeatLockService {
  private memoryLocks = new Map<string, { userId: string; expiresAt: number }>();

  constructor(private readonly db: DatabaseService) {}

  async holdSeats(tripId: string, seatLabels: string[], userId: string) {
    if (!seatLabels || seatLabels.length === 0) {
      throw new BadRequestException('Please select at least one seat.');
    }
    if (seatLabels.length > 6) {
      throw new BadRequestException('Maximum 6 seats per booking allowed.');
    }

    const client = await this.db.getClient();
    const now = Date.now();
    const ttlMs = 10 * 60 * 1000;

    try {
      await client.query('BEGIN');

      for (const seat of seatLabels) {
        const lockKey = `lock:trip:${tripId}:seat:${seat}`;
        const existingLock = this.memoryLocks.get(lockKey);

        if (existingLock && existingLock.expiresAt > now && existingLock.userId !== userId) {
          throw new ConflictException(`Seat ${seat} is currently held by another passenger.`);
        }

        const updateResult = await client.query(
          `UPDATE trip_seats 
           SET status = 'HELD', held_by = $3, held_expires_at = NOW() + INTERVAL '10 minutes' 
           WHERE trip_id = $1 AND seat_label = $2 AND (status = 'AVAILABLE' OR (status = 'HELD' AND held_expires_at < NOW()))`,
          [tripId, seat, userId]
        );

        if (updateResult.rowCount === 0) {
          throw new ConflictException(`Seat ${seat} is no longer available.`);
        }

        this.memoryLocks.set(lockKey, { userId, expiresAt: now + ttlMs });
      }

      await client.query('COMMIT');
      return {
        held: true,
        tripId,
        seats: seatLabels,
        expiresInSeconds: 600,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
""",

    "modules/booking/booking.service.ts": """import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { SeatLockService } from './seat-lock.service';

@Injectable()
export class BookingService {
  constructor(
    private readonly db: DatabaseService,
    private readonly seatLockService: SeatLockService,
  ) {}

  async createBooking(body: {
    tripId: string;
    userPhone: string;
    passengers: { seatLabel: string; name: string; phone: string }[];
  }) {
    const { tripId, userPhone, passengers } = body;
    if (!passengers || passengers.length === 0) {
      throw new BadRequestException('Passengers list is required.');
    }

    const seatLabels = passengers.map((p) => p.seatLabel);
    await this.seatLockService.holdSeats(tripId, seatLabels, userPhone);

    const seatRes = await this.db.query(
      `SELECT SUM(price)::int AS total FROM trip_seats WHERE trip_id = $1 AND seat_label = ANY($2)`,
      [tripId, seatLabels]
    );
    const totalAmount = seatRes.rows[0].total || 0;

    const bookingRes = await this.db.query(
      `INSERT INTO bookings (user_phone, trip_id, status, total_amount, currency)
       VALUES ($1, $2, 'PENDING', $3, 'ETB') RETURNING *`,
      [userPhone, tripId, totalAmount]
    );
    const booking = bookingRes.rows[0];

    for (const p of passengers) {
      const qrCode = `FG-TKT-${booking.id.slice(0, 8).toUpperCase()}-${p.seatLabel}`;
      await this.db.query(
        `INSERT INTO tickets (booking_id, seat_label, passenger_name, passenger_phone, qr_code, status)
         VALUES ($1, $2, $3, $4, $5, 'PENDING_PAYMENT')`,
        [booking.id, p.seatLabel, p.name, p.phone || userPhone, qrCode]
      );
    }

    return {
      bookingId: booking.id,
      status: booking.status,
      totalAmount,
      currency: 'ETB',
      seats: seatLabels,
    };
  }

  async getBookingTickets(bookingId: string) {
    const res = await this.db.query(
      `SELECT tk.*, b.status AS booking_status, b.total_amount, tr.departure_at, bu.plate_number, bu.name_code AS bus_name, r.name AS route_name
       FROM tickets tk
       JOIN bookings b ON tk.booking_id = b.id
       JOIN trips tr ON b.trip_id = tr.id
       JOIN buses bu ON tr.bus_id = bu.id
       JOIN routes r ON tr.route_id = r.id
       WHERE tk.booking_id = $1`,
      [bookingId]
    );
    if (res.rows.length === 0) {
      throw new NotFoundException('Ticket not found');
    }
    return res.rows;
  }
}
""",

    "modules/booking/booking.controller.ts": """import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { SeatLockService } from './seat-lock.service';
import { BookingService } from './booking.service';

@Controller('bookings')
export class BookingController {
  constructor(
    private readonly seatLockService: SeatLockService,
    private readonly bookingService: BookingService,
  ) {}

  @Post('hold')
  async holdSeats(@Body() body: { tripId: string; seats: string[]; userPhone: string }) {
    return this.seatLockService.holdSeats(body.tripId, body.seats, body.userPhone || 'guest');
  }

  @Post()
  async createBooking(
    @Body()
    body: {
      tripId: string;
      userPhone: string;
      passengers: { seatLabel: string; name: string; phone: string }[];
    }
  ) {
    return this.bookingService.createBooking(body);
  }

  @Get(':id/ticket')
  async getTicket(@Param('id') id: string) {
    return this.bookingService.getBookingTickets(id);
  }
}
""",

    "modules/payment/payment.service.ts": """import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class PaymentService {
  private isTestMode: boolean = process.env.PAYMENT_MODE !== 'LIVE';

  constructor(private readonly db: DatabaseService) {}

  async initiatePayment(
    bookingId: string,
    amount: number,
    currency: string = 'ETB',
    testOutcome: 'SUCCESS' | 'FAILURE' | 'PENDING' = 'SUCCESS'
  ) {
    const client = await this.db.getClient();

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
        await client.query(`UPDATE tickets SET status = 'VALID' WHERE booking_id = $1`, [bookingId]);
        await client.query(
          `UPDATE trip_seats SET status = 'BOOKED', held_expires_at = NULL
           WHERE trip_id = (SELECT trip_id FROM bookings WHERE id = $1)
           AND seat_label IN (SELECT seat_label FROM tickets WHERE booking_id = $1)`,
          [bookingId]
        );
      } else if (status === 'FAILED') {
        await client.query(`UPDATE bookings SET status = 'FAILED' WHERE id = $1`, [bookingId]);
        await client.query(
          `UPDATE trip_seats SET status = 'AVAILABLE', held_by = NULL, held_expires_at = NULL
           WHERE trip_id = (SELECT trip_id FROM bookings WHERE id = $1)
           AND seat_label IN (SELECT seat_label FROM tickets WHERE booking_id = $1)`,
          [bookingId]
        );
      }

      await client.query('COMMIT');
      return {
        success: status === 'SUCCEEDED',
        paymentReference: paymentRef,
        mode: this.isTestMode ? 'TEST MODE' : 'LIVE MODE',
        bookingId,
        message: 'Payment processed in test mode.',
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

    "modules/payment/payment.controller.ts": """import { Controller, Post, Body } from '@nestjs/common';
import { PaymentService } from './payment.service';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('initiate')
  async initiatePayment(
    @Body()
    body: {
      bookingId: string;
      amount: number;
      currency?: string;
      testOutcome?: 'SUCCESS' | 'FAILURE' | 'PENDING';
    }
  ) {
    return this.paymentService.initiatePayment(
      body.bookingId,
      body.amount,
      body.currency || 'ETB',
      body.testOutcome || 'SUCCESS'
    );
  }
}
""",

    "modules/admin/admin.service.ts": """import { Injectable, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class AdminService {
  constructor(private readonly db: DatabaseService) {}

  async getDashboardStats() {
    const tripsCount = await this.db.query('SELECT COUNT(*)::int AS count FROM trips');
    const busesCount = await this.db.query('SELECT COUNT(*)::int AS count FROM buses');
    const bookingsCount = await this.db.query("SELECT COUNT(*)::int AS count, COALESCE(SUM(total_amount), 0)::int AS revenue FROM bookings WHERE status = 'CONFIRMED'");
    return {
      totalTrips: tripsCount.rows[0].count,
      activeBuses: busesCount.rows[0].count,
      confirmedBookings: bookingsCount.rows[0].count,
      totalRevenueEtb: bookingsCount.rows[0].revenue,
    };
  }

  async listBuses() {
    const res = await this.db.query(`
      SELECT b.*, bt.name AS bus_type_name
      FROM buses b
      LEFT JOIN bus_types bt ON b.bus_type_id = bt.id
      ORDER BY b.created_at DESC
    `);
    return res.rows;
  }

  async registerBus(body: { plateNumber: string; nameCode: string; capacity?: number }) {
    // Normalize plate number (trim, uppercase, remove spaces) per FR-FLT-03
    const normalizedPlate = body.plateNumber.trim().toUpperCase().replace(/\\s+/g, '');

    const dup = await this.db.query('SELECT id FROM buses WHERE plate_number = $1', [normalizedPlate]);
    if (dup.rows.length > 0) {
      throw new ConflictException(`Plate number (Targa) ${normalizedPlate} is already registered.`);
    }

    const comp = await this.db.query('SELECT id FROM companies LIMIT 1');
    const bt = await this.db.query('SELECT id FROM bus_types LIMIT 1');

    const res = await this.db.query(
      `INSERT INTO buses (company_id, plate_number, name_code, bus_type_id, capacity, status)
       VALUES ($1, $2, $3, $4, $5, 'ACTIVE') RETURNING *`,
      [comp.rows[0]?.id, normalizedPlate, body.nameCode, bt.rows[0]?.id, body.capacity || 45]
    );
    return res.rows[0];
  }
}
""",

    "modules/admin/admin.controller.ts": """import { Controller, Get, Post, Body } from '@nestjs/common';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  async getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get('buses')
  async listBuses() {
    return this.adminService.listBuses();
  }

  @Post('buses')
  async registerBus(@Body() body: { plateNumber: string; nameCode: string; capacity?: number }) {
    return this.adminService.registerBus(body);
  }
}
""",

    "app.module.ts": """import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { TripsController } from './modules/trips/trips.controller';
import { TripsService } from './modules/trips/trips.service';
import { BookingController } from './modules/booking/booking.controller';
import { BookingService } from './modules/booking/booking.service';
import { SeatLockService } from './modules/booking/seat-lock.service';
import { PaymentController } from './modules/payment/payment.controller';
import { PaymentService } from './modules/payment/payment.service';
import { AdminController } from './modules/admin/admin.controller';
import { AdminService } from './modules/admin/admin.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [
    TripsController,
    BookingController,
    PaymentController,
    AdminController,
  ],
  providers: [
    TripsService,
    BookingService,
    SeatLockService,
    PaymentService,
    AdminService,
  ],
})
export class AppModule {}
"""
}

for rel_path, content in files.items():
    target = BASE_DIR / rel_path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")
    print(f"[✓] Created/Updated: {target}")

print("\n[+] All Backend Controllers, Services, and Neon Auto-Seeder have been wired!")