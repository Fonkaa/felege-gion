import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { PaymentController } from '../payment/payment.controller';
import { PaymentService } from '../payment/payment.service';

@Module({
  imports: [DatabaseModule],
  controllers: [PaymentController],
  providers: [PaymentService],
  exports: [PaymentService],
})
export class PaymentsModule {}