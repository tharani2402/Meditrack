import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/patient.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('patients')
@UseGuards(JwtAuthGuard)
export class PatientsController {
  constructor(private service: PatientsService) {}
  @Get() findAll(@Query('search') search: string, @Query('gender') gender: string) { return this.service.findAll(search, gender); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }
  @Post() create(@Body() dto: CreatePatientDto, @Req() req: any) { return this.service.create(dto, req.user.userId); }
  @Put(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: Partial<CreatePatientDto>) { return this.service.update(id, dto); }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.service.remove(id); }
}
