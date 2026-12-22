import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsEmail,
  MaxLength,
  IsBoolean,
} from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { CreateWarehouseDto } from './create-warehouse.dto.js';

export class UpdateWarehouseDto extends PartialType(CreateWarehouseDto) {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  country?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  managerName?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  managerEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  managerPhone?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
