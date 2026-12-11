import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { TrackingService } from './tracking.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../auth/roles.enum';

@Controller()
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Get('trips/:id/tracking')
  async getTracking(@Param('id') id: string) {
    return this.trackingService.getTripTracking(id);
  }

  @Post('driver/trips/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.DRIVER)
  async updateStopStatus(
    @Param('id') id: string,
    @Body() body: { stopOrder: number; state: 'UPCOMING' | 'ARRIVED' | 'DEPARTED' }
  ) {
    return this.trackingService.updateStopStatus(id, body.stopOrder, body.state);
  }

  @Post('driver/trips/:id/location')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.DRIVER)
  async updateLocation(
    @Param('id') id: string,
    @Body() body: { latitude: number; longitude: number; speedKmh?: number }
  ) {
    return this.trackingService.updateGpsLocation(id, body);
  }

  @Post('driver/tickets/scan')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.DRIVER)
  async scanTicket(@Body('qrCode') qrCode: string) {
    return this.trackingService.scanAndBoardTicket(qrCode);
  }
}
