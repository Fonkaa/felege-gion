import { Injectable, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import PDFDocument = require('pdfkit');

@Injectable()
export class ReportsService {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  async getFinancialSummary() {
    const query = `
      SELECT 
        DATE(created_at) as tx_date,
        COUNT(*) as total_transactions,
        currency,
        SUM(amount) as total_revenue_etb
      FROM payments
      WHERE status = 'SUCCESS'
      GROUP BY DATE(created_at), currency
      ORDER BY tx_date DESC;
    `;
    const result = await this.pool.query(query);
    return result.rows;
  }

  async generateManifestCsv(tripId: string) {
    const tripQuery = `
      SELECT t.*, r.name as route_name, b.plate_number, b.name_code as bus_name
      FROM trips t
      JOIN routes r ON t.route_id = r.id
      JOIN buses b ON t.bus_id = b.id
      WHERE t.id = $1;
    `;
    const tripRes = await this.pool.query(tripQuery, [tripId]);
    if (tripRes.rows.length === 0) throw new NotFoundException('Trip not found');
    const trip = tripRes.rows[0];

    const manifestQuery = `
      SELECT bk.seat_label, bk.passenger_name, bk.passenger_phone, bk.qr_code, bk.status
      FROM bookings bk
      WHERE bk.trip_id = $1
      ORDER BY bk.seat_label ASC;
    `;
    const manifestRes = await this.pool.query(manifestQuery, [tripId]);

    let csv = 'Seat,Passenger Name,Phone Number,QR Code,Status\n';
    manifestRes.rows.forEach(row => {
      csv += `${row.seat_label},"${row.passenger_name}",${row.passenger_phone},${row.qr_code},${row.status}\n`; });  return { filename: `manifest-${trip.plate_number.replace(/[^a-zA-Z0-9]/g, '-')}.csv`,
      csvContent: csv,
    };
  }

  async generateManifestPdf(tripId: string) {
    const tripQuery = `
      SELECT t.*, r.name as route_name, b.plate_number, b.name_code as bus_name
      FROM trips t
      JOIN routes r ON t.route_id = r.id
      JOIN buses b ON t.bus_id = b.id
      WHERE t.id = $1;
    `;
    const tripRes = await this.pool.query(tripQuery, [tripId]);
    if (tripRes.rows.length === 0) throw new NotFoundException('Trip not found');
    const trip = tripRes.rows[0];

    const manifestQuery = `
      SELECT bk.seat_label, bk.passenger_name, bk.passenger_phone, bk.qr_code, bk.status
      FROM bookings bk
      WHERE bk.trip_id = $1
      ORDER BY bk.seat_label ASC;
    `;
    const manifestRes = await this.pool.query(manifestQuery, [tripId]);

    const doc = new PDFDocument({ margin: 50 });

    doc.fontSize(20).font('Helvetica-Bold').text('Felegegion Bus - Official Manifest', { align: 'center' });
    doc.moveDown();
    
    doc.fontSize(12).font('Helvetica-Bold').text('Official Passenger Manifest & Trip Report', { align: 'center' });
    doc.moveDown();

    doc.fontSize(10).font('Helvetica').text(`Bus Targa: ${trip.plate_number} (${trip.bus_name})`);
    doc.text(`Base Fare: ${trip.base_price} ETB`);
    doc.text(`Generated At: ${new Date().toLocaleString()}`); doc.moveDown();  doc.fontSize(12).font('Helvetica-Bold').text('Passenger Manifest List:'); doc.moveDown(0.5);  manifestRes.rows.forEach((row, idx) => { doc.fontSize(10).font('Helvetica').text( `${idx + 1}. Seat ${row.seat_label} ert{} Name:${row.passenger_name} | Phone: ${row.passenger_phone} ert{} Status:${row.status}`
      );
    });

    doc.end();
    return doc;
  }
}
