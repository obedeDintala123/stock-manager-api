import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ResponseMessages } from '../common/enums/response-message.js';
import { Warehouse } from './entities/warehouse.entity.js';
import { WarehousesService } from './warehouses.service.js';

describe('WarehousesService', () => {
  let service: WarehousesService;
  const repository = {
    create: vi.fn(), save: vi.fn(), findAndCount: vi.fn(), findOneBy: vi.fn(),
    merge: vi.fn(), delete: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [WarehousesService, { provide: getRepositoryToken(Warehouse), useValue: repository }],
    }).compile();
    service = module.get(WarehousesService);
  });

  it('creates a warehouse and returns the created message', async () => {
    const dto = { name: 'Central', code: 'WH-CENTRAL' };
    const warehouse = { id: 'wh-1', ...dto } as Warehouse;
    repository.create.mockReturnValue(warehouse);
    repository.save.mockResolvedValue(warehouse);
    await expect(service.create(dto as any)).resolves.toEqual({ message: ResponseMessages.WAREHOUSE_CREATED, data: warehouse });
    expect(repository.create).toHaveBeenCalledWith(dto);
    expect(repository.save).toHaveBeenCalledWith(warehouse);
  });

  it('lists warehouses with pagination metadata', async () => {
    const rows = [{ id: 'wh-1' }] as Warehouse[];
    repository.findAndCount.mockResolvedValue([rows, 11]);
    await expect(service.findAll(2, 5)).resolves.toEqual({ data: rows, total: 11, page: 2, limit: 5, totalPages: 3 });
    expect(repository.findAndCount).toHaveBeenCalledWith({ skip: 5, take: 5, order: { createdAt: 'DESC' } });
  });

  it('finds a warehouse by id', async () => {
    const warehouse = { id: 'wh-1' } as Warehouse;
    repository.findOneBy.mockResolvedValue(warehouse);
    await expect(service.findOne('wh-1')).resolves.toBe(warehouse);
    expect(repository.findOneBy).toHaveBeenCalledWith({ id: 'wh-1' });
  });

  it('throws when findOne cannot find a warehouse', async () => {
    repository.findOneBy.mockResolvedValue(null);
    await expect(service.findOne('missing')).rejects.toThrow(new NotFoundException(ResponseMessages.WAREHOUSE_NOT_FOUND));
  });

  it('updates an existing warehouse', async () => {
    const warehouse = { id: 'wh-1', name: 'Old' } as Warehouse;
    const dto = { name: 'New' };
    const updated = { ...warehouse, ...dto } as Warehouse;
    repository.findOneBy.mockResolvedValue(warehouse);
    repository.merge.mockReturnValue(updated);
    repository.save.mockResolvedValue(updated);
    await expect(service.update('wh-1', dto as any)).resolves.toEqual({ message: ResponseMessages.WAREHOUSE_UPDATED, data: updated });
    expect(repository.merge).toHaveBeenCalledWith(warehouse, dto);
    expect(repository.save).toHaveBeenCalledWith(warehouse);
  });

  it('does not save an update for a missing warehouse', async () => {
    repository.findOneBy.mockResolvedValue(null);
    await expect(service.update('missing', { name: 'New' } as any)).rejects.toThrow(NotFoundException);
    expect(repository.merge).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('deletes an existing warehouse', async () => {
    repository.findOneBy.mockResolvedValue({ id: 'wh-1' });
    repository.delete.mockResolvedValue({ affected: 1 });
    await expect(service.remove('wh-1')).resolves.toEqual({ message: ResponseMessages.WAREHOUSE_DELETED });
    expect(repository.delete).toHaveBeenCalledWith('wh-1');
  });

  it('does not delete a missing warehouse', async () => {
    repository.findOneBy.mockResolvedValue(null);
    await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('returns a conflict when a warehouse has foreign-key references', async () => {
    repository.findOneBy.mockResolvedValue({ id: 'wh-1' });
    repository.delete.mockRejectedValue({ code: '23503' });
    await expect(service.remove('wh-1')).rejects.toThrow(
      new ConflictException(ResponseMessages.WAREHOUSE_HAS_REFERENCES),
    );
  });
});
