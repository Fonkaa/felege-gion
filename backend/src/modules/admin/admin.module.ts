import { MobileBookingController } from './mobile-booking.controller';
import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { RootAdminController } from './root-admin.controller';

@Module({
  controllers: [MobileBookingController, AdminController, RootAdminController],
})
export class AdminModule {}
