import { Test, TestingModule } from '@nestjs/testing';
import { StockMovementController } from './stock-movement.controller.js';
import { StockMovementService } from './stock-movement.service.js';

describe('StockMovementController', () => {
  let controller: StockMovementController;
  const service = {
    createEntry: vi.fn(),
    createExit: vi.fn(),
    createTransfer: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    findByProduct: vi.fn(),
    findByWarehouse: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StockMovementController],
      providers: [{ provide: StockMovementService, useValue: service }],
    }).compile();
    controller = module.get(StockMovementController);
  });

  it('should be defined', () => expect(controller).toBeDefined());
  it.each([
    ['createEntry', 'createEntry', { type: 'IN' }],
    ['createExit', 'createExit', { type: 'OUT' }],
    ['createTransfer', 'createTransfer', { type: 'TRANSFER' }],
  ])('delegates %s to the service', async (method, serviceMethod, dto) => {
    const result = { id: 'movement-1' };
    service[serviceMethod as keyof typeof service].mockResolvedValue(result);
    await expect(controller[method as 'createEntry'](dto as any)).resolves.toBe(
      result,
    );
    expect(service[serviceMethod as keyof typeof service]).toHaveBeenCalledWith(
      dto,
    );
  });
  it('delegates findAll with pagination', async () => {
    service.findAll.mockResolvedValue({ data: [], total: 0 });
    await controller.findAll(1, 10);
    expect(service.findAll).toHaveBeenCalledWith(1, 10);
  });
  it('delegates findOne by id', async () => {
    service.findOne.mockResolvedValue({ id: 'movement-1' });
    await controller.findOne('movement-1');
    expect(service.findOne).toHaveBeenCalledWith('movement-1');
  });
  it('delegates findByProduct by id', async () => {
    service.findByProduct.mockResolvedValue([{ id: 'movement-1' }]);
    await controller.findByProduct('product-1');
    expect(service.findByProduct).toHaveBeenCalledWith('product-1');
  });
  it('delegates findByWarehouse by id', async () => {
    service.findByWarehouse.mockResolvedValue([{ id: 'movement-1' }]);
    await controller.findByWarehouse('warehouse-1');
    expect(service.findByWarehouse).toHaveBeenCalledWith('warehouse-1');
  });
});
