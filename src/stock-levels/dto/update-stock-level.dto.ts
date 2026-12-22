import { PartialType } from '@nestjs/mapped-types';
import { CreateStockLevelDto } from './create-stock-level.dto.js';

export class UpdateStockLevelDto extends PartialType(CreateStockLevelDto) {}
