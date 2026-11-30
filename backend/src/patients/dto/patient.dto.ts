import { IsEmail, IsIn, IsInt, IsOptional, IsString, Matches, Max, Min, MinLength } from 'class-validator';
export class CreatePatientDto {
  @IsString() @MinLength(2) name: string;
  @IsInt() @Min(1) @Max(120) age: number;
  @IsIn(['Male', 'Female', 'Other']) gender: string;
  @Matches(/^\d{10}$/) phone: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() address?: string;
}
