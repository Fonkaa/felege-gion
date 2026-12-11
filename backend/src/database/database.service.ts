import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  public pool: Pool;

  constructor() {
    const dbUrl = process.env.DATABASE_URL;
    const useSsl = Boolean(dbUrl && !dbUrl.includes('localhost') && !dbUrl.includes('127.0.0.1'));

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

  async onModuleInit() {
    if (!process.env.DATABASE_URL) return;
    try {
      await this.withRetry(() => this.initializeSchema());
      await this.withRetry(() => this.seedInitialData());
      this.logger.log('Neon PostgreSQL Phase 2 schema and bilingual operational data ready.');
    } catch (err: any) {
      this.logger.error(`Database initialization error: ${err?.message ?? err}`);
    }
  }

  async onModuleDestroy() {
    await this.pool.end().catch(() => undefined);
  }

  async query<R extends QueryResultRow = any>(text: string, params?: any[]): Promise<QueryResult<R>> {
    return this.withRetry<QueryResult<R>>(() => this.pool.query<R>(text, params));
  }

  async getClient(): Promise<PoolClient> {
    return this.withRetry<PoolClient>(() => this.pool.connect());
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

  private async withRetry<T = any>(fn: () => Promise<T>, retries = 2, delayMs = 400): Promise<T> {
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

      CREATE TABLE IF NOT EXISTS route_stops (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        route_id UUID REFERENCES routes(id) ON DELETE CASCADE,
        stop_order INT NOT NULL,
        name JSONB NOT NULL,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        offset_minutes INT DEFAULT 0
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

      CREATE TABLE IF NOT EXISTS refunds (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        booking_id UUID REFERENCES bookings(id),
        amount INT NOT NULL,
        reason TEXT,
        status VARCHAR(50) DEFAULT 'COMPLETED',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS stop_events (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
        stop_order INT NOT NULL,
        stop_name JSONB NOT NULL,
        state VARCHAR(30) DEFAULT 'UPCOMING',
        arrived_at TIMESTAMP WITH TIME ZONE,
        departed_at TIMESTAMP WITH TIME ZONE,
        UNIQUE(trip_id, stop_order)
      );

      CREATE TABLE IF NOT EXISTS location_points (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
        latitude DECIMAL(10, 8) NOT NULL,
        longitude DECIMAL(11, 8) NOT NULL,
        speed_kmh INT DEFAULT 65,
        heading INT DEFAULT 0,
        recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
        trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
        alert_code VARCHAR(30) NOT NULL,
        channel VARCHAR(50) NOT NULL,
        message JSONB NOT NULL,
        status VARCHAR(30) DEFAULT 'SCHEDULED',
        scheduled_offset_min INT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  private async seedInitialData() {
    const stopsCheck = await this.pool.query('SELECT COUNT(*)::int AS count FROM stop_events');
    if (stopsCheck.rows[0].count > 0) return;

    const tripsRes = await this.pool.query('SELECT id FROM trips ORDER BY departure_at ASC');
    if (tripsRes.rows.length === 0) return;

    const firstTripId = tripsRes.rows[0].id;
    const defaultStops = [
      { order: 1, name: { en: 'Addis Ababa (Meskel Square)', am: 'አዲስ አበባ (መስቀል አደባባይ)' }, state: 'DEPARTED' },
      { order: 2, name: { en: 'Sululta Check-point', am: 'ሱሉልታ ኬላ' }, state: 'DEPARTED' },
      { order: 3, name: { en: 'Fiche Station', am: 'ፍቼ መናኸሪያ' }, state: 'ARRIVED' },
      { order: 4, name: { en: 'Dejen Abay Gorge', am: 'ደጀን አባይ ሸለቆ' }, state: 'UPCOMING' },
      { order: 5, name: { en: 'Bahir Dar Main Terminal', am: 'ባህር ዳር ዋና መናኸሪያ' }, state: 'UPCOMING' },
    ];

    for (const st of defaultStops) {
      await this.pool.query(
        `INSERT INTO stop_events (trip_id, stop_order, stop_name, state, arrived_at, departed_at)
         VALUES ($1, $2, $3, $4, CASE WHEN $4 != 'UPCOMING' THEN NOW() - INTERVAL '30 minutes' ELSE NULL END,
                 CASE WHEN $4 = 'DEPARTED' THEN NOW() - INTERVAL '15 minutes' ELSE NULL END)
         ON CONFLICT (trip_id, stop_order) DO NOTHING`,
        [firstTripId, st.order, JSON.stringify(st.name), st.state]
      );
    }

    await this.pool.query(
      `INSERT INTO location_points (trip_id, latitude, longitude, speed_kmh, heading)
       VALUES ($1, 9.7833, 38.7333, 72, 340)`,
      [firstTripId]
    );
  }
}