import { IsInt, IsNumber, IsOptional, IsString, Min, MinLength, IsIn } from 'class-validator';
export class CreateBillDto {
  @IsInt() @Min(1) patientId: number;
  @IsString() @MinLength(2) description: string;
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) amount: number;
  @IsOptional() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) tax?: number;
}
export class UpdateBillDto {
  @IsOptional() @IsString() @MinLength(2) description?: string;
  @IsOptional() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) amount?: number;
  @IsOptional() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) tax?: number;
  @IsOptional() @IsIn(['Pending', 'Paid', 'Failed', 'Cancelled']) paymentStatus?: string;
}
