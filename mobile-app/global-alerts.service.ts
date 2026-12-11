import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Pool } from 'pg';

@Injectable()
export class GlobalAlertsService implements OnModuleInit {
  private readonly logger = new Logger(GlobalAlertsService.name);
  private pool: Pool;

  constructor() {
    const dbUrl = process.env.DATABASE_URL;
    const useSsl = Boolean(
      dbUrl && !dbUrl.includes('localhost') && !dbUrl.includes('127.0.0.1')
    );

    this.pool = new Pool({
      connectionString: dbUrl,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    });
  }

  async onModuleInit() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS global_departure_alerts (
        id SERIAL PRIMARY KEY,
        trip_id VARCHAR(120),
        minutes_before INTEGER NOT NULL DEFAULT 10,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async checkTenMinuteDepartures() {
    try {
      await this.onModuleInit();

      // Finds trips departing within the next 10 minutes that have not already triggered a 10-min alert
      const result = await this.pool.query(`
        SELECT t.id, t.departure_time, b.plate_number, b.name_code,
               c1.name AS origin_city, c2.name AS dest_city
        FROM trips t
        LEFT JOIN buses b ON t.bus_id = b.id
        LEFT JOIN routes r ON t.route_id = r.id
        LEFT JOIN cities c1 ON r.origin_city_id = c1.id
        LEFT JOIN cities c2 ON r.destination_city_id = c2.id
        WHERE t.status = 'SCHEDULED'
          AND t.departure_time > NOW()
          AND t.departure_time <= NOW() + INTERVAL '10 minutes'
          AND NOT EXISTS (
            SELECT 1
            FROM global_departure_alerts g
            WHERE g.trip_id::text = t.id::text
              AND g.minutes_before = 10
          );
      `);

      for (const trip of result.rows) {
        const msLeft = new Date(trip.departure_time).getTime() - Date.now();
        const minsLeft = Math.max(1, Math.ceil(msLeft / 60000));
        const routeLabel = `${trip.origin_city || 'Origin'} -> ${trip.dest_city || 'Destination'}`;
        const busLabel = trip.plate_number || trip.name_code || 'Bus';

        const msg = `${minsLeft} minute(s) left until ${busLabel} (${routeLabel}) leaves the starting terminal. Please board immediately.`;

        await this.createAlert({
          tripId: String(trip.id),
          minutesBefore: minsLeft,
          message: msg,
        });
        this.logger.log(`Auto-sent 10-min departure alert for trip ${trip.id}`);
      }
    } catch (err) {
      this.logger.error('Failed checking 10-minute departures', err as any);
    }
  }

  async createAlert(payload: {
    tripId?: string | null;
    minutesBefore?: number;
    message: string;
  }) {
    await this.onModuleInit();
    const minutesBefore = Number(payload?.minutesBefore ?? 10);
    const message = String(payload?.message || '').trim();

    const result = await this.pool.query(
      `
      INSERT INTO global_departure_alerts (trip_id, minutes_before, message, created_at)
      VALUES ($1, $2, $3, NOW())
      RETURNING *;
      `,
      [payload?.tripId || null, minutesBefore, message]
    );

    return { success: true, data: result.rows[0] };
  }

  async getRecentAlerts(limit = 10) {
    await this.onModuleInit();
    const result = await this.pool.query(
      `
      SELECT * FROM global_departure_alerts
      ORDER BY created_at DESC
      LIMIT $1;
      `,
      [limit]
    );
    return { success: true, data: result.rows };
  }
}