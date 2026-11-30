import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bill } from '../entities/bill.entity';
import { Patient } from '../entities/patient.entity';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';

@Module({
  imports: [TypeOrmModule.forFeature([Bill, Patient])],
  controllers: [BillingController],
  providers: [BillingService],
})
export class BillingModule {}
