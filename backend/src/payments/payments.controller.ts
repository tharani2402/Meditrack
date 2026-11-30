import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { IsInt, Min } from 'class-validator';

class CreateOrderDto {
  @IsInt() @Min(1) billId: number;
}

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private service: PaymentsService) {}
  @Post('order') createOrder(@Body() dto: CreateOrderDto) { return this.service.createOrder(dto.billId); }
  @Post('verify') verify(@Body() body: any) { return this.service.verify(body); }
  @Get('history') history(@Query('billId') billId?: string) { return this.service.history(billId ? Number(billId) : undefined); }
}
