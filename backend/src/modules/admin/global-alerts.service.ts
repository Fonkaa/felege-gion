import { Injectable, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class GlobalAlertsService implements OnModuleInit {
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

  async createAlert(payload: {
    tripId?: string;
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