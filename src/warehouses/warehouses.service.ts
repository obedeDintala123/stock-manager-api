import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateWarehouseDto } from './dto/create-warehouse.dto.js';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Warehouse } from './entities/warehouse.entity.js';
import { Repository } from 'typeorm';
import { ResponseMessages } from '../common/enums/response-message.js';
import { generateWarehouseCode } from '../lib/utlis.js';

@Injectable()
export class WarehousesService {
  constructor(
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
  ) {}

  async create(
    createWarehouseDto: CreateWarehouseDto,
  ): Promise<{ message: ResponseMessages; data: Warehouse }> {
    const maxAttempts = 5;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const warehouse = this.warehouseRepository.create({
        ...createWarehouseDto,
        code: generateWarehouseCode(createWarehouseDto.name, new Date()),
      });

      try {
        const savedWarehouse = await this.warehouseRepository.save(warehouse);

        return {
          message: ResponseMessages.WAREHOUSE_CREATED,
          data: savedWarehouse,
        };
      } catch (error) {
        if ((error as { code?: string }).code !== '23505') {
          throw error;
        }

        if (attempt === maxAttempts - 1) {
          throw new ConflictException(ResponseMessages.WAREHOUSE_CODE_CONFLICT);
        }
      }
    }

    throw new ConflictException(ResponseMessages.WAREHOUSE_CODE_CONFLICT);
  }

  async findAll(page: number, limit: number) {
    const [warehouses, total] = await this.warehouseRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: {
        createdAt: 'DESC',
      },
    });

    return {
      data: warehouses,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Warehouse> {
    const warehouse = await this.warehouseRepository.findOneBy({ id });

    if (!warehouse) {
      throw new NotFoundException(ResponseMessages.WAREHOUSE_NOT_FOUND);
    }

    return warehouse;
  }

  async update(
    id: string,
    updateWarehouseDto: UpdateWarehouseDto,
  ): Promise<{ message: ResponseMessages; data: Warehouse }> {
    const warehouse = await this.findOne(id);

    this.warehouseRepository.merge(warehouse, updateWarehouseDto);

    const updatedWarehouse = await this.warehouseRepository.save(warehouse);
    return {
      message: ResponseMessages.WAREHOUSE_UPDATED,
      data: updatedWarehouse,
    };
  }

  async remove(id: string): Promise<{ message: ResponseMessages }> {
    await this.findOne(id);

    try {
      await this.warehouseRepository.delete(id);
    } catch (error) {
      if ((error as { code?: string }).code === '23503') {
        throw new ConflictException(ResponseMessages.WAREHOUSE_HAS_REFERENCES);
      }
      throw error;
    }

    return {
      message: ResponseMessages.WAREHOUSE_DELETED,
    };
  }
}
