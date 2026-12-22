import { Module } from '@nestjs/common';
import { StockLevelsService } from './stock-levels.service.js';
import { StockLevelsController } from './stock-levels.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StockLevel } from './entities/stock-level.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([StockLevel])],
  controllers: [StockLevelsController],
  providers: [StockLevelsService],
})
export class StockLevelsModule {}
