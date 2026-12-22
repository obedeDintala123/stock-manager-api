import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto.js';
import { ResponseMessages } from '../common/enums/response-message.js';
import {
  StockMovement,
  StockMovementType,
} from './entities/stock-movement.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from '../products/entities/product.entity.js';
import { Warehouse } from '../warehouses/entities/warehouse.entity.js';
import { DataSource } from 'typeorm';
import { StockLevel } from '../stock-levels/entities/stock-level.entity.js';

@Injectable()
export class StockMovementService {
  constructor(
    @InjectRepository(StockMovement)
    private stockMovementRepository: Repository<StockMovement>,
    private readonly dataSource: DataSource,
  ) {}
  async createEntry(createStockMovementDto: CreateStockMovementDto) {
    if (createStockMovementDto.type !== StockMovementType.IN)
      throw new BadRequestException(ResponseMessages.INVALID_MOVEMENT_TYPE);

    return this.dataSource.transaction(async (manager) => {
      const productExisting = await manager.findOneBy(Product, {
        id: createStockMovementDto.productId,
      });
      const warehouseExisting = await manager.findOneBy(Warehouse, {
        id: createStockMovementDto.destinationWarehouseId,
      });

      if (!productExisting)
        throw new NotFoundException(ResponseMessages.PRODUCT_NOT_FOUND);

      if (!warehouseExisting)
        throw new NotFoundException(ResponseMessages.WAREHOUSE_NOT_FOUND);

      if (warehouseExisting && !warehouseExisting.isActive)
        throw new ServiceUnavailableException(
          ResponseMessages.WAREHOUSE_UNAVAILABLE,
        );

      await manager.query(
        `
      INSERT INTO stock_levels (
        id,
        "productId",
        "warehouseId",
        quantity
      )
      VALUES (gen_random_uuid(), $1, $2, $3)

      ON CONFLICT ("productId", "warehouseId")
      DO UPDATE SET
        quantity = stock_levels.quantity + EXCLUDED.quantity
      `,
        [
          createStockMovementDto.productId,
          createStockMovementDto.destinationWarehouseId,
          createStockMovementDto.quantity,
        ],
      );

      const movement = manager.create(StockMovement, {
        product: { id: createStockMovementDto.productId },
        destinationWarehouse: {
          id: createStockMovementDto.destinationWarehouseId,
        },
        quantity: createStockMovementDto.quantity,
        type: StockMovementType.IN,
      });

      return manager.save(StockMovement, movement);
    });
  }

  async createExit(createStockMovementDto: CreateStockMovementDto) {
    if (createStockMovementDto.type !== StockMovementType.OUT) {
      throw new BadRequestException(ResponseMessages.INVALID_MOVEMENT_TYPE);
    }

    if (createStockMovementDto.quantity <= 0) {
      throw new BadRequestException(
        ResponseMessages.QUANTITY_MUST_BE_GREATER_THAN_ZERO,
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const productExisting = await manager.findOneBy(Product, {
        id: createStockMovementDto.productId,
      });

      const warehouseExisting = await manager.findOneBy(Warehouse, {
        id: createStockMovementDto.sourceWarehouseId,
      });

      if (!productExisting) {
        throw new NotFoundException(ResponseMessages.PRODUCT_NOT_FOUND);
      }

      if (!warehouseExisting) {
        throw new NotFoundException(ResponseMessages.WAREHOUSE_NOT_FOUND);
      }

      if (!warehouseExisting.isActive) {
        throw new ServiceUnavailableException(
          ResponseMessages.WAREHOUSE_UNAVAILABLE,
        );
      }

      const result = await manager
        .createQueryBuilder()
        .update(StockLevel)
        .set({
          quantity: () => '"quantity" - :quantity',
        })
        .where('"productId" = :productId', {
          productId: createStockMovementDto.productId,
        })
        .andWhere('"warehouseId" = :warehouseId', {
          warehouseId: createStockMovementDto.sourceWarehouseId,
        })
        .andWhere('"quantity" >= :quantity', {
          quantity: createStockMovementDto.quantity,
        })
        .execute();

      if (result.affected !== 1) {
        throw new ConflictException(
          ResponseMessages.INSUFFICIENT_STOCK_AVAILABLE,
        );
      }

      const movement = manager.create(StockMovement, {
        product: { id: createStockMovementDto.productId },
        sourceWarehouse: {
          id: createStockMovementDto.sourceWarehouseId,
        },
        quantity: createStockMovementDto.quantity,
        type: StockMovementType.OUT,
      });

      return manager.save(StockMovement, movement);
    });
  }

  async createTransfer(createStockMovementDto: CreateStockMovementDto) {
    if (createStockMovementDto.type !== StockMovementType.TRANSFER) {
      throw new BadRequestException(ResponseMessages.INVALID_MOVEMENT_TYPE);
    }

    if (createStockMovementDto.quantity <= 0) {
      throw new BadRequestException(
        ResponseMessages.QUANTITY_MUST_BE_GREATER_THAN_ZERO,
      );
    }

    if (
      createStockMovementDto.sourceWarehouseId ===
      createStockMovementDto.destinationWarehouseId
    ) {
      throw new BadRequestException(
        ResponseMessages.INVALID_WAREHOUSE_TRANSFER,
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const productExisting = await manager.findOneBy(Product, {
        id: createStockMovementDto.productId,
      });

      const sourceWarehouseExisting = await manager.findOneBy(Warehouse, {
        id: createStockMovementDto.sourceWarehouseId,
      });

      const destinationWarehouseExisting = await manager.findOneBy(Warehouse, {
        id: createStockMovementDto.destinationWarehouseId,
      });

      if (!productExisting) {
        throw new NotFoundException(ResponseMessages.PRODUCT_NOT_FOUND);
      }

      if (!sourceWarehouseExisting || !destinationWarehouseExisting) {
        throw new NotFoundException(ResponseMessages.WAREHOUSE_NOT_FOUND);
      }

      if (
        !sourceWarehouseExisting.isActive ||
        !destinationWarehouseExisting.isActive
      ) {
        throw new ServiceUnavailableException(
          ResponseMessages.WAREHOUSE_UNAVAILABLE,
        );
      }

      // 1. Retirar stock do armazém de origem
      const exitResult = await manager
        .createQueryBuilder()
        .update(StockLevel)
        .set({
          quantity: () => '"quantity" - :quantity',
        })
        .where('"productId" = :productId', {
          productId: createStockMovementDto.productId,
        })
        .andWhere('"warehouseId" = :warehouseId', {
          warehouseId: createStockMovementDto.sourceWarehouseId,
        })
        .andWhere('"quantity" >= :quantity', {
          quantity: createStockMovementDto.quantity,
        })
        .execute();

      if (exitResult.affected !== 1) {
        throw new ConflictException(
          ResponseMessages.INSUFFICIENT_STOCK_AVAILABLE,
        );
      }

      // 2. Adicionar stock ao armazém de destino
      await manager.query(
        `
      INSERT INTO stock_levels (
        id,
        "productId",
        "warehouseId",
        quantity
      )
      VALUES (gen_random_uuid(), $1, $2, $3)

      ON CONFLICT ("productId", "warehouseId")
      DO UPDATE SET
        quantity = stock_levels.quantity + EXCLUDED.quantity
      `,
        [
          createStockMovementDto.productId,
          createStockMovementDto.destinationWarehouseId,
          createStockMovementDto.quantity,
        ],
      );

      const movement = manager.create(StockMovement, {
        product: { id: createStockMovementDto.productId },
        sourceWarehouse: {
          id: createStockMovementDto.sourceWarehouseId,
        },
        destinationWarehouse: {
          id: createStockMovementDto.destinationWarehouseId,
        },
        quantity: createStockMovementDto.quantity,
        type: StockMovementType.TRANSFER,
      });

      return manager.save(StockMovement, movement);
    });
  }

  async findAll(page: number, limit: number) {
    const [stockMovements, total] =
      await this.stockMovementRepository.findAndCount({
        skip: (page - 1) * limit,
        take: limit,
        order: {
          createdAt: 'DESC',
        },
        relations: {
          product: true,
          destinationWarehouse: true,
          sourceWarehouse: true,
        },
      });

    return {
      data: stockMovements,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<StockMovement> {
    const stockMovement = await this.stockMovementRepository.findOneBy({ id });

    if (!stockMovement)
      throw new NotFoundException(ResponseMessages.STOCK_MOVEMENT_NOT_FOUND);

    return stockMovement;
  }

  async findByProduct(id: string): Promise<StockMovement[]> {
    const stockProductMovements = await this.stockMovementRepository.find({
      where: {
        product: { id },
      },
    });

    if (stockProductMovements.length == 0)
      throw new NotFoundException(ResponseMessages.STOCK_MOVEMENTS_NOT_FOUND);

    return stockProductMovements;
  }

  async findByWarehouse(id: string): Promise<StockMovement[]> {
    const stockWarehouseMovements = await this.stockMovementRepository.find({
      where: [{ sourceWarehouse: { id } }, { destinationWarehouse: { id } }],
      relations: {
        product: true,
        sourceWarehouse: true,
        destinationWarehouse: true,
      },
    });

    if (stockWarehouseMovements.length == 0)
      throw new NotFoundException(ResponseMessages.STOCK_MOVEMENTS_NOT_FOUND);

    return stockWarehouseMovements;
  }
}
