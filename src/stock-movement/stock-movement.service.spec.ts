import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ResponseMessages } from '../common/enums/response-message.js';
import { Product } from '../products/entities/product.entity.js';
import { Warehouse } from '../warehouses/entities/warehouse.entity.js';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto.js';
import {
  StockMovement,
  StockMovementType,
} from './entities/stock-movement.entity.js';
import { StockMovementService } from './stock-movement.service.js';

describe('StockMovementService', () => {
  let service: StockMovementService;
  const repository = {
    findAndCount: vi.fn(),
    findOneBy: vi.fn(),
    find: vi.fn(),
  };
  let transaction: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    vi.clearAllMocks();
    transaction = vi.fn((work: (manager: any) => unknown) => work(manager));
    const manager = {
      findOneBy: vi.fn(async (entity: any) =>
        entity === Product
          ? { id: 'product-1' }
          : { id: 'warehouse-1', isActive: true },
      ),
      query: vi.fn().mockResolvedValue(undefined),
      create: vi.fn((_entity: any, data: any) => data),
      save: vi.fn(async (_entity: any, data: any) => ({
        id: 'movement-1',
        ...data,
      })),
      createQueryBuilder: vi.fn(),
    };
    transaction.mockImplementation((work: (manager: any) => unknown) =>
      work(manager),
    );
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StockMovementService,
        { provide: getRepositoryToken(StockMovement), useValue: repository },
        { provide: DataSource, useValue: { transaction } },
      ],
    }).compile();
    service = module.get(StockMovementService);
  });

  it('records an entry and atomically adds its quantity', async () => {
    const dto = {
      productId: 'product-1',
      destinationWarehouseId: 'warehouse-1',
      quantity: 8,
      type: StockMovementType.IN,
    } as CreateStockMovementDto;
    const result = await service.createEntry(dto);
    expect(transaction).toHaveBeenCalledOnce();
    expect(result).toMatchObject({
      type: StockMovementType.IN,
      quantity: 8,
      product: { id: 'product-1' },
      destinationWarehouse: { id: 'warehouse-1' },
    });
  });

  it('rejects an entry with a non-IN movement type', async () => {
    await expect(
      service.createEntry({
        type: StockMovementType.OUT,
      } as CreateStockMovementDto),
    ).rejects.toThrow(BadRequestException);
    expect(transaction).not.toHaveBeenCalled();
  });

  it('rejects entry when the product or warehouse is missing or inactive', async () => {
    const dto = {
      productId: 'product-1',
      destinationWarehouseId: 'warehouse-1',
      quantity: 1,
      type: StockMovementType.IN,
    } as CreateStockMovementDto;
    // The transaction callback is replaced per case to model the repository result.
    transaction.mockImplementationOnce(
      async (work: (manager: any) => unknown) =>
        work({
          findOneBy: async (entity: any) =>
            entity === Product ? null : { isActive: true },
          query: vi.fn(),
          create: vi.fn(),
          save: vi.fn(),
          createQueryBuilder: vi.fn(),
        }),
    );
    await expect(service.createEntry(dto)).rejects.toThrow(NotFoundException);
  });

  it('records an exit after the conditional stock update succeeds', async () => {
    const execute = vi.fn().mockResolvedValue({ affected: 1 });
    const builder = {
      update: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      execute,
    };
    const txManager = {
      findOneBy: vi.fn(async (entity: any) =>
        entity === Product
          ? { id: 'product-1' }
          : { id: 'warehouse-1', isActive: true },
      ),
      createQueryBuilder: vi.fn(() => builder),
      create: vi.fn((_entity, data) => data),
      save: vi.fn(async (_entity, data) => data),
    };
    transaction.mockImplementationOnce((work: (manager: any) => unknown) =>
      work(txManager),
    );
    const dto = {
      productId: 'product-1',
      sourceWarehouseId: 'warehouse-1',
      quantity: 3,
      type: StockMovementType.OUT,
    } as CreateStockMovementDto;
    await expect(service.createExit(dto)).resolves.toMatchObject({
      type: StockMovementType.OUT,
      quantity: 3,
    });
    expect(builder.andWhere).toHaveBeenCalledWith('"quantity" >= :quantity', {
      quantity: 3,
    });
  });

  it('rejects an exit when the conditional update finds insufficient stock', async () => {
    const execute = vi.fn().mockResolvedValue({ affected: 0 });
    const builder = {
      update: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      execute,
    };
    const txManager = {
      findOneBy: vi.fn(async (entity: any) =>
        entity === Product
          ? { id: 'product-1' }
          : { id: 'warehouse-1', isActive: true },
      ),
      createQueryBuilder: vi.fn(() => builder),
      create: vi.fn(),
      save: vi.fn(),
    };
    transaction.mockImplementationOnce((work: (manager: any) => unknown) =>
      work(txManager),
    );
    const dto = {
      productId: 'product-1',
      sourceWarehouseId: 'warehouse-1',
      quantity: 3,
      type: StockMovementType.OUT,
    } as CreateStockMovementDto;
    await expect(service.createExit(dto)).rejects.toThrow(
      new ConflictException(ResponseMessages.INSUFFICIENT_STOCK_AVAILABLE),
    );
    expect(txManager.save).not.toHaveBeenCalled();
  });

  it('rejects exit with invalid type or non-positive quantity', async () => {
    await expect(
      service.createExit({
        type: StockMovementType.IN,
      } as CreateStockMovementDto),
    ).rejects.toThrow(BadRequestException);
    await expect(
      service.createExit({
        type: StockMovementType.OUT,
        quantity: 0,
      } as CreateStockMovementDto),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects transfer to the same warehouse', async () => {
    const dto = {
      type: StockMovementType.TRANSFER,
      sourceWarehouseId: 'same',
      destinationWarehouseId: 'same',
      quantity: 1,
    } as CreateStockMovementDto;
    await expect(service.createTransfer(dto)).rejects.toThrow(
      new BadRequestException(ResponseMessages.INVALID_WAREHOUSE_TRANSFER),
    );
    expect(transaction).not.toHaveBeenCalled();
  });

  it('records a transfer when source stock is sufficient', async () => {
    const execute = vi.fn().mockResolvedValue({ affected: 1 });
    const builder = {
      update: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      execute,
    };
    const txManager = {
      findOneBy: vi.fn(async () => ({ id: 'exists', isActive: true })),
      createQueryBuilder: vi.fn(() => builder),
      query: vi.fn(),
      create: vi.fn((_entity, data) => data),
      save: vi.fn(async (_entity, data) => data),
    };
    transaction.mockImplementationOnce((work: (manager: any) => unknown) =>
      work(txManager),
    );
    const dto = {
      productId: 'product-1',
      sourceWarehouseId: 'source',
      destinationWarehouseId: 'destination',
      quantity: 2,
      type: StockMovementType.TRANSFER,
    } as CreateStockMovementDto;
    await expect(service.createTransfer(dto)).resolves.toMatchObject({
      type: StockMovementType.TRANSFER,
      quantity: 2,
    });
    expect(txManager.query).toHaveBeenCalledOnce();
  });

  it('rejects transfer when source stock is insufficient', async () => {
    const execute = vi.fn().mockResolvedValue({ affected: 0 });
    const builder = {
      update: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      execute,
    };
    const txManager = {
      findOneBy: vi.fn(async () => ({ isActive: true })),
      createQueryBuilder: vi.fn(() => builder),
      query: vi.fn(),
      create: vi.fn(),
      save: vi.fn(),
    };
    transaction.mockImplementationOnce((work: (manager: any) => unknown) =>
      work(txManager),
    );
    await expect(
      service.createTransfer({
        productId: 'p',
        sourceWarehouseId: 'a',
        destinationWarehouseId: 'b',
        quantity: 2,
        type: StockMovementType.TRANSFER,
      } as CreateStockMovementDto),
    ).rejects.toThrow(ConflictException);
    expect(txManager.query).not.toHaveBeenCalled();
  });

  it('simulates two concurrent exits against the same stock without overselling', async () => {
    let quantity = 10;
    const manager = {
      findOneBy: vi.fn(async (entity: any) =>
        entity === Product
          ? { id: 'product-1' }
          : { id: 'warehouse-1', isActive: true },
      ),
      create: vi.fn((_entity: any, data: any) => data),
      save: vi.fn(async (_entity: any, data: any) => ({
        id: `movement-${quantity}`,
        ...data,
      })),
      createQueryBuilder: vi.fn(() => {
        let requested = 0;
        const builder = {
          update: vi.fn().mockReturnThis(),
          set: vi.fn().mockReturnThis(),
          where: vi.fn().mockReturnThis(),
          andWhere: vi.fn((_condition: string, params?: any) => {
            if (params?.quantity) requested = params.quantity;
            return builder;
          }),
          execute: vi.fn(async () => {
            // Atomic conditional update: read and subtract in one synchronous turn.
            if (quantity < requested) return { affected: 0 };
            quantity -= requested;
            return { affected: 1 };
          }),
        };
        return builder;
      }),
    };
    transaction.mockImplementation((work: (txManager: any) => unknown) =>
      work(manager),
    );
    const makeExit = () =>
      ({
        productId: 'product-1',
        sourceWarehouseId: 'warehouse-1',
        quantity: 7,
        type: StockMovementType.OUT,
      }) as CreateStockMovementDto;

    const outcomes = await Promise.allSettled([
      service.createExit(makeExit()),
      service.createExit(makeExit()),
    ]);

    expect(
      outcomes.filter((outcome) => outcome.status === 'fulfilled'),
    ).toHaveLength(1);
    expect(
      outcomes.filter((outcome) => outcome.status === 'rejected'),
    ).toHaveLength(1);
    expect(quantity).toBe(3);
    expect(manager.save).toHaveBeenCalledOnce();
  });

  it('lists movements with pagination and relations', async () => {
    const rows = [{ id: 'movement-1' }] as StockMovement[];
    repository.findAndCount.mockResolvedValue([rows, 4]);
    await expect(service.findAll(1, 2)).resolves.toEqual({
      data: rows,
      total: 4,
      page: 1,
      limit: 2,
      totalPages: 2,
    });
    expect(repository.findAndCount).toHaveBeenCalledWith({
      skip: 0,
      take: 2,
      order: { createdAt: 'DESC' },
      relations: {
        product: true,
        destinationWarehouse: true,
        sourceWarehouse: true,
      },
    });
  });

  it('finds movement by id or throws not found', async () => {
    const row = { id: 'movement-1' } as StockMovement;
    repository.findOneBy.mockResolvedValue(row);
    await expect(service.findOne('movement-1')).resolves.toBe(row);
    repository.findOneBy.mockResolvedValue(null);
    await expect(service.findOne('missing')).rejects.toThrow(
      new NotFoundException(ResponseMessages.STOCK_MOVEMENT_NOT_FOUND),
    );
  });

  it('finds movements by product or throws when none exist', async () => {
    repository.find.mockResolvedValue([{ id: 'movement-1' }]);
    await expect(service.findByProduct('product-1')).resolves.toHaveLength(1);
    expect(repository.find).toHaveBeenCalledWith({
      where: { product: { id: 'product-1' } },
    });
    repository.find.mockResolvedValue([]);
    await expect(service.findByProduct('product-1')).rejects.toThrow(
      new NotFoundException(ResponseMessages.STOCK_MOVEMENTS_NOT_FOUND),
    );
  });

  it('finds movements involving a warehouse or throws when none exist', async () => {
    repository.find.mockResolvedValue([{ id: 'movement-1' }]);
    await expect(service.findByWarehouse('warehouse-1')).resolves.toHaveLength(
      1,
    );
    expect(repository.find).toHaveBeenCalledWith({
      where: [
        { sourceWarehouse: { id: 'warehouse-1' } },
        { destinationWarehouse: { id: 'warehouse-1' } },
      ],
      relations: {
        product: true,
        sourceWarehouse: true,
        destinationWarehouse: true,
      },
    });
    repository.find.mockResolvedValue([]);
    await expect(service.findByWarehouse('warehouse-1')).rejects.toThrow(
      new NotFoundException(ResponseMessages.STOCK_MOVEMENTS_NOT_FOUND),
    );
  });
});
