import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class TrackingService {
  constructor(private readonly db: DatabaseService) {}

  async getTripTracking(tripId: string) {
    const tripRes = await this.db.query(
      `SELECT t.*, b.plate_number, b.name_code AS bus_name, r.name AS route_name,
        (SELECT COUNT(*)::int FROM trip_seats ts WHERE ts.trip_id = t.id AND ts.status = 'AVAILABLE') AS available_seats,
        (SELECT COUNT(*)::int FROM trip_seats ts WHERE ts.trip_id = t.id AND ts.status = 'BOOKED') AS booked_seats,
        (SELECT COUNT(*)::int FROM tickets tk JOIN bookings bk ON tk.booking_id = bk.id WHERE bk.trip_id = t.id AND tk.status = 'BOARDED') AS boarded_count
       FROM trips t
       JOIN buses b ON t.bus_id = b.id
       JOIN routes r ON t.route_id = r.id
       WHERE t.id = $1`,
      [tripId]
    );
    if (tripRes.rows.length === 0) {
      throw new NotFoundException('Trip not found');
    }

    let stopsRes = await this.db.query(
      `SELECT * FROM stop_events WHERE trip_id = $1 ORDER BY stop_order ASC`,
      [tripId]
    );

    // Auto-create default stops if a newly scheduled trip doesn't have stop events yet
    if (stopsRes.rows.length === 0) {
      const defaultStops = [
        { order: 1, name: { en: 'Origin Terminal', am: 'መነሻ ተርሚናል' }, state: 'ARRIVED' },
        { order: 2, name: { en: 'Midway Station', am: 'መካከለኛ ፌርማታ' }, state: 'UPCOMING' },
        { order: 3, name: { en: 'Destination Terminal', am: 'መድረሻ ተርሚናል' }, state: 'UPCOMING' },
      ];
      for (const st of defaultStops) {
        await this.db.query(
          `INSERT INTO stop_events (trip_id, stop_order, stop_name, state) VALUES ($1, $2, $3, $4)`,
          [tripId, st.order, JSON.stringify(st.name), st.state]
        );
      }
      stopsRes = await this.db.query(
        `SELECT * FROM stop_events WHERE trip_id = $1 ORDER BY stop_order ASC`,
        [tripId]
      );
    }

    const locRes = await this.db.query(
      `SELECT * FROM location_points WHERE trip_id = $1 ORDER BY recorded_at DESC LIMIT 1`,
      [tripId]
    );

    const alertsRes = await this.db.query(
      `SELECT * FROM notifications WHERE trip_id = $1 ORDER BY scheduled_offset_min DESC LIMIT 10`,
      [tripId]
    );

    return {
      trip: tripRes.rows[0],
      lastLocation: locRes.rows[0] || { latitude: 9.0108, longitude: 38.7613, speed_kmh: 60 },
      stops: stopsRes.rows,
      alerts: alertsRes.rows,
    };
  }

  async updateStopStatus(tripId: string, stopOrder: number, state: 'UPCOMING' | 'ARRIVED' | 'DEPARTED') {
    await this.db.query(
      `UPDATE stop_events
       SET state = $3,
           arrived_at = CASE WHEN $3 = 'ARRIVED' THEN NOW() ELSE arrived_at END,
           departed_at = CASE WHEN $3 = 'DEPARTED' THEN NOW() ELSE departed_at END
       WHERE trip_id = $1 AND stop_order = $2`,
      [tripId, stopOrder, state]
    );

    if (stopOrder === 1 && state === 'DEPARTED') {
      await this.db.query(`UPDATE trips SET status = 'IN_TRANSIT' WHERE id = $1`, [tripId]);
      await this.db.query(`UPDATE notifications SET status = 'STOPPED_DEPARTED' WHERE trip_id = $1 AND status = 'SCHEDULED'`, [tripId]);
    }
    return this.getTripTracking(tripId);
  }

  async updateGpsLocation(tripId: string, body: { latitude: number; longitude: number; speedKmh?: number }) {
    await this.db.query(
      `INSERT INTO location_points (trip_id, latitude, longitude, speed_kmh)
       VALUES ($1, $2, $3, $4)`,
      [tripId, body.latitude, body.longitude, body.speedKmh || 68]
    );
    return this.getTripTracking(tripId);
  }

  // FR-TKT-06 & BR-13: QR Boarding Verification
  async scanAndBoardTicket(qrCode: string) {
    const cleanQr = qrCode.trim();
    const res = await this.db.query(
      `SELECT tk.*, b.trip_id, b.status AS booking_status
       FROM tickets tk
       JOIN bookings b ON tk.booking_id = b.id
       WHERE tk.qr_code = $1`,
      [cleanQr]
    );

    if (res.rows.length === 0) {
      throw new NotFoundException(`Invalid Ticket: QR code "${cleanQr}" does not exist.`);
    }

    const ticket = res.rows[0];
    if (ticket.status === 'CANCELLED' || ticket.booking_status === 'CANCELLED') {
      throw new BadRequestException(`Rejected: Ticket "${cleanQr}" has been CANCELLED.`);
    }
    if (ticket.status === 'BOARDED') {
      throw new BadRequestException(`Duplicate Scan (BR-13): Passenger ${ticket.passenger_name} (Seat ${ticket.seat_label}) is already BOARDED.`);
    }
    if (ticket.status !== 'VALID') {
      throw new BadRequestException(`Rejected: Ticket status is ${ticket.status}. Payment must be confirmed first.`);
    }

    await this.db.query(
      `UPDATE tickets SET status = 'BOARDED', boarded_at = NOW() WHERE id = $1`,
      [ticket.id]
    );

    // FR-NOTI-04: Stop departure alerts automatically once passenger is marked as Boarded
    await this.db.query(
      `UPDATE notifications SET status = 'STOPPED_BOARDED' WHERE booking_id = $1`,
      [ticket.booking_id]
    );

    return {
      verified: true,
      ticketId: ticket.id,
      qrCode: cleanQr,
      passengerName: ticket.passenger_name,
      seatLabel: ticket.seat_label,
      status: 'BOARDED',
      message: `Boarding Verified! Passenger ${ticket.passenger_name} (Seat ${ticket.seat_label}) marked as BOARDED. Alerts stopped.`,
    };
  }
}
