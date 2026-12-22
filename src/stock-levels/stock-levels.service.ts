import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { StockLevel } from './entities/stock-level.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ResponseMessages } from '../common/enums/response-message.js';

@Injectable()
export class StockLevelsService {
  constructor(
    @InjectRepository(StockLevel)
    private stockLevelRepository: Repository<StockLevel>,
  ) {}

  async findAll(page: number, limit: number) {
    const [stockLevels, total] = await this.stockLevelRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: {
        createdAt: 'DESC',
      },
    });
    return {
      data: stockLevels,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<StockLevel> {
    const stockLevel = await this.stockLevelRepository.findOneBy({ id });

    if (!stockLevel)
      throw new NotFoundException(ResponseMessages.STOCK_LEVEL_NOT_FOUND);

    return stockLevel;
  }

  async findByProduct(id: string): Promise<StockLevel[]> {
    const productStockLevels = await this.stockLevelRepository.find({
      where: {
        product: { id },
      },
      relations: {
        product: true,
      },
    });

    if (productStockLevels.length === 0) {
      throw new NotFoundException(
        ResponseMessages.STOCK_LEVELS_FOR_PRODUCT_NOT_FOUND,
      );
    }

    return productStockLevels;
  }

  async findByWarehouse(id: string): Promise<StockLevel[]> {
    const warehouseStockLevels = await this.stockLevelRepository.find({
      where: {
        warehouse: { id },
      },
      relations: {
        warehouse: true,
      },
    });

    if (warehouseStockLevels.length === 0) {
      throw new NotFoundException(
        ResponseMessages.STOCK_LEVELS_FOR_WAREHOUSE_NOT_FOUND,
      );
    }

    return warehouseStockLevels;
  }
}
