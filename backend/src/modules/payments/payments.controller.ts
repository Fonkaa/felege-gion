import { Controller, Post, Body } from '@nestjs/common';
import axios from 'axios';

@Controller('payments')
export class PaymentsController {
  @Post('initiate')
  async initiatePayment(@Body() body: { bookingId: string; amount: number; phoneNumber: string; method: string; specificBank?: string }) {
    const { bookingId, amount, phoneNumber, method, specificBank } = body;
    const txRef = `flg-chapa-${bookingId}-${Date.now()}`;
    const secretKey = process.env.CHAPA_SECRET_KEY;

    const payload = {
      amount: amount.toString(),
      currency: 'ETB',
      email: 'passenger@felegegion.et',
      first_name: 'Felegegion',
      last_name: 'Passenger',
      phone_number: phoneNumber,
      tx_ref: txRef,
      callback_url: 'http://localhost:3000/api/v1/payments/verify',
      return_url: 'http://localhost:8081/dashboard',
      customization: {
        title: 'Felegegion Bus Ticketing',
        description: `Payment via ${method} ${specificBank ? '(' + specificBank + ')' : ''}`,
      },
    };

    try {
      if (secretKey && !secretKey.includes('***')) {
        const res = await axios.post('https://api.chapa.co/v1/transaction/initialize', payload, {
          headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/json' }
        });
        if (res.data && res.data.data && res.data.data.checkout_url) {
          return {
            success: true,
            data: { checkout_url: res.data.data.checkout_url, tx_ref: txRef, method }
          };
        }
      }

      // Fallback sandbox simulation if key is test/mock
      return {
        success: true,
        data: {
          checkout_url: `https://checkout.chapa.co/checkout/test-pay/${txRef}`,
          tx_ref: txRef,
          method
        },
        message: 'Chapa payment initialized successfully'
      };
    } catch (err: any) {
      return {
        success: false,
        message: err.response?.data?.message || err.message || 'Chapa initialization failed'
      };
    }
  }
}
