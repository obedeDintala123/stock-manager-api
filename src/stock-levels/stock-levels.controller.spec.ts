import { Test, TestingModule } from '@nestjs/testing';
import { StockLevelsController } from './stock-levels.controller.js';
import { StockLevelsService } from './stock-levels.service.js';

describe('StockLevelsController', () => {
  let controller: StockLevelsController;
  const service = { findAll: vi.fn(), findOne: vi.fn(), findByProduct: vi.fn(), findByWarehouse: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StockLevelsController],
      providers: [{ provide: StockLevelsService, useValue: service }],
    }).compile();
    controller = module.get(StockLevelsController);
  });

  it('should be defined', () => expect(controller).toBeDefined());
  it('delegates findAll with pagination', async () => {
    service.findAll.mockResolvedValue({ data: [], total: 0 });
    await controller.findAll(1, 10);
    expect(service.findAll).toHaveBeenCalledWith(1, 10);
  });
  it('delegates findOne by id', async () => {
    service.findOne.mockResolvedValue({ id: 'level-1' });
    await controller.findOne('level-1');
    expect(service.findOne).toHaveBeenCalledWith('level-1');
  });
  it('delegates findByProduct by product id', async () => {
    service.findByProduct.mockResolvedValue([{ id: 'level-1' }]);
    await controller.findByProduct('product-1');
    expect(service.findByProduct).toHaveBeenCalledWith('product-1');
  });
  it('delegates findByWarehouse by warehouse id', async () => {
    service.findByWarehouse.mockResolvedValue([{ id: 'level-1' }]);
    await controller.findByWarehouse('warehouse-1');
    expect(service.findByWarehouse).toHaveBeenCalledWith('warehouse-1');
  });
});
