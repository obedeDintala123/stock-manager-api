import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  ValidateIf,
} from 'class-validator';
import { StockMovementType } from '../entities/stock-movement.entity.js';


export class CreateStockMovementDto {
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @IsEnum(StockMovementType)
  type: StockMovementType;

  @ValidateIf((o) => o.type === StockMovementType.OUT || o.type === StockMovementType.TRANSFER)
  @IsUUID()
  sourceWarehouseId?: string;

  @ValidateIf((o) => o.type === StockMovementType.IN || o.type === StockMovementType.TRANSFER)
  @IsUUID()
  destinationWarehouseId?: string;

  @IsInt()
  @IsPositive()
  quantity: number;

  @IsOptional()
  @IsString()
  description?: string;
}