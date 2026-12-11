import { Controller, Get } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Controller('trips')
export class TripsController {
  constructor(private readonly db: DatabaseService) {}

  @Get('search')
  async searchTrips() {
    try {
      const query = `
        SELECT
          t.id,
          t.base_price,
          t.status,
          TO_CHAR(t.departure_time, 'YYYY-MM-DD HH24:MI:SS') AS departure_time,
          t.available_seats,
          r.name AS route_name,
          c1.name AS origin,
          c2.name AS destination,
          b.plate_number,
          b.name_code AS bus_name
        FROM trips t
        LEFT JOIN routes r ON t.route_id::text = r.id::text
        LEFT JOIN cities c1 ON r.origin_city_id::text = c1.id::text
        LEFT JOIN cities c2 ON r.destination_city_id::text = c2.id::text
        LEFT JOIN buses b ON t.bus_id::text = b.id::text
        WHERE COALESCE(t.status, 'SCHEDULED') <> 'COMPLETED'
          AND COALESCE(t.available_seats, 18) > 0
        ORDER BY t.departure_time ASC;
      `;
      const result = await this.db.query(query);
      return result.rows;
    } catch {
      return [];
    }
  }
}