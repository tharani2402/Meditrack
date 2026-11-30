import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bill } from '../entities/bill.entity';
import { Patient } from '../entities/patient.entity';
import { CreateBillDto, UpdateBillDto } from './dto/bill.dto';

@Injectable()
export class BillingService {
  constructor(@InjectRepository(Bill) private bills: Repository<Bill>,
              @InjectRepository(Patient) private patients: Repository<Patient>) {}

  findAll() { return this.bills.find({ relations: ['patient'], order: { createdAt: 'DESC' } }); }

  async findOne(id: number) {
    const bill = await this.bills.findOne({ where: { id }, relations: ['patient', 'payments'] });
    if (!bill) throw new NotFoundException('Bill not found');
    return bill;
  }

  async create(dto: CreateBillDto) {
    const patient = await this.patients.findOneBy({ id: dto.patientId });
    if (!patient) throw new NotFoundException('Patient not found');
    if (!Number.isFinite(dto.amount) || dto.amount <= 0 || (dto.tax ?? 0) < 0) throw new BadRequestException('Invalid bill amount');
    const amount = Number(dto.amount);
    const tax = Number(dto.tax || 0);
    const bill = this.bills.create({ patient, description: dto.description, amount: amount.toFixed(2), tax: tax.toFixed(2), totalAmount: (amount + tax).toFixed(2), paymentStatus: 'Pending' });
    return this.bills.save(bill);
  }

  async update(id: number, dto: UpdateBillDto) {
    const bill = await this.findOne(id);
    if (bill.paymentStatus === 'Paid') throw new BadRequestException('Paid bills cannot be edited');
    if (dto.description !== undefined) bill.description = dto.description;
    if (dto.amount !== undefined) bill.amount = Number(dto.amount).toFixed(2);
    if (dto.tax !== undefined) bill.tax = Number(dto.tax).toFixed(2);
    if (dto.amount !== undefined || dto.tax !== undefined) bill.totalAmount = (Number(bill.amount) + Number(bill.tax)).toFixed(2);
    if (dto.paymentStatus && ['Pending', 'Cancelled'].includes(dto.paymentStatus)) bill.paymentStatus = dto.paymentStatus as any;
    return this.bills.save(bill);
  }

  async remove(id: number) {
    const bill = await this.findOne(id);
    if (bill.paymentStatus === 'Paid') throw new BadRequestException('Paid bills cannot be deleted');
    await this.bills.remove(bill);
    return { message: 'Bill deleted successfully' };
  }

  async summary() {
    const patients = await this.patients.count();
    const bills = await this.bills.find();
    const paid = bills.filter(b => b.paymentStatus === 'Paid').reduce((s, b) => s + Number(b.totalAmount), 0);
    const pending = bills.filter(b => b.paymentStatus === 'Pending').reduce((s, b) => s + Number(b.totalAmount), 0);
    const recentPatients = await this.patients.find({ order: { createdAt: 'DESC' }, take: 5 });
    return { totalPatients: patients, totalBills: bills.length, totalPaid: paid, totalPending: pending, recentPatients };
  }
}
