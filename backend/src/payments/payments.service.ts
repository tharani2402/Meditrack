import { Injectable, BadRequestException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Razorpay from 'razorpay';
import * as crypto from 'crypto';
import { Bill } from '../entities/bill.entity';
import { Payment } from '../entities/payment.entity';

@Injectable()
export class PaymentsService {
  private razorpay: Razorpay;
  constructor(
    @InjectRepository(Bill) private bills: Repository<Bill>,
    @InjectRepository(Payment) private payments: Repository<Payment>,
    private config: ConfigService,
    private dataSource: DataSource,
  ) {
    const key_id = this.config.get<string>('RAZORPAY_KEY_ID');
    const key_secret = this.config.get<string>('RAZORPAY_KEY_SECRET');
    if (key_id && key_secret) this.razorpay = new Razorpay({ key_id, key_secret });
  }

  async createOrder(billId: number) {
    if (!this.razorpay) throw new ServiceUnavailableException('Razorpay test keys are not configured');
    const bill = await this.bills.findOneBy({ id: billId });
    if (!bill) throw new NotFoundException('Bill not found');
    if (bill.paymentStatus !== 'Pending') throw new BadRequestException('Only pending bills can be paid');
    const amountPaise = Math.round(Number(bill.totalAmount) * 100);
    if (amountPaise <= 0) throw new BadRequestException('Invalid bill amount');
    const order = await this.razorpay.orders.create({
      amount: amountPaise, currency: 'INR', receipt: `bill_${bill.id}`,
      notes: { billId: String(bill.id) },
    });
    const payment = this.payments.create({
      bill, razorpayOrderId: order.id, amount: bill.totalAmount, paymentStatus: 'Created',
    });
    await this.payments.save(payment);
    return { orderId: order.id, amount: order.amount, currency: order.currency, keyId: this.config.get<string>('RAZORPAY_KEY_ID') };
  }

  async verify(body: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) throw new BadRequestException('Payment details are incomplete');
    const secret = this.config.get<string>('RAZORPAY_KEY_SECRET');
    const expected = crypto.createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    const a = Buffer.from(expected);
    const b = Buffer.from(razorpay_signature);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      await this.payments.update({ razorpayOrderId: razorpay_order_id }, { paymentStatus: 'Failed' });
      throw new BadRequestException('Invalid payment signature');
    }

    return this.dataSource.transaction(async manager => {
      const paymentRepo = manager.getRepository(Payment);
      const billRepo = manager.getRepository(Bill);
      const payment = await paymentRepo.findOne({ where: { razorpayOrderId: razorpay_order_id }, relations: ['bill'] });
      if (!payment) throw new NotFoundException('Payment order not found');
      if (payment.paymentStatus === 'Paid') return { message: 'Payment already verified', status: 'Paid' };
      payment.razorpayPaymentId = razorpay_payment_id;
      payment.razorpaySignature = razorpay_signature;
      payment.paymentStatus = 'Paid';
      payment.bill.paymentStatus = 'Paid';
      await paymentRepo.save(payment);
      await billRepo.save(payment.bill);
      return { message: 'Payment verified successfully', status: 'Paid' };
    });
  }

  async history(billId?: number) {
    return this.payments.find({
      where: billId ? { bill: { id: billId } } : {},
      relations: ['bill', 'bill.patient'],
      order: { createdAt: 'DESC' },
    });
  }
}
