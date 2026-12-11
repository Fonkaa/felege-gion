import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class AdminService {
  constructor(private readonly db: DatabaseService) {}

  async getDashboardStats() {
    const tripsCount = await this.db.query('SELECT COUNT(*)::int AS count FROM trips');
    const busesCount = await this.db.query('SELECT COUNT(*)::int AS count FROM buses');
    const bookingsCount = await this.db.query(
      "SELECT COUNT(*)::int AS count, COALESCE(SUM(total_amount), 0)::int AS revenue FROM bookings WHERE status = 'CONFIRMED'"
    );
    const boardedCount = await this.db.query(
      "SELECT COUNT(*)::int AS count FROM tickets WHERE status = 'BOARDED'"
    );
    return {
      totalTrips: tripsCount.rows[0].count,
      activeBuses: busesCount.rows[0].count,
      confirmedBookings: bookingsCount.rows[0].count,
      totalRevenueEtb: bookingsCount.rows[0].revenue,
      boardedPassengers: boardedCount.rows[0].count,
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
    const normalizedPlate = body.plateNumber.trim().toUpperCase().replace(/\s+/g, '');

    const dup = await this.db.query('SELECT id FROM buses WHERE plate_number = $1', [normalizedPlate]);
    if (dup.rows.length > 0) {
      throw new ConflictException(`Plate number (Targa) ${normalizedPlate} is already registered.`);
    }

    const comp = await this.db.query('SELECT id FROM companies LIMIT 1');
    const bt = await this.db.query('SELECT id FROM bus_types LIMIT 1');

    const res = await this.db.query(
      `INSERT INTO buses (company_id, plate_number, name_code, bus_type_id, capacity, status)
       VALUES ($1, $2, $3, $4, $5, 'ACTIVE') RETURNING *`,
      [comp.rows[0]?.id, normalizedPlate, body.nameCode, bt.rows[0]?.id, body.capacity || 20]
    );
    return res.rows[0];
  }

  async listRoutes() {
    const res = await this.db.query('SELECT * FROM routes ORDER BY id ASC');
    return res.rows;
  }

  async createRoute(body: { nameEn: string; nameAm: string; distanceKm: number; durationMinutes: number }) {
    const comp = await this.db.query('SELECT id FROM companies LIMIT 1');
    const res = await this.db.query(
      `INSERT INTO routes (company_id, name, distance_km, duration_minutes)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [
        comp.rows[0]?.id,
        JSON.stringify({ en: body.nameEn, am: body.nameAm || body.nameEn }),
        body.distanceKm || 300,
        body.durationMinutes || 240,
      ]
    );
    return res.rows[0];
  }

  async createTrip(body: { routeId: string; busId: string; basePrice: number; departureHoursFromNow?: number }) {
    if (!body.routeId || !body.busId || !body.basePrice) {
      throw new BadRequestException('Route, Bus, and Base Price are required.');
    }

    const busRes = await this.db.query(
      `SELECT b.*, bt.default_layout FROM buses b
       JOIN bus_types bt ON b.bus_type_id = bt.id
       WHERE b.id = $1`,
      [body.busId]
    );
    if (busRes.rows.length === 0) {
      throw new BadRequestException('Selected bus not found.');
    }

    const hours = body.departureHoursFromNow || 5;
    const tripRes = await this.db.query(
      `INSERT INTO trips (route_id, bus_id, departure_at, status, base_price)
       VALUES ($1, $2, NOW() + ($3 || ' hours')::interval, 'SCHEDULED', $4) RETURNING *`,
      [body.routeId, body.busId, hours, body.basePrice]
    );
    const trip = tripRes.rows[0];

    // Dynamically generate seats from the bus's configured layout JSON (FR-DYN-02)
    const layout = busRes.rows[0].default_layout;
    const cells = layout?.cells || [];
    for (const cell of cells) {
      if (cell.type === 'seat') {
        const seatPrice = cell.category === 'VIP' ? Number(body.basePrice) + 150 : Number(body.basePrice);
        await this.db.query(
          `INSERT INTO trip_seats (trip_id, seat_label, category, price, status)
           VALUES ($1, $2, $3, $4, 'AVAILABLE')`,
          [trip.id, cell.label, cell.category || 'Standard', seatPrice]
        );
      }
    }

    return trip;
  }

  async getTripManifest(tripId: string) {
    const res = await this.db.query(
      `SELECT tk.*, b.id AS booking_id, b.status AS booking_status, b.total_amount, b.created_at
       FROM tickets tk
       JOIN bookings b ON tk.booking_id = b.id
       WHERE b.trip_id = $1
       ORDER BY tk.seat_label ASC`,
      [tripId]
    );
    return res.rows;
  }
}
