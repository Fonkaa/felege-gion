import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { AdminModule } from './modules/admin/admin.module';
import { TripsModule } from './modules/trips/trips.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { TrackingModule } from './modules/tracking/tracking.module';

// Corrected relative paths to the admin module folder
import { CmsController } from './modules/admin/cms.controller';
import { CmsService } from './modules/admin/cms.service';
import { GlobalAlertsController } from './modules/admin/global-alerts.controller';
import { GlobalAlertsService } from './modules/admin/global-alerts.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    AuthModule,
    AdminModule,
    TripsModule,
    BookingsModule,
    PaymentsModule,
    TrackingModule,
  ],
  controllers: [CmsController, GlobalAlertsController],
  providers: [CmsService, GlobalAlertsService],
})
export class AppModule {}