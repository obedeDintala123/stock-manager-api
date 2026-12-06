import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto.js';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateProductDto extends PartialType(CreateProductDto) {
  @IsOptional()
  @IsString()
  name?: string | undefined;

  @IsOptional()
  @IsString()
  description?: string | undefined;

  @IsOptional()
  @IsString()
  imageUrl?: string | undefined;

  @IsOptional()
  @IsNumber()
  price?: number | undefined;
}
