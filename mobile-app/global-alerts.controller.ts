import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { GlobalAlertsService } from './global-alerts.service';

@Controller('api/v1/admin')
export class GlobalAlertsController {
  constructor(private readonly alertsService: GlobalAlertsService) {}

  @Post('global-alerts')
  async sendGlobalAlert(
    @Body() body: { tripId?: string; minutesBefore?: number; message: string }
  ) {
    if (!body?.message || !String(body.message).trim()) {
      return { success: false, message: 'Alert message is required.' };
    }
    return this.alertsService.createAlert({
      tripId: body.tripId,
      minutesBefore: body.minutesBefore ?? 10,
      message: body.message,
    });
  }

  @Get('global-alerts')
  async listGlobalAlerts(@Query('limit') limit?: string) {
    const parsed = limit ? Math.min(Number(limit) || 10, 50) : 10;
    return this.alertsService.getRecentAlerts(parsed);
  }
}