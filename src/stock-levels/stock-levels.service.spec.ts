import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ResponseMessages } from '../common/enums/response-message.js';
import { StockLevel } from './entities/stock-level.entity.js';
import { StockLevelsService } from './stock-levels.service.js';

describe('StockLevelsService', () => {
  let service: StockLevelsService;
  const repository = { findAndCount: vi.fn(), findOneBy: vi.fn(), find: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [StockLevelsService, { provide: getRepositoryToken(StockLevel), useValue: repository }],
    }).compile();
    service = module.get(StockLevelsService);
  });

  it('lists stock levels with pagination', async () => {
    const rows = [{ id: 'level-1' }] as StockLevel[];
    repository.findAndCount.mockResolvedValue([rows, 6]);
    await expect(service.findAll(2, 5)).resolves.toEqual({ data: rows, total: 6, page: 2, limit: 5, totalPages: 2 });
    expect(repository.findAndCount).toHaveBeenCalledWith({ skip: 5, take: 5, order: { createdAt: 'DESC' } });
  });

  it('finds a stock level by id', async () => {
    const row = { id: 'level-1' } as StockLevel;
    repository.findOneBy.mockResolvedValue(row);
    await expect(service.findOne('level-1')).resolves.toBe(row);
    expect(repository.findOneBy).toHaveBeenCalledWith({ id: 'level-1' });
  });

  it('throws when a stock level does not exist', async () => {
    repository.findOneBy.mockResolvedValue(null);
    await expect(service.findOne('missing')).rejects.toThrow(new NotFoundException(ResponseMessages.STOCK_LEVEL_NOT_FOUND));
  });

  it('finds stock levels by product including product relation', async () => {
    const rows = [{ id: 'level-1' }] as StockLevel[];
    repository.find.mockResolvedValue(rows);
    await expect(service.findByProduct('product-1')).resolves.toBe(rows);
    expect(repository.find).toHaveBeenCalledWith({ where: { product: { id: 'product-1' } }, relations: { product: true } });
  });

  it('throws when a product has no stock levels', async () => {
    repository.find.mockResolvedValue([]);
    await expect(service.findByProduct('product-1')).rejects.toThrow(new NotFoundException(ResponseMessages.STOCK_LEVELS_FOR_PRODUCT_NOT_FOUND));
  });

  it('finds stock levels by warehouse including warehouse relation', async () => {
    const rows = [{ id: 'level-1' }] as StockLevel[];
    repository.find.mockResolvedValue(rows);
    await expect(service.findByWarehouse('warehouse-1')).resolves.toBe(rows);
    expect(repository.find).toHaveBeenCalledWith({ where: { warehouse: { id: 'warehouse-1' } }, relations: { warehouse: true } });
  });

  it('throws when a warehouse has no stock levels', async () => {
    repository.find.mockResolvedValue([]);
    await expect(service.findByWarehouse('warehouse-1')).rejects.toThrow(new NotFoundException(ResponseMessages.STOCK_LEVELS_FOR_WAREHOUSE_NOT_FOUND));
  });
});
