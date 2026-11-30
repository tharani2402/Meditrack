import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { BillingService } from './billing.service';
import { CreateBillDto, UpdateBillDto } from './dto/bill.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller()
@UseGuards(JwtAuthGuard)
export class BillingController {
  constructor(private service: BillingService) {}
  @Get('bills') findAll() { return this.service.findAll(); }
  @Get('bills/:id') findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }
  @Post('bills') create(@Body() dto: CreateBillDto) { return this.service.create(dto); }
  @Put('bills/:id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBillDto) { return this.service.update(id, dto); }
  @Delete('bills/:id') remove(@Param('id', ParseIntPipe) id: number) { return this.service.remove(id); }
  @Get('dashboard/summary') summary() { return this.service.summary(); }
}
