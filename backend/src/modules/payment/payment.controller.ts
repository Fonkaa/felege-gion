import { Controller, Get, Post, Body } from '@nestjs/common';
import { PaymentService } from './payment.service';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get('settings')
  async getPaymentSettings() {
    return this.paymentService.getPaymentSettings();
  }

  @Post('settings')
  async savePaymentSetting(
    @Body()
    body: {
      provider: string;
      accountName?: string;
      account_name?: string;
      accountNumber?: string;
      account_number?: string;
      ussdCode?: string;
      ussd_code?: string;
      isActive?: boolean;
      is_active?: boolean;
    }
  ) {
    return this.paymentService.savePaymentSetting(body);
  }

  @Post('submit-proof')
  async submitProofAndBook(
    @Body()
    body: {
      tripId: string;
      seatNumber: string;
      passengerName?: string;
      passengerPhone?: string;
      provider?: string;
      referralLink?: string;
      receiptLink?: string;
      receiptImage?: string | null;
      amount?: number;
      currency?: string;
    }
  ) {
    return this.paymentService.submitProofAndBook(body);
  }

  @Post('initiate')
  async initiatePayment(
    @Body()
    body: {
      bookingId: string;
      seatNumber?: string;
      amount: number;
      currency?: string;
      phoneNumber?: string;
      method?: string;
      referralLink?: string;
      receiptLink?: string;
      receiptImage?: string | null;
      testOutcome?: 'SUCCESS' | 'FAILURE' | 'PENDING';
    }
  ) {
    return this.paymentService.initiatePayment(body);
  }
}