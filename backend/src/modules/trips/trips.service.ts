import { Injectable, NotFoundException } from '@nestjs/common';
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
        TO_CHAR(t.departure_at, 'YYYY-MM-DD HH24:MI:SS') AS departure_at_formatted,
        t.departure_at,
        t.created_at,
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
        (
          SELECT COUNT(*)::int
          FROM trip_seats ts
          WHERE ts.trip_id = t.id
            AND (
              ts.status = 'AVAILABLE'
              OR (ts.status = 'HELD' AND ts.held_expires_at <= NOW())
            )
        ) AS available_seats
      FROM trips t
      JOIN buses b ON t.bus_id = b.id
      JOIN bus_types bt ON b.bus_type_id = bt.id
      JOIN routes r ON t.route_id = r.id
      WHERE COALESCE(t.status, 'SCHEDULED') <> 'COMPLETED'
        AND COALESCE(t.created_at, t.departure_at) >= NOW() - INTERVAL '24 hours'
        AND (
          SELECT COUNT(*)::int
          FROM trip_seats ts
          WHERE ts.trip_id = t.id
            AND (
              ts.status = 'AVAILABLE'
              OR (ts.status = 'HELD' AND ts.held_expires_at <= NOW())
            )
        ) > 0
      ORDER BY t.departure_at ASC
    `);

    return res.rows.map((row: any) => ({
      ...row,
      departure_at: row.departure_at_formatted || row.departure_at,
    }));
  }

  async getTripDetails(tripId: string) {
    const res = await this.db.query(
      `SELECT
         t.*,
         TO_CHAR(t.departure_at, 'YYYY-MM-DD HH24:MI:SS') AS departure_at_formatted,
         b.plate_number,
         b.name_code AS bus_name,
         bt.name AS bus_type,
         bt.default_layout,
         r.name AS route_name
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
    const row = res.rows[0];
    return {
      ...row,
      departure_at: row.departure_at_formatted || row.departure_at,
    };
  }

  async getTripSeats(tripId: string) {
    await this.db.query(
      `UPDATE trip_seats
       SET status = 'AVAILABLE', held_by = NULL, held_expires_at = NULL
       WHERE trip_id = $1 AND status = 'HELD' AND held_expires_at <= NOW()`,
      [tripId]
    );
    const res = await this.db.query(
      `SELECT id, seat_label, category, price, status, held_expires_at
       FROM trip_seats
       WHERE trip_id = $1
       ORDER BY seat_label ASC`,
      [tripId]
    );
    return res.rows;
  }
}