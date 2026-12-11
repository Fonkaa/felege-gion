import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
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

    // Schedule T-30, T-20, T-10, T-5, T-0 departure alerts (FR-NOTI-01)
    const alertSchedule = [
      { code: 'T-30', offset: 30, ch: 'Push + In-App', msg: { en: '30 mins to departure: Check boarding point & Targa.', am: 'ለመነሻ 30 ደቂቃ ቀርቷል፡ መሳፈሪያ ቦታ እና ታርጋ ያረጋግጡ።' } },
      { code: 'T-20', offset: 20, ch: 'Push + In-App', msg: { en: '20 mins to departure: Please head to station.', am: 'ለመነሻ 20 ደቂቃ ቀርቷል፡ እባክዎ ወደ መናኸሪያ ይጓዙ።' } },
      { code: 'T-10', offset: 10, ch: 'Push + In-App + SMS', msg: { en: '10 mins left! Switching to 5-min alert interval.', am: '10 ደቂቃ ቀርቷል! ወደ 5 ደቂቃ ተከታታይ ማስታወሻ ተቀይሯል።' } },
      { code: 'T-5', offset: 5, ch: 'Push + In-App + SMS', msg: { en: 'Final call (5 mins): Bus is about to depart!', am: 'የመጨረሻ ጥሪ (5 ደቂቃ)፡ ባሱ ሊነሳ ነው!' } },
      { code: 'T-0', offset: 0, ch: 'Push + In-App', msg: { en: 'Departure time reached.', am: 'የመነሻ ሰዓት ደርሷል።' } },
    ];

    for (const al of alertSchedule) {
      await this.db.query(
        `INSERT INTO notifications (booking_id, trip_id, alert_code, channel, message, status, scheduled_offset_min)
         VALUES ($1, $2, $3, $4, $5, 'SCHEDULED', $6)`,
        [booking.id, tripId, al.code, al.ch, JSON.stringify(al.msg), al.offset]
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

  async cancelBooking(bookingId: string, reason: string = 'Customer requested cancellation') {
    const client = await this.db.getClient();
    try {
      await client.query('BEGIN');
      const bookRes = await client.query('SELECT * FROM bookings WHERE id = $1', [bookingId]);
      if (bookRes.rows.length === 0) {
        throw new NotFoundException('Booking not found');
      }
      const booking = bookRes.rows[0];
      if (booking.status === 'CANCELLED') {
        throw new BadRequestException('Booking is already cancelled');
      }

      // 1. Update booking & tickets to CANCELLED
      await client.query(`UPDATE bookings SET status = 'CANCELLED' WHERE id = $1`, [bookingId]);
      await client.query(`UPDATE tickets SET status = 'CANCELLED' WHERE booking_id = $1`, [bookingId]);

      // 2. Release seats back to AVAILABLE
      await client.query(
        `UPDATE trip_seats SET status = 'AVAILABLE', held_by = NULL, held_expires_at = NULL
         WHERE trip_id = $1 AND seat_label IN (SELECT seat_label FROM tickets WHERE booking_id = $2)`,
        [booking.trip_id, bookingId]
      );

      // 3. Stop pending departure alerts (FR-NOTI-04)
      await client.query(
        `UPDATE notifications SET status = 'STOPPED_CANCELLED' WHERE booking_id = $1`,
        [bookingId]
      );

      // 4. Record Refund (FR-PAY-09)
      const refundRes = await client.query(
        `INSERT INTO refunds (booking_id, amount, reason, status)
         VALUES ($1, $2, $3, 'COMPLETED') RETURNING *`,
        [bookingId, booking.total_amount, reason]
      );

      await client.query('COMMIT');
      return {
        cancelled: true,
        bookingId,
        refund: refundRes.rows[0],
        message: 'Booking cancelled, seats released, and refund recorded.',
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}
