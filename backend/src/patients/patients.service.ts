import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, Not } from 'typeorm';
import { Patient } from '../entities/patient.entity';
import { User } from '../entities/user.entity';
import { CreatePatientDto } from './dto/patient.dto';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient) private patients: Repository<Patient>,
    @InjectRepository(User) private users: Repository<User>,
  ) {}

  async findAll(search = '', gender = '') {
    const qb = this.patients.createQueryBuilder('p').leftJoin('p.createdBy', 'u');
    if (search) qb.andWhere('LOWER(p.name) LIKE LOWER(:search)', { search: `%${search}%` });
    if (gender) qb.andWhere('p.gender = :gender', { gender });
    return qb.orderBy('p.createdAt', 'DESC').getMany();
  }

  async findOne(id: number) {
    const patient = await this.patients.findOne({ where: { id }, relations: ['bills'] });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  async create(dto: CreatePatientDto, userId: number) {
    if (await this.patients.findOneBy({ phone: dto.phone })) throw new ConflictException('Phone number already exists');
    const user = await this.users.findOneBy({ id: userId });
    const patient = this.patients.create({ ...dto, createdBy: user });
    try { return await this.patients.save(patient); }
    catch (e) { if (e.code === '23505') throw new ConflictException('Phone number already exists'); throw e; }
  }

  async update(id: number, dto: Partial<CreatePatientDto>) {
    const patient = await this.findOne(id);
    if (dto.phone && dto.phone !== patient.phone) {
      const duplicate = await this.patients.findOneBy({ phone: dto.phone });
      if (duplicate) throw new ConflictException('Phone number already exists');
    }
    Object.assign(patient, dto);
    return this.patients.save(patient);
  }

  async remove(id: number) {
    const patient = await this.findOne(id);
    await this.patients.remove(patient);
    return { message: 'Patient deleted successfully' };
  }
}
