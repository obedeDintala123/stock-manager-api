
import { Test, TestingModule } from '@nestjs/testing';

import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';

import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

import {
  vi,
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
} from 'vitest';

describe('ProductsController', () => {
  let controller: ProductsController;

  const mockProductsService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ProductsService,
          useValue: mockProductsService,
        },
      ],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // CREATE
  describe('create', () => {
    it('should create a product successfully', async () => {
      const dto: CreateProductDto = {
        name: 'Product 1',
        description: 'Test product',
        price: 12,
        imageUrl: undefined,
        sku: undefined,
      };

      const response = {
        message: 'Product created successfully',
        data: { id: 'product-uuid', ...dto, price: '12' },
      };

      mockProductsService.create.mockResolvedValue(response);

      const result = await controller.create(dto);

      expect(mockProductsService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(response);
    });
  });

  // READ
  describe('findAll', () => {
    it('should return all products', async () => {
      const response = {
        data: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      };

      mockProductsService.findAll.mockResolvedValue(response);

      const result = await controller.findAll(1, 10);

      expect(mockProductsService.findAll).toHaveBeenCalledWith(1, 10);
      expect(result).toEqual(response);
    });
  });

  describe('findOne', () => {
    it('should return a product by ID', async () => {
      const response = {
        id: 'product-uuid',
        name: 'Product 1',
        price: '12',
      };

      mockProductsService.findOne.mockResolvedValue(response);

      const result = await controller.findOne('product-uuid');

      expect(mockProductsService.findOne).toHaveBeenCalledWith(
        'product-uuid',
      );
      expect(result).toEqual(response);
    });
  });

  // UPDATE
  describe('update', () => {
    it('should update a product successfully', async () => {
      const id = 'product-uuid';

      const dto: UpdateProductDto = {
        name: 'Updated Product',
        price: 20,
      };

      const response = {
        message: 'Product updated successfully',
        data: { id, ...dto, price: '20' },
      };

      mockProductsService.update.mockResolvedValue(response);

      const result = await controller.update(id, dto);

      expect(mockProductsService.update).toHaveBeenCalledWith(id, dto);
      expect(result).toEqual(response);
    });
  });

  // DELETE
  describe('remove', () => {
    it('should delete a product successfully', async () => {
      const id = 'product-uuid';

      const response = {
        message: 'Product deleted successfully',
      };

      mockProductsService.remove.mockResolvedValue(response);

      const result = await controller.remove(id);

      expect(mockProductsService.remove).toHaveBeenCalledWith(id);
      expect(result).toEqual(response);
    });
  });
});
