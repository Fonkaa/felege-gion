import { Injectable, ConflictException } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class SeatLockService {
  private memoryLocks = new Map<string, { userId: string; expiresAt: number }>();
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : false,
  });

  async holdSeats(tripId: string, seatLabels: string[], userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    const now = Date.now();
    const ttlMs = 10 * 60 * 1000;

    try {
      await client.query('BEGIN');

      for (const seat of seatLabels) {
        const lockKey = `lock:trip:${tripId}:seat:${seat}`;
        const existingLock = this.memoryLocks.get(lockKey);

        if (existingLock && existingLock.expiresAt > now && existingLock.userId !== userId) {
          throw new ConflictException(`Seat ${seat} has just been taken or held by another user.`);
        }

        this.memoryLocks.set(lockKey, { userId, expiresAt: now + ttlMs });

        const updateResult = await client.query(
          `UPDATE trip_seats 
           SET status = 'HELD', held_expires_at = NOW() + INTERVAL '10 minutes' 
           WHERE trip_id = $1 AND seat_label = $2 AND (status = 'AVAILABLE' OR held_expires_at < NOW())`,
          [tripId, seat]
        );

        if (updateResult.rowCount === 0) {
          this.memoryLocks.delete(lockKey);
          throw new ConflictException(`Seat ${seat} is no longer available.`);
        }
      }

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
