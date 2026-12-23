import { Test, TestingModule } from '@nestjs/testing';
import { WarehousesController } from './warehouses.controller.js';
import { WarehousesService } from './warehouses.service.js';

describe('WarehousesController', () => {
  let controller: WarehousesController;
  const service = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WarehousesController],
      providers: [{ provide: WarehousesService, useValue: service }],
    }).compile();
    controller = module.get(WarehousesController);
  });

  it('should be defined', () => expect(controller).toBeDefined());

  it('delegates create to the service', async () => {
    const dto = { name: 'Central', code: 'WH-CENTRAL' };
    const result = { message: 'created', data: dto };
    service.create.mockResolvedValue(result);
    await expect(controller.create(dto as any)).resolves.toBe(result);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('delegates findAll with pagination', async () => {
    service.findAll.mockResolvedValue({ data: [], total: 0 });
    await controller.findAll(2, 5);
    expect(service.findAll).toHaveBeenCalledWith(2, 5);
  });

  it('delegates findOne by id', async () => {
    service.findOne.mockResolvedValue({ id: 'wh-1' });
    await controller.findOne('wh-1');
    expect(service.findOne).toHaveBeenCalledWith('wh-1');
  });

  it('delegates update with id and DTO', async () => {
    const dto = { name: 'Updated' };
    service.update.mockResolvedValue({ id: 'wh-1', ...dto });
    await controller.update('wh-1', dto as any);
    expect(service.update).toHaveBeenCalledWith('wh-1', dto);
  });

  it('delegates remove by id', async () => {
    service.remove.mockResolvedValue({ message: 'deleted' });
    await controller.remove('wh-1');
    expect(service.remove).toHaveBeenCalledWith('wh-1');
  });
});
