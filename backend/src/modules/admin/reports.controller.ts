import { Controller, Get, Param, Res } from '@nestjs/common';
import { Response } from 'express';
import { ReportsService } from './reports.service';

@Controller('admin')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('reports/financial')
  async getFinancialSummary() {
    return this.reportsService.getFinancialSummary();
  }

  @Get('manifests/:id/csv')
  async downloadManifestCsv(@Param('id') id: string, @Res() res: Response) {
    const { filename, csvContent } = await this.reportsService.generateManifestCsv(id);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);
  }

  @Get('manifests/:id/pdf')
  async downloadManifestPdf(@Param('id') id: string, @Res() res: Response) {
    const doc = await this.reportsService.generateManifestPdf(id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="manifest-${id.slice(0, 8)}.pdf"`);
    doc.pipe(res);
  }
}
