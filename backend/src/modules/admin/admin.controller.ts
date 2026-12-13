import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  OnModuleInit,
  Logger,
  Optional,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DatabaseService } from '../../database/database.service';

@Controller(['admin', 'api/v1/admin'])
export class AdminController implements OnModuleInit {
  private readonly logger = new Logger(AdminController.name);
  private readonly pool: Pool;
  private isInitialized = false;

  constructor(@Optional() private readonly db?: DatabaseService) {
    if (this.db?.pool) {
      this.pool = this.db.pool;
    } else {
      const dbUrl = process.env.DATABASE_URL;
      const useSsl = Boolean(
        dbUrl && !dbUrl.includes('localhost') && !dbUrl.includes('127.0.0.1')
      );

      this.pool = new Pool({
        connectionString: dbUrl,
        ssl: useSsl ? { rejectUnauthorized: false } : false,
        max: 10,
        idleTimeoutMillis: 20000,
        connectionTimeoutMillis: 15000,
        keepAlive: true,
      });

      this.pool.on('error', (err) => {
        this.logger.warn(`Idle PostgreSQL client error (handled): ${err.message}`);
      });
    }
  }

  private isTransientError(err: any): boolean {
    const code = err?.code || err?.cause?.code;
    const msg = String(err?.message || '').toLowerCase();
    const transientCodes = ['ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'EPIPE', '57P01', '57P03'];

    return (
      err?.name === 'AggregateError' ||
      Array.isArray(err?.errors) ||
      (code && transientCodes.includes(code)) ||
      msg.includes('connection terminated unexpectedly') ||
      msg.includes('connection timeout') ||
      msg.includes('terminating connection')
    );
  }

  private async withRetry<T = any>(
    fn: () => Promise<T>,
    retries = 2,
    delayMs = 400
  ): Promise<T> {
    let lastError: any;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err;
        if (!this.isTransientError(err) || attempt === retries) {
          throw err;
        }
        await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
      }
    }
    throw lastError;
  }

  private queryWithRetry<R extends QueryResultRow = any>(
    text: string,
    params?: any[]
  ): Promise<QueryResult<R>> {
    if (this.db?.query) {
      return this.db.query<R>(text, params);
    }
    return this.withRetry<QueryResult<R>>(() => this.pool.query<R>(text, params));
  }

  private connectWithRetry(): Promise<PoolClient> {
    if (this.db?.getClient) {
      return this.db.getClient();
    }
    return this.withRetry<PoolClient>(() => this.pool.connect());
  }

  private extractPhoneCore(phone?: string): string {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '';
    return digits.length >= 9 ? digits.slice(-9) : digits;
  }

  private normalizePhoneInput(phone?: string): string {
    return String(phone || '').replace(/[\s-]/g, '').trim();
  }

  private normalizeReceiptLink(rawLink?: string): string {
    const trimmed = String(rawLink || '').trim();
    if (!trimmed) return '';
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:') {
        return '';
      }
      const cleanParams = new URLSearchParams(parsed.search);
      for (const key of Array.from(cleanParams.keys())) {
        if (key.toLowerCase().startsWith('utm_')) {
          cleanParams.delete(key);
        }
      }
      const query = cleanParams.toString();
      const pathname = parsed.pathname.replace(/\/+$/, '') || '/';
      return `${parsed.protocol}//${parsed.hostname.toLowerCase()}${pathname}${query ? `?${query}` : ''}`;
    } catch {
      return '';
    }
  }

  private formatTimestampWithSeconds(input?: string | Date | null): string | null {
    if (!input) return null;
    if (input instanceof Date) {
      if (Number.isNaN(input.getTime())) return null;
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${input.getFullYear()}-${pad(input.getMonth() + 1)}-${pad(
        input.getDate()
      )} ${pad(input.getHours())}:${pad(input.getMinutes())}:${pad(input.getSeconds())}`;
    }

    const raw = String(input).trim();
    if (!raw) return null;

    const exactMatch = raw.match(
      /^(\d{4}-\d{2}-\d{2})[T\s](\d{2}:\d{2}:\d{2})(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?$/
    );
    if (exactMatch) {
      return `${exactMatch[1]} ${exactMatch[2]}`;
    }

    const minuteMatch = raw.match(/^(\d{4}-\d{2}-\d{2})[T\s](\d{2}:\d{2})$/);
    if (minuteMatch) {
      return `${minuteMatch[1]} ${minuteMatch[2]}:00`;
    }

    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(
        parsed.getDate()
      )} ${pad(parsed.getHours())}:${pad(parsed.getMinutes())}:${pad(parsed.getSeconds())}`;
    }

    return raw;
  }

  async onModuleInit() {
    await this.ensureTables();
    await this.ensureAuthTables();
  }

  private async ensureTables() {
    if (this.isInitialized) return;
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      await client.query(`
        CREATE TABLE IF NOT EXISTS cities (
          id VARCHAR(100) PRIMARY KEY,
          name VARCHAR(150) NOT NULL,
          region VARCHAR(100) DEFAULT 'Ethiopia',
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS routes (
          id VARCHAR(100) PRIMARY KEY,
          name TEXT NOT NULL,
          origin_city_id VARCHAR(100),
          destination_city_id VARCHAR(100),
          distance_km INT DEFAULT 500,
          duration_minutes INT DEFAULT 360,
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS stations (
          id VARCHAR(100) PRIMARY KEY,
          name VARCHAR(150) NOT NULL,
          city_id VARCHAR(100),
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS buses (
          id VARCHAR(100) PRIMARY KEY,
          name_code VARCHAR(100) NOT NULL,
          plate_number VARCHAR(50) UNIQUE NOT NULL,
          capacity INT DEFAULT 18,
          status VARCHAR(50) DEFAULT 'ACTIVE',
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS trips (
          id VARCHAR(100) PRIMARY KEY,
          route_id VARCHAR(100),
          bus_id VARCHAR(100),
          station_id VARCHAR(100),
          base_price NUMERIC(10,2) DEFAULT 1200,
          departure_time TIMESTAMP DEFAULT NOW(),
          available_seats INT DEFAULT 18,
          status VARCHAR(50) DEFAULT 'SCHEDULED',
          created_at TIMESTAMP DEFAULT NOW()
        );

        ALTER TABLE trips ADD COLUMN IF NOT EXISTS route_id VARCHAR(100);
        ALTER TABLE trips ADD COLUMN IF NOT EXISTS bus_id VARCHAR(100);
        ALTER TABLE trips ADD COLUMN IF NOT EXISTS station_id VARCHAR(100);
        ALTER TABLE trips ADD COLUMN IF NOT EXISTS base_price NUMERIC(10,2) DEFAULT 1200;
        ALTER TABLE trips ADD COLUMN IF NOT EXISTS departure_time TIMESTAMP DEFAULT NOW();
        ALTER TABLE trips ADD COLUMN IF NOT EXISTS available_seats INT DEFAULT 18;
        ALTER TABLE trips ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'SCHEDULED';
        ALTER TABLE trips ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();

        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name = 'trips' AND column_name = 'departure_at'
          ) THEN
            ALTER TABLE trips ALTER COLUMN departure_at DROP NOT NULL;
          END IF;
        END $$;

        CREATE TABLE IF NOT EXISTS bookings (
          id VARCHAR(100) PRIMARY KEY,
          trip_id VARCHAR(100),
          seat_number VARCHAR(10) NOT NULL,
          passenger_name VARCHAR(255) NOT NULL,
          passenger_phone VARCHAR(50) NOT NULL,
          status VARCHAR(50) DEFAULT 'VALID',
          qr_code VARCHAR(100),
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS payments (
          id VARCHAR(100) PRIMARY KEY,
          booking_id VARCHAR(100),
          amount NUMERIC(10,2) NOT NULL,
          currency VARCHAR(10) DEFAULT 'ETB',
          status VARCHAR(50) DEFAULT 'SUCCESS',
          reference VARCHAR(100),
          created_at TIMESTAMP DEFAULT NOW()
        );

        ALTER TABLE payments ADD COLUMN IF NOT EXISTS booking_id VARCHAR(100);

        CREATE TABLE IF NOT EXISTS payment_settings (
          id VARCHAR(100) PRIMARY KEY,
          provider VARCHAR(50) UNIQUE NOT NULL,
          account_name VARCHAR(200) NOT NULL,
          account_number VARCHAR(150) NOT NULL,
          ussd_code VARCHAR(50),
          is_active BOOLEAN DEFAULT TRUE,
          updated_at TIMESTAMP DEFAULT NOW()
        );

        INSERT INTO payment_settings (id, provider, account_name, account_number, ussd_code, is_active)
        VALUES
          ('pay-set-telebirr', 'TELEBIRR', 'Felege Gion Transport', '0911000000', '*127#', TRUE),
          ('pay-set-cbe', 'CBE_BIRR', 'Felege Gion Transport', '1000594352967', '*847#', TRUE)
        ON CONFLICT (provider) DO NOTHING;

        CREATE TABLE IF NOT EXISTS payment_proofs (
          id VARCHAR(100) PRIMARY KEY,
          booking_id VARCHAR(100),
          trip_id VARCHAR(100),
          provider VARCHAR(50) DEFAULT 'TELEBIRR',
          raw_link TEXT NOT NULL,
          normalized_link TEXT UNIQUE NOT NULL,
          receipt_image TEXT,
          status VARCHAR(50) DEFAULT 'VERIFIED_UNIQUE',
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS passengers (
          id SERIAL PRIMARY KEY,
          phone VARCHAR(50) UNIQUE NOT NULL,
          name VARCHAR(255)
        );

        CREATE TABLE IF NOT EXISTS global_news (
          id SERIAL PRIMARY KEY,
          title VARCHAR(160) DEFAULT '',
          message TEXT NOT NULL,
          is_active BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS news_reactions (
          id SERIAL PRIMARY KEY,
          news_id INT NOT NULL REFERENCES global_news(id) ON DELETE CASCADE,
          user_phone VARCHAR(50) NOT NULL,
          reaction VARCHAR(16) NOT NULL CHECK (reaction IN ('LIKE', 'DISLIKE')),
          created_at TIMESTAMP DEFAULT NOW(),
          UNIQUE (news_id, user_phone)
        );

        CREATE TABLE IF NOT EXISTS news_comments (
          id SERIAL PRIMARY KEY,
          news_id INT NOT NULL REFERENCES global_news(id) ON DELETE CASCADE,
          user_phone VARCHAR(50) NOT NULL,
          user_name VARCHAR(255) NOT NULL DEFAULT 'Passenger',
          comment_text TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_pages (
          slug VARCHAR(60) PRIMARY KEY,
          content TEXT NOT NULL,
          updated_at TIMESTAMP DEFAULT NOW()
        );

        INSERT INTO cities (id, name, region) VALUES ('city-addis', 'Addis Ababa', 'Addis Ababa') ON CONFLICT (id) DO NOTHING;
        INSERT INTO cities (id, name, region) VALUES ('city-bahirdar', 'Bahir Dar', 'Amhara') ON CONFLICT (id) DO NOTHING;
        INSERT INTO cities (id, name, region) VALUES ('city-hawassa', 'Hawassa', 'Sidama') ON CONFLICT (id) DO NOTHING;

        INSERT INTO stations (id, name, city_id) VALUES ('station-kality-term', 'Menahari Kality Terminal', 'city-addis') ON CONFLICT (id) DO NOTHING;
      `);
      this.isInitialized = true;
    } catch (e: any) {
      this.logger.warn(`Table migration note: ${e?.message ?? e}`);
    } finally {
      client?.release();
    }

    try {
      await this.queryWithRetry(`
        CREATE UNIQUE INDEX IF NOT EXISTS uniq_trip_seat
        ON bookings(trip_id, seat_number)
        WHERE status IN ('VALID', 'CONFIRMED', 'BOOKED')
      `);
    } catch (e: any) {
      this.logger.warn(`Seat unique index skipped: ${e?.message ?? e}`);
    }
  }

  private async ensureAuthTables() {
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          first_name VARCHAR(100) NOT NULL,
          last_name VARCHAR(100) NOT NULL,
          phone VARCHAR(50) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS admin_accounts (
          id SERIAL PRIMARY KEY,
          email VARCHAR(200) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          name VARCHAR(150) DEFAULT 'Executive Admin',
          updated_at TIMESTAMP DEFAULT NOW()
        );

        INSERT INTO admin_accounts (email, password, name)
        VALUES ('admin@felegegion.com', 'Admin@1234', 'Executive Admin')
        ON CONFLICT (email) DO NOTHING;
      `);
    } catch (err: any) {
      this.logger.warn(`Auth table migration note: ${err?.message ?? err}`);
    } finally {
      client?.release();
    }
  }

  @Post('auth/admin-login')
  async adminLogin(@Body() body: any) {
    await this.ensureAuthTables();
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      const email = String(body?.email || '').trim().toLowerCase();
      const password = String(body?.password || '');

      if (!email || !password) {
        return { success: false, message: 'Email and password are required.' };
      }

      const res = await client.query(
        `SELECT id, email, name FROM admin_accounts WHERE LOWER(email) = $1 AND password = $2 LIMIT 1`,
        [email, password]
      );

      if (res.rows.length === 0) {
        return { success: false, message: 'Invalid admin email or password.' };
      }

      const admin = res.rows[0];
      return {
        success: true,
        message: 'Admin login successful.',
        user: { id: admin.id, email: admin.email, name: admin.name },
        token: `admin-session-${admin.id}`,
      };
    } catch (err: any) {
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  @Post('auth/update-credentials')
  async updateAdminCredentials(@Body() body: any) {
    await this.ensureAuthTables();
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      const currentEmail = String(body?.currentEmail || '').trim().toLowerCase();
      const nextEmail = String(body?.email || '').trim().toLowerCase();
      const currentPassword = String(body?.currentPassword || '');
      const nextPassword = String(body?.newPassword || '');

      if (!currentEmail || !nextEmail || !currentPassword) {
        return {
          success: false,
          message: 'Current email, new email, and current password are required.',
        };
      }

      const existing = await client.query(
        `SELECT id, email, password, name FROM admin_accounts WHERE LOWER(email) = $1 AND password = $2 LIMIT 1`,
        [currentEmail, currentPassword]
      );

      if (existing.rows.length === 0) {
        return { success: false, message: 'Current password or account email is incorrect.' };
      }

      const adminId = existing.rows[0].id;
      const finalPassword = nextPassword ? nextPassword : existing.rows[0].password;

      const conflict = await client.query(
        `SELECT id FROM admin_accounts WHERE LOWER(email) = $1 AND id <> $2 LIMIT 1`,
        [nextEmail, adminId]
      );
      if (conflict.rows.length > 0) {
        return { success: false, message: 'That email address is already in use.' };
      }

      const updated = await client.query(
        `UPDATE admin_accounts
         SET email = $1, password = $2, updated_at = NOW()
         WHERE id = $3
         RETURNING id, email, name`,
        [nextEmail, finalPassword, adminId]
      );

      return {
        success: true,
        message: 'Admin login credentials updated.',
        user: updated.rows[0],
      };
    } catch (err: any) {
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  // --- AUTHENTICATION ENDPOINTS ---
  @Post('auth/signup')
  async signupUser(@Body() body: any) {
    await this.ensureAuthTables();
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      await client.query('BEGIN');
      const firstName = String(body?.firstName || '').trim();
      const lastName = String(body?.lastName || '').trim();
      const phone = this.normalizePhoneInput(body?.phone);
      const password = String(body?.password || '');

      if (!phone || !password || !firstName) {
        await client.query('ROLLBACK');
        return { success: false, message: 'Missing required registration fields.' };
      }

      const phoneCore = this.extractPhoneCore(phone);
      const check = await client.query(
        `SELECT * FROM users WHERE phone = $1 OR RIGHT(REGEXP_REPLACE(COALESCE(phone, ''), '\\D', '', 'g'), 9) = $2`,
        [phone, phoneCore]
      );
      if (check.rows.length > 0) {
        await client.query('ROLLBACK');
        return { success: false, message: 'Phone number already registered.' };
      }

      await client.query(
        `INSERT INTO users (first_name, last_name, phone, password) VALUES ($1, $2, $3, $4)`,
        [firstName, lastName, phone, password]
      );

      await client.query('COMMIT');
      return {
        success: true,
        message: 'Account created successfully!',
        user: { firstName, lastName, phone },
      };
    } catch (err: any) {
      if (client) {
        await client.query('ROLLBACK').catch(() => undefined);
      }
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  @Post('auth/login')
  async loginUser(@Body() body: any) {
    await this.ensureAuthTables();
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      const phone = this.normalizePhoneInput(body?.phone);
      const phoneCore = this.extractPhoneCore(phone);
      const password = String(body?.password || '');
      const res = await client.query(
        `SELECT * FROM users WHERE (phone = $1 OR RIGHT(REGEXP_REPLACE(COALESCE(phone, ''), '\\D', '', 'g'), 9) = $2) AND password = $3`,
        [phone, phoneCore, password]
      );

      if (res.rows.length === 0) {
        return { success: false, message: 'Invalid phone number or password.' };
      }

      const user = res.rows[0];
      return {
        success: true,
        message: 'Login successful',
        user: { firstName: user.first_name, lastName: user.last_name, phone: user.phone },
      };
    } catch (err: any) {
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  @Post('profile/update-name')
  async updateUserName(@Body() body: any) {
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      const phone = this.normalizePhoneInput(body?.phone);
      const phoneCore = this.extractPhoneCore(phone);
      const { firstName, lastName } = body;
      await client.query(
        `UPDATE users SET first_name = $1, last_name = $2 WHERE phone = $3 OR RIGHT(REGEXP_REPLACE(COALESCE(phone, ''), '\\D', '', 'g'), 9) = $4`,
        [firstName, lastName, phone, phoneCore]
      );
      return { success: true, message: 'Name updated successfully.' };
    } catch (err: any) {
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  @Post('profile/update-security')
  async updateUserSecurity(@Body() body: any) {
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      const phone = this.normalizePhoneInput(body?.phone);
      const phoneCore = this.extractPhoneCore(phone);
      const newPhone = this.normalizePhoneInput(body?.newPhone || body?.phone);
      const { newPassword } = body;
      await client.query(
        `UPDATE users SET phone = $1, password = $2 WHERE phone = $3 OR RIGHT(REGEXP_REPLACE(COALESCE(phone, ''), '\\D', '', 'g'), 9) = $4`,
        [newPhone, newPassword, phone, phoneCore]
      );
      return { success: true, message: 'Phone and password updated successfully.' };
    } catch (err: any) {
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  @Post(['profile/delete', 'auth/delete-account'])
  async deleteAccountAndHistory(@Body() body: any) {
    await this.ensureTables();
    await this.ensureAuthTables();
    const rawPhone = this.normalizePhoneInput(body?.phone);
    const phoneCore = this.extractPhoneCore(rawPhone);

    if (!rawPhone && !phoneCore) {
      return { success: false, message: 'Phone number is required to delete account.' };
    }

    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      await client.query('BEGIN');

      const userBookings = await client.query(
        `SELECT id, trip_id FROM bookings
         WHERE passenger_phone = $1
            OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(COALESCE(passenger_phone, ''), '\\D', '', 'g'), 9) = $2)`,
        [rawPhone, phoneCore]
      );

      const bookingIds = userBookings.rows.map((r) => r.id).filter(Boolean);
      const affectedTripCounts = new Map<string, number>();

      for (const row of userBookings.rows) {
        if (row.trip_id) {
          affectedTripCounts.set(
            String(row.trip_id),
            (affectedTripCounts.get(String(row.trip_id)) || 0) + 1
          );
        }
      }

      if (bookingIds.length > 0) {
        await client.query(
          `DELETE FROM payment_proofs WHERE booking_id = ANY($1::text[])`,
          [bookingIds]
        );
      }

      const deletedBookings = await client.query(
        `DELETE FROM bookings
         WHERE passenger_phone = $1
            OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(COALESCE(passenger_phone, ''), '\\D', '', 'g'), 9) = $2)`,
        [rawPhone, phoneCore]
      );

      for (const [tripId, freedCount] of affectedTripCounts.entries()) {
        await client.query(
          `UPDATE trips t
           SET available_seats = LEAST(
                 COALESCE((SELECT capacity FROM buses WHERE id::text = t.bus_id::text), 18),
                 COALESCE(t.available_seats, 0) + $2
               ),
               status = CASE
                 WHEN t.status = 'COMPLETED' AND t.created_at > NOW() - INTERVAL '24 hours'
                 THEN 'SCHEDULED'
                 ELSE t.status
               END
           WHERE t.id::text = $1`,
          [tripId, freedCount]
        );
      }

      await client.query(
        `DELETE FROM passengers
         WHERE phone = $1
            OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(COALESCE(phone, ''), '\\D', '', 'g'), 9) = $2)`,
        [rawPhone, phoneCore]
      );

      const deletedUsers = await client.query(
        `DELETE FROM users
         WHERE phone = $1
            OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(COALESCE(phone, ''), '\\D', '', 'g'), 9) = $2)`,
        [rawPhone, phoneCore]
      );

      await client.query('COMMIT');

      return {
        success: true,
        message: 'Account and all associated user history have been permanently deleted.',
        deletedUsers: deletedUsers.rowCount || 0,
        deletedBookings: deletedBookings.rowCount || 0,
      };
    } catch (err: any) {
      if (client) {
        await client.query('ROLLBACK').catch(() => undefined);
      }
      this.logger.error(`deleteAccountAndHistory error: ${err?.message ?? err}`);
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  // --- DASHBOARD & TRIPS ENDPOINTS ---
  @Get(['dashboard', ''])
  async getDashboard() {
    await this.ensureTables();
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      const tripsRes = await client.query(
        `SELECT COUNT(*)::int AS count FROM trips
         WHERE COALESCE(status, 'SCHEDULED') NOT IN ('COMPLETED', 'CANCELLED')
           AND COALESCE(created_at, NOW()) >= NOW() - INTERVAL '24 hours'`
      );
      const busesRes = await client.query('SELECT COUNT(*)::int AS count FROM buses');
      const bookingsRes = await client.query(
        `SELECT COUNT(*)::int AS count FROM bookings WHERE status IN ('CONFIRMED', 'BOOKED')`
      );
      const revenueRes = await client.query(
        'SELECT COALESCE(SUM(amount), 0) as total FROM payments'
      );
      const financialRes = await client.query(
        'SELECT * FROM payments ORDER BY created_at DESC LIMIT 10'
      );

      return {
        success: true,
        totalTrips: tripsRes.rows[0].count,
        activeBuses: busesRes.rows[0].count,
        confirmedBookings: bookingsRes.rows[0].count,
        boardedPassengers: bookingsRes.rows[0].count,
        totalRevenueEtb: parseFloat(revenueRes.rows[0].total),
        recentTransactions: financialRes.rows,
      };
    } catch {
      return {
        success: true,
        totalTrips: 0,
        activeBuses: 0,
        confirmedBookings: 0,
        boardedPassengers: 0,
        totalRevenueEtb: 0,
        recentTransactions: [],
      };
    } finally {
      client?.release();
    }
  }

  @Get('cities')
  async getCities() {
    await this.ensureTables();
    try {
      const res = await this.queryWithRetry('SELECT * FROM cities ORDER BY name ASC');
      return res.rows;
    } catch {
      return [];
    }
  }

  @Post('cities')
  async createCity(@Body() body: any) {
    await this.ensureTables();
    try {
      const name = String(body?.name || '').trim();
      const region = String(body?.region || 'Ethiopia').trim();
      if (!name) {
        return { success: false, message: 'City name is required.' };
      }
      const id = `city-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
      await this.queryWithRetry(
        `INSERT INTO cities (id, name, region) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
        [id, name, region]
      );
      return { success: true, data: { id, name, region }, message: 'City created.' };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }

  @Get('trips')
  async getTrips() {
    await this.ensureTables();
    const query = `
      SELECT
        t.id,
        t.base_price,
        t.status,
        TO_CHAR(t.departure_time, 'YYYY-MM-DD HH24:MI:SS') AS departure_time,
        TO_CHAR(t.created_at, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at,
        r.name AS route_name,
        b.plate_number,
        b.name_code AS bus_name,
        s.name AS station_name,
        c1.name AS origin_city,
        c2.name AS dest_city,
        cap.capacity AS bus_capacity,
        bk.seats AS booked_seats,
        GREATEST(0, cap.capacity - bk.cnt)::int AS available_seats
      FROM trips t
      LEFT JOIN routes r   ON t.route_id::text = r.id::text
      LEFT JOIN cities c1  ON r.origin_city_id::text = c1.id::text
      LEFT JOIN cities c2  ON r.destination_city_id::text = c2.id::text
      LEFT JOIN buses b    ON t.bus_id::text = b.id::text
      LEFT JOIN stations s ON t.station_id::text = s.id::text
      CROSS JOIN LATERAL (
        SELECT COALESCE(b.capacity, t.available_seats, 18)::int AS capacity
      ) cap
      CROSS JOIN LATERAL (
        SELECT COALESCE(array_agg(x.seat_number), ARRAY[]::varchar[]) AS seats,
               COUNT(*)::int AS cnt
        FROM bookings x
        WHERE x.trip_id::text = t.id::text
          AND x.status IN ('VALID', 'CONFIRMED', 'BOOKED')
      ) bk
      WHERE COALESCE(t.status, 'SCHEDULED') NOT IN ('COMPLETED', 'CANCELLED')
        AND t.created_at > NOW() - INTERVAL '24 hours'
        AND cap.capacity - bk.cnt > 0
      ORDER BY t.created_at DESC, t.departure_time ASC;
    `;
    try {
      const result = await this.queryWithRetry(query);
      return result.rows;
    } catch (err: any) {
      this.logger.error(`getTrips error: ${err?.errors?.[0]?.message ?? err?.message ?? err}`);
      throw new ServiceUnavailableException('Database temporarily unavailable');
    }
  }

  @Post('trips')
  async createTrip(@Body() body: any) {
    await this.ensureTables();
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      await client.query('BEGIN');
      const busId = body.busId || null;
      let capacity = Number(body.availableSeats || 18);
      if (busId) {
        const busRes = await client.query('SELECT capacity FROM buses WHERE id::text = $1', [
          String(busId),
        ]);
        if (busRes.rows.length > 0 && busRes.rows[0].capacity) {
          capacity = Number(busRes.rows[0].capacity);
        }
      }

      const tripId = `trip-${Date.now()}`;
      const explicitDeparture = this.formatTimestampWithSeconds(
        body.departureTime || body.departure_time
      );

      let query: string;
      let params: any[];

      if (explicitDeparture) {
        query = `
          INSERT INTO trips (id, route_id, bus_id, station_id, base_price, departure_time, available_seats, status, created_at)
          VALUES ($1, $2, $3, $4, $5, $6::timestamp, $7, 'SCHEDULED', NOW())
          RETURNING *,
            TO_CHAR(departure_time, 'YYYY-MM-DD HH24:MI:SS') AS departure_time_formatted,
            TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at_formatted;
        `;
        params = [
          tripId,
          body.routeId || null,
          busId,
          body.stationId || 'station-kality-term',
          Number(body.basePrice || 1200),
          explicitDeparture,
          capacity,
        ];
      } else {
        query = `
          INSERT INTO trips (id, route_id, bus_id, station_id, base_price, departure_time, available_seats, status, created_at)
          VALUES ($1, $2, $3, $4, $5, NOW() + INTERVAL '1 second' * ($6 * 3600), $7, 'SCHEDULED', NOW())
          RETURNING *,
            TO_CHAR(departure_time, 'YYYY-MM-DD HH24:MI:SS') AS departure_time_formatted,
            TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at_formatted;
        `;
        params = [
          tripId,
          body.routeId || null,
          busId,
          body.stationId || 'station-kality-term',
          Number(body.basePrice || 1200),
          Number(body.departureHoursFromNow || 6),
          capacity,
        ];
      }

      const result = await client.query(query, params);
      await client.query('COMMIT');
      this.logger.log(`Trip saved: ${tripId}`);
      const created = result.rows[0];
      return {
        success: true,
        data: {
          ...created,
          departure_time: created.departure_time_formatted || created.departure_time,
          created_at: created.created_at_formatted || created.created_at,
        },
        message: 'Trip scheduled successfully.',
      };
    } catch (err: any) {
      if (client) {
        await client.query('ROLLBACK').catch(() => undefined);
      }
      this.logger.error(`createTrip error: ${err?.message ?? err}`);
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  @Get('buses')
  async getBuses() {
    await this.ensureTables();
    try {
      const res = await this.queryWithRetry('SELECT * FROM buses ORDER BY name_code ASC');
      return res.rows;
    } catch {
      return [];
    }
  }

  @Post('buses')
  async createBus(@Body() body: any) {
    await this.ensureTables();
    try {
      const plateNumber = String(body?.plateNumber || '').trim();
      const nameCode = String(body?.nameCode || '').trim();
      const capacity = Number(body?.capacity || 18);
      if (!plateNumber || !nameCode) {
        return { success: false, message: 'Plate number and bus code name are required.' };
      }
      const id = `bus-${Date.now()}`;
      await this.queryWithRetry(
        `INSERT INTO buses (id, name_code, plate_number, capacity, status)
         VALUES ($1, $2, $3, $4, 'ACTIVE')`,
        [id, nameCode, plateNumber, capacity]
      );
      return {
        success: true,
        data: { id, name_code: nameCode, plate_number: plateNumber, capacity },
        message: 'Bus registered.',
      };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }

  @Get('stations')
  async getStations() {
    await this.ensureTables();
    try {
      const res = await this.queryWithRetry(`
        SELECT s.*, c.name as city_name 
        FROM stations s 
        LEFT JOIN cities c ON s.city_id::text = c.id::text 
        ORDER BY s.name ASC
      `);
      return res.rows;
    } catch {
      return [];
    }
  }

  @Post('stations')
  async createStation(@Body() body: any) {
    await this.ensureTables();
    try {
      const name = String(body?.name || '').trim();
      const cityId = String(body?.cityId || '').trim();
      if (!name) {
        return { success: false, message: 'Terminal name is required.' };
      }
      const id = `station-${Date.now()}`;
      await this.queryWithRetry(
        `INSERT INTO stations (id, name, city_id) VALUES ($1, $2, $3)`,
        [id, name, cityId || null]
      );
      return { success: true, data: { id, name, city_id: cityId }, message: 'Terminal created.' };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }

  @Get('routes')
  async getRoutes() {
    await this.ensureTables();
    try {
      const res = await this.queryWithRetry(`
        SELECT r.*, c1.name as origin_name, c2.name as dest_name
        FROM routes r
        LEFT JOIN cities c1 ON r.origin_city_id::text = c1.id::text
        LEFT JOIN cities c2 ON r.destination_city_id::text = c2.id::text
        ORDER BY r.name ASC
      `);
      return res.rows;
    } catch {
      return [];
    }
  }

  @Post('routes')
  async createRoute(@Body() body: any) {
    await this.ensureTables();
    try {
      const originCityId = String(body?.originCityId || '').trim();
      const destinationCityId = String(body?.destinationCityId || '').trim();
      const distanceKm = Number(body?.distanceKm || 500);
      if (!originCityId || !destinationCityId) {
        return { success: false, message: 'Origin and destination cities are required.' };
      }
      const id = `route-${Date.now()}`;
      const name = body?.name || `${originCityId} -> ${destinationCityId}`;
      await this.queryWithRetry(
        `INSERT INTO routes (id, name, origin_city_id, destination_city_id, distance_km)
         VALUES ($1, $2, $3, $4, $5)`,
        [id, name, originCityId, destinationCityId, distanceKm]
      );
      return { success: true, data: { id, name }, message: 'Route created.' };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }

  @Get('bookings')
  async getBookings() {
    await this.ensureTables();
    try {
      const res = await this.queryWithRetry('SELECT * FROM bookings ORDER BY created_at DESC');
      return res.rows;
    } catch {
      return [];
    }
  }

  @Get('bookings/proofs')
  async getBookingProofs() {
    await this.ensureTables();
    try {
      const res = await this.queryWithRetry(`
        SELECT
          pp.id,
          pp.booking_id,
          pp.trip_id,
          pp.provider,
          pp.raw_link AS referral_link,
          pp.normalized_link,
          pp.status AS proof_status,
          TO_CHAR(pp.created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at,
          b.seat_number,
          COALESCE(b.passenger_name, 'Passenger') AS passenger_name,
          b.passenger_phone,
          b.status,
          COALESCE(p.amount, t.base_price, 0) AS amount
        FROM payment_proofs pp
        LEFT JOIN bookings b ON b.id::text = pp.booking_id::text
        LEFT JOIN trips t ON t.id::text = COALESCE(pp.trip_id, b.trip_id)::text
        LEFT JOIN LATERAL (
          SELECT amount
          FROM payments pay
          WHERE pay.booking_id::text = pp.booking_id::text
          ORDER BY pay.created_at DESC
          LIMIT 1
        ) p ON TRUE
        ORDER BY pp.created_at DESC
      `);
      return { success: true, data: res.rows };
    } catch (err: any) {
      this.logger.error(`getBookingProofs error: ${err?.message ?? err}`);
      return { success: false, message: err.message, data: [] };
    }
  }

  @Post('bookings/:id/revoke')
  async revokeBookingOrder(@Param('id') id: string, @Body() body: any) {
    await this.ensureTables();
    const targetId = String(id || '').trim();
    if (!targetId) {
      return { success: false, message: 'Booking ID is required.' };
    }

    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      await client.query('BEGIN');

      const proofLookup = await client.query(
        `SELECT id, booking_id, trip_id FROM payment_proofs
         WHERE id::text = $1 OR booking_id::text = $1 LIMIT 1`,
        [targetId]
      );

      const bookingId = proofLookup.rows[0]?.booking_id || targetId;
      const proofId = proofLookup.rows[0]?.id || null;

      const bookingRes = await client.query(
        `SELECT id, trip_id, seat_number, status
         FROM bookings
         WHERE id::text = $1
         FOR UPDATE`,
        [bookingId]
      );

      if (bookingRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return { success: false, message: 'Booking not found.' };
      }

      const booking = bookingRes.rows[0];
      if (String(booking.status || '').toUpperCase() === 'REVOKED') {
        await client.query('ROLLBACK');
        return { success: true, message: 'Order is already revoked.' };
      }

      await client.query(
        `UPDATE bookings
         SET status = 'REVOKED'
         WHERE id::text = $1`,
        [booking.id]
      );

      if (proofId) {
        await client.query(
          `UPDATE payment_proofs
           SET status = 'REVOKED'
           WHERE id::text = $1`,
          [proofId]
        );
      }

      await client.query(
        `DELETE FROM payments WHERE booking_id::text = $1`,
        [booking.id]
      );

      if (booking.trip_id) {
        await client.query(
          `UPDATE trips t
           SET available_seats = LEAST(
                 COALESCE((SELECT capacity FROM buses WHERE id::text = t.bus_id::text), 18),
                 COALESCE(t.available_seats, 0) + 1
               ),
               status = CASE
                 WHEN t.status = 'COMPLETED' AND t.created_at > NOW() - INTERVAL '24 hours'
                 THEN 'SCHEDULED'
                 ELSE t.status
               END
           WHERE t.id::text = $1`,
          [booking.trip_id]
        );
      }

      await client.query('COMMIT');
      return {
        success: true,
        message: 'Order revoked, seat increased by +1, and payment removed.',
        data: {
          bookingId: booking.id,
          tripId: booking.trip_id,
          seatNumber: booking.seat_number,
          reason: body?.reason || 'Invalid referral link',
        },
      };
    } catch (err: any) {
      if (client) {
        await client.query('ROLLBACK').catch(() => undefined);
      }
      this.logger.error(`revokeBookingOrder error: ${err?.message ?? err}`);
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  @Post('bookings')
  async createBooking(@Body() body: any) {
    await this.ensureTables();
    let client: PoolClient | undefined;
    try {
      if (!body?.tripId || !body?.seatNumber) {
        return { success: false, message: 'tripId and seatNumber are required.' };
      }

      client = await this.connectWithRetry();
      await client.query('BEGIN');
      const bookingId = `book-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const passengerName = String(body?.passengerName || 'Valued Passenger').trim();
      const passengerPhone = this.normalizePhoneInput(body?.passengerPhone) || '0900000000';

      await client.query(
        `INSERT INTO bookings (id, trip_id, seat_number, passenger_name, passenger_phone, status, qr_code) 
         VALUES ($1, $2, $3, $4, $5, 'VALID', $6);`,
        [
          bookingId,
          String(body.tripId),
          String(body.seatNumber),
          passengerName,
          passengerPhone,
          `QR-${Math.floor(100000 + Math.random() * 900000)}`,
        ]
      );

      await client.query('COMMIT');
      return { success: true, data: { id: bookingId }, message: 'Booking recorded.' };
    } catch (err: any) {
      if (client) {
        await client.query('ROLLBACK').catch(() => undefined);
      }
      if (err?.code === '23505') {
        return { success: false, message: `Seat ${body?.seatNumber} is already booked.` };
      }
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  @Post('payments/initiate')
  async initiatePayment(@Body() body: any) {
    await this.ensureTables();
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      await client.query('BEGIN');

      const ids: string[] =
        Array.isArray(body?.bookingIds) && body.bookingIds.length
          ? body.bookingIds.map(String)
          : body?.bookingId
          ? [String(body.bookingId)]
          : [];

      if (ids.length === 0) {
        await client.query('ROLLBACK');
        return { success: false, message: 'No bookings to pay for.' };
      }

      const amount = Number(body?.amount || 0);
      const paymentRef = `CHAPA-TX-${Math.floor(100000 + Math.random() * 900000)}`;

      const upd = await client.query(
        `UPDATE bookings SET status = 'CONFIRMED'
         WHERE id = ANY($1::text[]) AND status = 'VALID'
         RETURNING trip_id`,
        [ids]
      );

      if (upd.rowCount === 0) {
        await client.query('ROLLBACK');
        return {
          success: false,
          message: 'These seats are no longer on hold. Please select them again.',
        };
      }

      await client.query(
        `INSERT INTO payments (id, booking_id, amount, currency, status, reference, created_at)
         VALUES ($1, $2, $3, 'ETB', 'SUCCESS', $4, NOW())`,
        [`pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`, ids[0], amount, paymentRef]
      );

      const tripId = upd.rows[0]?.trip_id;
      if (tripId) {
        await client.query(
          `UPDATE trips t SET status = 'COMPLETED'
           WHERE t.id = $1
             AND (SELECT COUNT(*) FROM bookings x
                  WHERE x.trip_id = t.id AND x.status IN ('VALID', 'CONFIRMED', 'BOOKED'))
                 >= COALESCE(
                      (SELECT capacity FROM buses WHERE id::text = t.bus_id::text),
                      t.available_seats,
                      18
                    )`,
          [tripId]
        );
      }

      await client.query('COMMIT');
      return {
        success: true,
        data: { tx_ref: paymentRef },
        message: `Payment processed for ${upd.rowCount} seat(s).`,
      };
    } catch (err: any) {
      if (client) {
        await client.query('ROLLBACK').catch(() => undefined);
      }
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  @Get('payment-settings')
  async getPaymentSettings() {
    await this.ensureTables();
    try {
      const res = await this.queryWithRetry(
        'SELECT * FROM payment_settings ORDER BY provider ASC'
      );
      return { success: true, data: res.rows };
    } catch (err: any) {
      return { success: false, message: err.message, data: [] };
    }
  }

  @Post('payment-settings')
  async savePaymentSetting(@Body() body: any) {
    await this.ensureTables();
    try {
      const provider = String(body?.provider || 'TELEBIRR').trim().toUpperCase();
      const accountName = String(body?.accountName || body?.account_name || '').trim();
      const accountNumber = String(body?.accountNumber || body?.account_number || '').trim();
      const ussdCode = String(body?.ussdCode || body?.ussd_code || '').trim();
      const isActive = body?.isActive !== undefined ? Boolean(body.isActive) : true;

      if (!accountName || !accountNumber) {
        return { success: false, message: 'Account name and account/phone number are required.' };
      }

      const id = `pay-set-${provider.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      await this.queryWithRetry(
        `INSERT INTO payment_settings (id, provider, account_name, account_number, ussd_code, is_active, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW())
         ON CONFLICT (provider) DO UPDATE
         SET account_name = EXCLUDED.account_name,
             account_number = EXCLUDED.account_number,
             ussd_code = EXCLUDED.ussd_code,
             is_active = EXCLUDED.is_active,
             updated_at = NOW()`,
        [id, provider, accountName, accountNumber, ussdCode || null, isActive]
      );

      return { success: true, message: `${provider} payment details updated.` };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }

  @Post('bookings/submit-proof')
  async submitBookingWithProof(@Body() body: any) {
    await this.ensureTables();
    let client: PoolClient | undefined;
    try {
      const normalizedLink = this.normalizeReceiptLink(body?.referralLink || body?.receiptLink);
      if (!normalizedLink) {
        return {
          success: false,
          message: 'Please enter a valid https:// referral or receipt link.',
        };
      }

      const tripId = String(body?.tripId || '').trim();
      const seatNumber = String(body?.seatNumber || '').trim();
      const passengerName = String(body?.passengerName || 'Valued Passenger').trim();
      const passengerPhone = this.normalizePhoneInput(body?.passengerPhone) || '0900000000';
      const provider = String(body?.provider || 'TELEBIRR').trim().toUpperCase();
      const receiptImage = body?.receiptImage ? String(body.receiptImage) : null;
      const amount = Number(body?.amount || 1200);

      if (!tripId || !seatNumber) {
        return { success: false, message: 'Trip ID and seat number are required.' };
      }

      client = await this.connectWithRetry();
      await client.query('BEGIN');

      const tripCheck = await client.query(
        `SELECT id, available_seats, status FROM trips WHERE id::text = $1 FOR UPDATE`,
        [tripId]
      );
      if (tripCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        return { success: false, message: 'Trip not found.' };
      }
      if (Number(tripCheck.rows[0].available_seats ?? 0) <= 0) {
        await client.query('ROLLBACK');
        return { success: false, message: 'No seats available on this trip.' };
      }

      const seatCheck = await client.query(
        `SELECT id FROM bookings
         WHERE trip_id::text = $1 AND seat_number = $2
           AND status IN ('VALID', 'CONFIRMED', 'BOOKED')`,
        [tripId, seatNumber]
      );
      if (seatCheck.rows.length > 0) {
        await client.query('ROLLBACK');
        return { success: false, message: `Seat ${seatNumber} is already booked.` };
      }

      const linkCheck = await client.query(
        `SELECT id FROM payment_proofs WHERE normalized_link = $1`,
        [normalizedLink]
      );
      if (linkCheck.rows.length > 0) {
        await client.query('ROLLBACK');
        return {
          success: false,
          code: 'DUPLICATE_LINK',
          message: 'This referral/receipt link has already been used.',
        };
      }

      const bookingId = `book-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const proofId = `proof-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const paymentId = `pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const qrCode = `QR-${Math.floor(100000 + Math.random() * 900000)}`;
      const paymentRef = `PROOF-${Date.now().toString().slice(-6)}`;

      await client.query(
        `INSERT INTO payment_proofs (id, booking_id, trip_id, provider, raw_link, normalized_link, receipt_image, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'VERIFIED_UNIQUE')`,
        [
          proofId,
          bookingId,
          tripId,
          provider,
          String(body?.referralLink || body?.receiptLink).trim(),
          normalizedLink,
          receiptImage,
        ]
      );

      await client.query(
        `INSERT INTO bookings (id, trip_id, seat_number, passenger_name, passenger_phone, status, qr_code)
         VALUES ($1, $2, $3, $4, $5, 'CONFIRMED', $6)`,
        [bookingId, tripId, seatNumber, passengerName, passengerPhone, qrCode]
      );

      await client.query(
        `INSERT INTO payments (id, booking_id, amount, currency, status, reference, created_at)
         VALUES ($1, $2, $3, 'ETB', 'SUCCESS', $4, NOW())`,
        [paymentId, bookingId, amount, paymentRef]
      );

      await client.query(
        `UPDATE trips
         SET available_seats = GREATEST(0, COALESCE(available_seats, 18) - 1),
             status = CASE WHEN GREATEST(0, COALESCE(available_seats, 18) - 1) <= 0 THEN 'COMPLETED' ELSE status END
         WHERE id::text = $1`,
        [tripId]
      );

      await client.query('COMMIT');
      return {
        success: true,
        message: 'Link verified as unique and seat booked!',
        data: {
          bookingId,
          proofId,
          qrCode,
          seatNumber,
          paymentRef,
        },
      };
    } catch (err: any) {
      if (client) {
        await client.query('ROLLBACK').catch(() => undefined);
      }
      if (err?.code === '23505') {
        return {
          success: false,
          code: 'DUPLICATE_LINK',
          message: 'This referral/receipt link has already been used.',
        };
      }
      return { success: false, message: err.message };
    } finally {
      client?.release();
    }
  }

  @Get('bookings/passenger')
  async getPassengerBookings(@Query('phone') phone?: string) {
    await this.ensureTables();
    const phoneCore = this.extractPhoneCore(phone);
    if (!phoneCore) {
      return [];
    }

    try {
      const query = `
        SELECT b.id, b.seat_number, b.passenger_name, b.passenger_phone, b.status, b.created_at,
               b.qr_code,
               TO_CHAR(t.departure_time, 'YYYY-MM-DD HH24:MI:SS') AS departure_time_formatted,
               t.departure_time, t.base_price, r.name as route_name,
               c1.name as origin_city, c2.name as dest_city,
               bus.plate_number, bus.name_code as bus_name
        FROM bookings b
        LEFT JOIN trips t ON b.trip_id::text = t.id::text
        LEFT JOIN routes r ON t.route_id::text = r.id::text
        LEFT JOIN cities c1 ON r.origin_city_id::text = c1.id::text
        LEFT JOIN cities c2 ON r.destination_city_id::text = c2.id::text
        LEFT JOIN buses bus ON t.bus_id::text = bus.id::text
        WHERE b.status IN ('VALID', 'CONFIRMED', 'REVOKED')
          AND RIGHT(REGEXP_REPLACE(COALESCE(b.passenger_phone, ''), '\\D', '', 'g'), 9) = $1
        ORDER BY b.created_at DESC;
      `;
      const res = await this.queryWithRetry(query, [phoneCore]);
      return res.rows.map((row: any) => ({
        ...row,
        departure_time: row.departure_time_formatted || row.departure_time,
      }));
    } catch (err: any) {
      this.logger.warn(`getPassengerBookings error: ${err?.message ?? err}`);
      return [];
    }
  }

  private broadcastTemplateStore =
    'Dear {name}, your bus ({plate}) for seat #{seat} departs in 30 minutes! Please be at the terminal.';

  @Get('broadcast-message')
  async getBroadcastMessage() {
    await this.ensureTables();
    try {
      const latest = await this.queryWithRetry(
        `SELECT message FROM global_news WHERE is_active = TRUE ORDER BY id DESC LIMIT 1`
      );
      if (latest.rows.length > 0 && latest.rows[0]?.message) {
        this.broadcastTemplateStore = latest.rows[0].message;
      }
    } catch {
      // fall back to in-memory template
    }
    return { success: true, template: this.broadcastTemplateStore };
  }

  @Post('broadcast-message')
  async updateBroadcastMessage(@Body() body: { message?: string; title?: string }) {
    await this.ensureTables();
    const rawMsg = String(body?.message || '').trim();
    if (!rawMsg) {
      return { success: false, message: 'Broadcast message cannot be empty.' };
    }

    this.broadcastTemplateStore = rawMsg;

    try {
      const inserted = await this.queryWithRetry(
        `INSERT INTO global_news (title, message, is_active)
         VALUES ($1, $2, TRUE)
         RETURNING id, title, message,
                   TO_CHAR(created_at, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at`,
        [String(body?.title || '').trim(), rawMsg]
      );

      return {
        success: true,
        message: 'Broadcast template saved and published to global news.',
        template: this.broadcastTemplateStore,
        news: inserted.rows[0],
      };
    } catch (err: any) {
      this.logger.warn(`Failed to insert global_news item: ${err?.message ?? err}`);
      return {
        success: true,
        message: 'Broadcast template updated successfully',
        template: this.broadcastTemplateStore,
      };
    }
  }

  @Get('news')
  async getGlobalNews(@Query('phone') phone?: string) {
    await this.ensureTables();
    const phoneCore = this.extractPhoneCore(phone);
    try {
      const res = await this.queryWithRetry(
        `SELECT
           n.id,
           n.title,
           n.message,
           TO_CHAR(n.created_at, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at,
           COALESCE((SELECT COUNT(*)::int FROM news_reactions r WHERE r.news_id = n.id AND r.reaction = 'LIKE'), 0) AS likes_count,
           COALESCE((SELECT COUNT(*)::int FROM news_reactions r WHERE r.news_id = n.id AND r.reaction = 'DISLIKE'), 0) AS dislikes_count,
           (
             SELECT r.reaction
             FROM news_reactions r
             WHERE r.news_id = n.id
               AND $1 <> ''
               AND RIGHT(REGEXP_REPLACE(COALESCE(r.user_phone, ''), '\\D', '', 'g'), 9) = $1
             LIMIT 1
           ) AS user_reaction,
           COALESCE(
             (
               SELECT json_agg(
                 json_build_object(
                   'id', c.id,
                   'user_name', c.user_name,
                   'user_phone', c.user_phone,
                   'comment_text', c.comment_text,
                   'created_at', TO_CHAR(c.created_at, 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
                 )
                 ORDER BY c.created_at ASC
               )
               FROM news_comments c
               WHERE c.news_id = n.id
             ),
             '[]'::json
           ) AS comments
         FROM global_news n
         WHERE n.is_active = TRUE
         ORDER BY n.id DESC
         LIMIT 25`,
        [phoneCore]
      );
      return res.rows;
    } catch (err: any) {
      this.logger.warn(`getGlobalNews error: ${err?.message ?? err}`);
      return [];
    }
  }

  @Post('news/:id/react')
  async reactToNews(
    @Param('id') id: string,
    @Body() body: { phone?: string; reaction?: 'LIKE' | 'DISLIKE' }
  ) {
    await this.ensureTables();
    const newsId = Number(id);
    const phone = this.normalizePhoneInput(body?.phone);
    const reaction = String(body?.reaction || '').toUpperCase();

    if (!newsId || !phone || (reaction !== 'LIKE' && reaction !== 'DISLIKE')) {
      return { success: false, message: 'Invalid newsId, phone, or reaction.' };
    }

    try {
      const existing = await this.queryWithRetry(
        `SELECT reaction FROM news_reactions WHERE news_id = $1 AND user_phone = $2`,
        [newsId, phone]
      );

      if (existing.rows.length > 0 && existing.rows[0].reaction === reaction) {
        await this.queryWithRetry(
          `DELETE FROM news_reactions WHERE news_id = $1 AND user_phone = $2`,
          [newsId, phone]
        );
      } else {
        await this.queryWithRetry(
          `INSERT INTO news_reactions (news_id, user_phone, reaction)
           VALUES ($1, $2, $3)
           ON CONFLICT (news_id, user_phone) DO UPDATE
           SET reaction = EXCLUDED.reaction, created_at = NOW()`,
          [newsId, phone, reaction]
        );
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }

  @Post('news/:id/comments')
  async addNewsComment(
    @Param('id') id: string,
    @Body() body: { phone?: string; userName?: string; comment?: string }
  ) {
    await this.ensureTables();
    const newsId = Number(id);
    const phone = this.normalizePhoneInput(body?.phone);
    const userName = String(body?.userName || 'Passenger').trim();
    const commentText = String(body?.comment || '').trim();

    if (!newsId || !phone || !commentText) {
      return { success: false, message: 'Comment text and phone are required.' };
    }

    try {
      const res = await this.queryWithRetry(
        `INSERT INTO news_comments (news_id, user_phone, user_name, comment_text)
         VALUES ($1, $2, $3, $4)
         RETURNING id, user_name, user_phone, comment_text,
                   TO_CHAR(created_at, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at`,
        [newsId, phone, userName, commentText]
      );
      return { success: true, comment: res.rows[0] };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }

  @Get(':slug')
  async getCmsPage(@Param('slug') slug: string) {
    const allowed = ['contact-us', 'about-us', 'terms', 'privacy'];
    if (!allowed.includes(slug)) {
      return { success: false, message: 'Unknown page' };
    }
    await this.ensureTables();
    try {
      const res = await this.queryWithRetry(
        `SELECT slug, content, TO_CHAR(updated_at, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
         FROM cms_pages WHERE slug = $1`,
        [slug]
      );
      if (res.rows.length === 0) {
        return { success: true, slug, content: '' };
      }
      return { success: true, ...res.rows[0] };
    } catch (err: any) {
      return { success: false, message: err.message, content: '' };
    }
  }

  @Post(':slug')
  async saveCmsPage(@Param('slug') slug: string, @Body() body: { content?: string }) {
    const allowed = ['contact-us', 'about-us', 'terms', 'privacy'];
    if (!allowed.includes(slug)) {
      return { success: false, message: 'Unknown page' };
    }
    await this.ensureTables();
    const content = String(body?.content || '').trim();
    await this.queryWithRetry(
      `INSERT INTO cms_pages (slug, content, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (slug) DO UPDATE
       SET content = EXCLUDED.content, updated_at = NOW()`,
      [slug, content]
    );
    return { success: true, message: `${slug} updated.` };
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleExpiredAndCompletedTripsCleanup() {
    await this.ensureTables();
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();

      await client.query(
        `DELETE FROM bookings WHERE status = 'VALID' AND created_at < NOW() - INTERVAL '15 minutes'`
      );

      await client.query(`
        UPDATE trips t
        SET status = 'COMPLETED'
        WHERE COALESCE(t.status, 'SCHEDULED') <> 'COMPLETED'
          AND (
            t.created_at < NOW() - INTERVAL '24 hours'
            OR (
              SELECT COUNT(*) FROM bookings x
              WHERE x.trip_id::text = t.id::text
                AND x.status IN ('VALID', 'CONFIRMED', 'BOOKED')
            ) >= COALESCE(
              (SELECT capacity FROM buses WHERE id::text = t.bus_id::text),
              t.available_seats,
              18
            )
          );
      `);
    } catch (err: any) {
      this.logger.warn(`Trip cleanup skipped due to DB issue: ${err?.message ?? err}`);
    } finally {
      client?.release();
    }
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleDynamicBusReminders() {
    await this.ensureTables();
    let client: PoolClient | undefined;
    try {
      client = await this.connectWithRetry();
      const query = `
        SELECT t.id as trip_id, t.departure_time, r.name as route_name, 
               b.plate_number, bk.passenger_name, bk.passenger_phone, bk.seat_number
        FROM trips t
        JOIN routes r ON t.route_id::text = r.id::text
        JOIN buses b ON t.bus_id::text = b.id::text
        JOIN bookings bk ON t.id::text = bk.trip_id::text
        WHERE bk.status = 'CONFIRMED'
          AND t.departure_time >= NOW() + INTERVAL '25 minutes'
          AND t.departure_time <= NOW() + INTERVAL '30 minutes';
      `;

      const res = await client.query(query);
      const upcomingBookings = res.rows;

      for (const booking of upcomingBookings) {
        const template = this.broadcastTemplateStore;
        let customizedMessage = template
          .replace(/{name}/g, booking.passenger_name)
          .replace(/{plate}/g, booking.plate_number)
          .replace(/{seat}/g, booking.seat_number)
          .replace(/{route}/g, booking.route_name);

        if (customizedMessage.includes('{}')) {
          customizedMessage = customizedMessage
            .replace('{}', booking.passenger_name)
            .replace('{}', booking.plate_number);
        }

        console.log(
          `[DYNAMIC OUT-OF-APP ALERT to ${booking.passenger_phone}]: ${customizedMessage}`
        );
      }
    } catch (err: any) {
      this.logger.warn(
        `Dynamic notification skipped due to DB connection issue: ${err?.message ?? err}`
      );
    } finally {
      client?.release();
    }
  }
 @Post('bookings/proofs/clear')
async clearBookingProofs(@Body() body: { id?: string; clearAll?: boolean }) {
  await this.ensureTables();
  try {
    if (body?.id) {
      const targetId = String(body.id).trim();
      const res = await this.queryWithRetry(
        `DELETE FROM payment_proofs
         WHERE id::text = $1 OR booking_id::text = $1
         RETURNING id`,
        [targetId]
      );
      return {
        success: true,
        deletedCount: res.rowCount || 0,
        message: `Removed ${res.rowCount || 0} referral link record(s) from database.`,
      };
    }

    const res = await this.queryWithRetry(
      `DELETE FROM payment_proofs RETURNING id`
    );
    return {
      success: true,
      deletedCount: res.rowCount || 0,
      message: `Cleared all ${res.rowCount || 0} referral link record(s) from database.`,
    };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}}