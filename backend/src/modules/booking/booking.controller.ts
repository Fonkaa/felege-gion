import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { SeatLockService } from './seat-lock.service';
import { BookingService } from './booking.service';

@Controller('bookings')
export class BookingController {
  constructor(
    private readonly seatLockService: SeatLockService,
    private readonly bookingService: BookingService,
  ) {}

  @Post('hold')
  async holdSeats(@Body() body: { tripId: string; seats: string[]; userPhone: string }) {
    return this.seatLockService.holdSeats(body.tripId, body.seats, body.userPhone || 'guest');
  }

  @Post()
  async createBooking(
    @Body()
    body: {
      tripId: string;
      userPhone: string;
      passengers: { seatLabel: string; name: string; phone: string }[];
    }
  ) {
    return this.bookingService.createBooking(body);
  }

  @Get(':id/ticket')
  async getTicket(@Param('id') id: string) {
    return this.bookingService.getBookingTickets(id);
  }

  @Post(':id/cancel')
  async cancelBooking(@Param('id') id: string, @Body('reason') reason?: string) {
    return this.bookingService.cancelBooking(id, reason);
  }
}
