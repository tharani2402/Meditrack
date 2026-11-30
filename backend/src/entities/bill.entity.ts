import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { Patient } from './patient.entity';
import { Payment } from './payment.entity';

export type BillStatus = 'Pending' | 'Paid' | 'Failed' | 'Cancelled';

@Entity('bills')
export class Bill {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Patient, patient => patient.bills, { nullable: false, onDelete: 'RESTRICT' })
  patient: Patient;

  @Column()
  description: string;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  amount: string;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: 0 })
  tax: string;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  totalAmount: string;

  @Column({ default: 'Pending' })
  paymentStatus: BillStatus;

  @OneToMany(() => Payment, payment => payment.bill)
  payments: Payment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
