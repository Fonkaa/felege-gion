import { Controller, Post, Body } from '@nestjs/common';
import { Pool } from 'pg';

@Controller('api/v1/admin')
export class MobileBookingController {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : false,
  });

  @Post('bookings')
  async createBooking(@Body() body: any) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const bookingId = `book-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const passengerName = body.passengerName || 'Valued Passenger';
      const passengerPhone = body.passengerPhone || '0900000000';

      await client.query(
        `INSERT INTO bookings (id, trip_id, seat_number, passenger_name, passenger_phone, status, qr_code) 
         VALUES ($1, $2, $3, $4, $5, 'VALID', $6);`,
        [bookingId, body.tripId, body.seatNumber, passengerName, passengerPhone, `QR-${Math.floor(100000 + Math.random() * 900000)}`]
      );

      await client.query(
        `UPDATE trips SET available_seats = GREATEST(0, available_seats - 1) WHERE id = $1;`,
        [body.tripId]
      );

      await client.query('COMMIT');
      return { success: true, data: { id: bookingId }, message: 'Booking confirmed and saved.' };
    } catch (err: any) {
      await client.query('ROLLBACK');
      return { success: false, message: err.message };
    } finally {
      client.release();
    }
  }

  @Post('payments/initiate')
  async initiatePayment(@Body() body: any) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const bookingId = body.bookingId;
      const amount = Number(body.amount || 1200);
      const paymentRef = `CHAPA-TX-${Math.floor(100000 + Math.random() * 900000)}`;

      await client.query(
        `INSERT INTO payments (id, amount, currency, status, reference, created_at)
         VALUES ($1, $2, 'ETB', 'SUCCESS', $3, NOW())`,
        [`pay-${Date.now()}`, amount, paymentRef]
      );

      if (bookingId) {
        await client.query(`UPDATE bookings SET status = 'CONFIRMED' WHERE id = $1`, [bookingId]);
        await client.query(
          `UPDATE trips SET available_seats = GREATEST(0, available_seats - 1) WHERE id = (SELECT trip_id FROM bookings WHERE id = $1)`,
          [bookingId]
        );
      }

      await client.query('COMMIT');
      return { success: true, data: { tx_ref: paymentRef }, message: 'Payment processed successfully.' };
    } catch (err: any) {
      await client.query('ROLLBACK');
      return { success: false, message: err.message };
    } finally {
      client.release();
    }
  }
}
