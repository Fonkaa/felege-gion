import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class PaymentService {
  constructor(private readonly db: DatabaseService) {}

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

  private normalizePhone(phone?: string): string {
    const cleaned = String(phone || '').replace(/[\s-]/g, '').trim();
    return cleaned || '0900000000';
  }

  async ensureProofTables(client: any) {
    await client.query(`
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
    `);
  }

  async getPaymentSettings() {
    const client = await this.db.getClient();
    try {
      await this.ensureProofTables(client);
      const res = await client.query('SELECT * FROM payment_settings ORDER BY provider ASC');
      return { success: true, data: res.rows };
    } catch (error: any) {
      throw new BadRequestException(`Failed to fetch payment settings: ${error.message}`);
    } finally {
      client.release();
    }
  }

  async savePaymentSetting(body: any) {
    const client = await this.db.getClient();
    try {
      await this.ensureProofTables(client);
      const provider = String(body?.provider || 'TELEBIRR').trim().toUpperCase();
      const accountName = String(body?.accountName ?? body?.account_name ?? '').trim();
      const accountNumber = String(body?.accountNumber ?? body?.account_number ?? '').trim();
      const ussdCode = String(body?.ussdCode ?? body?.ussd_code ?? '').trim();
      const isActive =
        body?.isActive !== undefined
          ? Boolean(body.isActive)
          : body?.is_active !== undefined
            ? Boolean(body.is_active)
            : true;

      if (!accountName || !accountNumber) {
        throw new BadRequestException('Account name and account/phone number are required.');
      }

      const id = `pay-set-${provider.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      await client.query(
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

      return {
        success: true,
        message: `${provider} payment details saved successfully.`,
      };
    } catch (error: any) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException(`Failed to save payment setting: ${error.message}`);
    } finally {
      client.release();
    }
  }

  async submitProofAndBook(body: any) {
    const rawLink = String(body?.referralLink ?? body?.receiptLink ?? '').trim();
    const normalizedLink = this.normalizeReceiptLink(rawLink);
    if (!normalizedLink) {
      throw new BadRequestException('Please enter a valid https:// referral or receipt link.');
    }

    const tripId = String(body?.tripId || '').trim();
    const seatNumber = String(body?.seatNumber || '').trim();
    if (!tripId || !seatNumber) {
      throw new BadRequestException('Trip ID and seat number are required.');
    }

    const passengerName = String(body?.passengerName || 'Valued Passenger').trim();
    const passengerPhone = this.normalizePhone(body?.passengerPhone);
    const provider = String(body?.provider || 'TELEBIRR').trim().toUpperCase();
    const receiptImage = body?.receiptImage ? String(body.receiptImage) : null;
    const amount = Number(body?.amount || 1200);
    const currency = String(body?.currency || 'ETB').trim().toUpperCase();

    const client = await this.db.getClient();
    try {
      await this.ensureProofTables(client);
      await client.query('BEGIN');

      // 1. Check link uniqueness first
      const existingProof = await client.query(
        `SELECT id FROM payment_proofs WHERE normalized_link = $1`,
        [normalizedLink]
      );
      if (existingProof.rows.length > 0) {
        await client.query('ROLLBACK');
        throw new ConflictException('This referral/receipt link has already been used.');
      }

      // 2. Lock trip row and verify availability
      const tripRes = await client.query(
        `SELECT id, available_seats, status FROM trips WHERE id::text = $1 FOR UPDATE`,
        [tripId]
      );
      if (tripRes.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new BadRequestException('Trip not found.');
      }
      if (Number(tripRes.rows[0].available_seats ?? 0) <= 0) {
        await client.query('ROLLBACK');
        throw new BadRequestException('No seats available on this trip.');
      }

      // 3. Ensure seat is not already booked
      const seatBookedRes = await client.query(
        `SELECT id FROM bookings
         WHERE trip_id::text = $1 AND seat_number = $2
           AND status IN ('VALID', 'CONFIRMED', 'BOOKED')`,
        [tripId, seatNumber]
      );
      if (seatBookedRes.rows.length > 0) {
        await client.query('ROLLBACK');
        throw new ConflictException(`Seat ${seatNumber} is already booked.`);
      }

      const bookingId = `book-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const proofId = `proof-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const paymentRef = `PROOF-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;
      const qrCode = `QR-${Math.floor(100000 + Math.random() * 900000)}`;

      // 4. Insert unique proof (DB UNIQUE index also protects against concurrency)
      await client.query(
        `INSERT INTO payment_proofs (id, booking_id, trip_id, provider, raw_link, normalized_link, receipt_image, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'VERIFIED_UNIQUE')`,
        [proofId, bookingId, tripId, provider, rawLink, normalizedLink, receiptImage]
      );

      // 5. Create confirmed booking
      await client.query(
        `INSERT INTO bookings (id, trip_id, seat_number, passenger_name, passenger_phone, status, qr_code)
         VALUES ($1, $2, $3, $4, $5, 'CONFIRMED', $6)`,
        [bookingId, tripId, seatNumber, passengerName, passengerPhone, qrCode]
      );

      // 6. Record payment entry
      await client.query(
        `INSERT INTO payments (id, amount, currency, status, reference, created_at)
         VALUES ($1, $2, $3, 'SUCCESS', $4, NOW())`,
        [`pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`, amount, currency, paymentRef]
      );

      // 7. Decrement available seats on trip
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
        message: 'Referral link verified as unique and booking confirmed.',
        data: {
          bookingId,
          proofId,
          seatNumber,
          qrCode,
          paymentReference: paymentRef,
          tx_ref: paymentRef,
        },
      };
    } catch (error: any) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof BadRequestException || error instanceof ConflictException) {
        throw error;
      }
      if (error?.code === '23505') {
        throw new ConflictException('This referral/receipt link has already been used.');
      }
      throw new BadRequestException(`Proof verification failed: ${error.message}`);
    } finally {
      client.release();
    }
  }

  async initiatePayment(body: any) {
    const rawLink = String(body?.referralLink ?? body?.receiptLink ?? '').trim();
    if (rawLink) {
      const normalizedLink = this.normalizeReceiptLink(rawLink);
      if (!normalizedLink) {
        throw new BadRequestException('Please enter a valid https:// referral or receipt link.');
      }
    }

    const client = await this.db.getClient();
    try {
      await this.ensureProofTables(client);
      await client.query('BEGIN');

      const bookingId = String(body?.bookingId || '').trim();
      const amount = Number(body?.amount || 1200);
      const currency = String(body?.currency || 'ETB').trim().toUpperCase();
      const provider = String(body?.method || 'TELEBIRR').trim().toUpperCase();
      const paymentRef = `TXN-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`;

      if (rawLink) {
        const normalizedLink = this.normalizeReceiptLink(rawLink);
        const dup = await client.query(
          `SELECT id FROM payment_proofs WHERE normalized_link = $1`,
          [normalizedLink]
        );
        if (dup.rows.length > 0) {
          await client.query('ROLLBACK');
          throw new ConflictException('This referral/receipt link has already been used.');
        }

        await client.query(
          `INSERT INTO payment_proofs (id, booking_id, provider, raw_link, normalized_link, receipt_image, status)
           VALUES ($1, $2, $3, $4, $5, $6, 'VERIFIED_UNIQUE')`,
          [
            `proof-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            bookingId || null,
            provider,
            rawLink,
            normalizedLink,
            body?.receiptImage ? String(body.receiptImage) : null,
          ]
        );
      }

      await client.query(
        `INSERT INTO payments (id, amount, currency, status, reference, created_at)
         VALUES ($1, $2, $3, 'SUCCESS', $4, NOW())`,
        [`pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`, amount, currency, paymentRef]
      );

      if (bookingId) {
        await client.query(`UPDATE bookings SET status = 'CONFIRMED' WHERE id = $1`, [bookingId]);
      }

      await client.query('COMMIT');
      return {
        success: true,
        paymentReference: paymentRef,
        tx_ref: paymentRef,
        message: 'Payment recorded successfully.',
      };
    } catch (error: any) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof BadRequestException || error instanceof ConflictException) {
        throw error;
      }
      if (error?.code === '23505') {
        throw new ConflictException('This referral/receipt link has already been used.');
      }
      throw new BadRequestException(`Payment processing failed: ${error.message}`);
    } finally {
      client.release();
    }
  }
}