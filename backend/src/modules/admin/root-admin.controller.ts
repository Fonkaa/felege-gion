import { Controller, Get, Post, Body } from '@nestjs/common';
import { Pool } from 'pg';

@Controller()
export class RootAdminController {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  @Get(['dashboard', 'admin/dashboard'])
  async getDashboard() {
    try {
      const client = await this.pool.connect();
      const tripsRes = await client.query('SELECT COUNT(*) FROM trips');
      const bookingsRes = await client.query('SELECT COUNT(*) FROM bookings');
      const revenueRes = await client.query('SELECT COALESCE(SUM(amount), 0) as total FROM payments');
      const busesRes = await client.query('SELECT COUNT(*) FROM buses');
      client.release();

      return {
        success: true,
        totalTrips: parseInt(tripsRes.rows[0].count, 10),
        totalBookings: parseInt(bookingsRes.rows[0].count, 10),
        totalRevenue: parseFloat(revenueRes.rows[0].total),
        totalBuses: parseInt(busesRes.rows[0].count, 10),
      };
    } catch (err: any) {
      return { success: false, totalTrips: 0 };
    }
  }

  @Get(['buses', 'admin/buses'])
  async getBuses() {
    try {
      const result = await this.pool.query('SELECT * FROM buses ORDER BY name_code ASC');
      return result.rows;
    } catch (e) { return []; }
  }

  @Get(['routes', 'admin/routes'])
  async getRoutes() {
    try {
      const result = await this.pool.query('SELECT * FROM routes ORDER BY name ASC');
      return result.rows;
    } catch (e) { return []; }
  }

  @Get(['reports/financial', 'admin/reports/financial'])
  async getFinancialReports() {
    try {
      const client = await this.pool.connect();
      const revenueRes = await client.query('SELECT COALESCE(SUM(amount), 0) as total_revenue, COUNT(*) as total_transactions FROM payments');
      client.release();
      return { summary: revenueRes.rows[0], transactions: [] };
    } catch (e) { return { summary: { total_revenue: 0, total_transactions: 0 }, transactions: [] }; }
  }
}
