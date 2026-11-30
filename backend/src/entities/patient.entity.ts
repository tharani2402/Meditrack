import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, Index } from 'typeorm';
import { User } from './user.entity';
import { Bill } from './bill.entity';

@Entity('patients')
@Index(['phone'], { unique: true })
export class Patient {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'int' })
  age: number;

  @Column({ length: 20 })
  gender: string;

  @Column({ length: 10 })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @ManyToOne(() => User, user => user.patients, { nullable: false })
  createdBy: User;

  @OneToMany(() => Bill, bill => bill.patient)
  bills: Bill[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
