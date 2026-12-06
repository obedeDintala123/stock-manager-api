import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';

import { ProductsService } from './products.service.js';
import { Product } from './entities/product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ResponseMessages } from '../common/enums/response-message.js';

describe('ProductsService', () => {
  let service: ProductsService;

  const mockProductsRepository = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOneBy: vi.fn(),
    findAndCount: vi.fn(),
    merge: vi.fn(),
    remove: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductsRepository,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // CREATE
  describe('create', () => {
    const dto: CreateProductDto = {
      name: 'Product 1',
      description: 'Test product',
      price: 12,
      imageUrl: undefined,
      sku: undefined,
    };

    const product = {
      id: 'product-uuid',
      ...dto,
      price: '12',
    } as Product;

    it('should create a product successfully', async () => {
      mockProductsRepository.create.mockReturnValue(product);
      mockProductsRepository.save.mockResolvedValue(product);

      const result = await service.create(dto);

      expect(mockProductsRepository.create).toHaveBeenCalledWith({
        ...dto,
        price: '12',
      });

      expect(mockProductsRepository.save).toHaveBeenCalledWith(product);

      expect(result).toEqual({
        message: 'Product created successfully',
        data: product,
      });
    });

    it('should throw an error when saving fails', async () => {
      mockProductsRepository.create.mockReturnValue(product);
      mockProductsRepository.save.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(service.create(dto)).rejects.toThrow('Database error');
    });
  });

  // UPDATE
  describe('update', () => {
    const id = 'product-uuid';

    const dto: UpdateProductDto = {
      name: 'Updated Product',
      price: 20,
    };

    const product = {
      id,
      name: 'Product 1',
      description: 'Test product',
      price: '12',
    } as Product;

    it('should update a product successfully', async () => {
      const updatedProduct = {
        ...product,
        ...dto,
        price: '20',
      };

      mockProductsRepository.findOneBy.mockResolvedValue(product);

      mockProductsRepository.merge.mockImplementation((entity, changes) =>
        Object.assign(entity, changes),
      );

      mockProductsRepository.save.mockResolvedValue(updatedProduct);

      const result = await service.update(id, dto);

      expect(mockProductsRepository.findOneBy).toHaveBeenCalledWith({ id });

      expect(mockProductsRepository.merge).toHaveBeenCalledWith(
        product,
        expect.objectContaining({
          name: 'Updated Product',
          price: '20',
        }),
      );

      expect(mockProductsRepository.save).toHaveBeenCalled();

      expect(result).toEqual({
        message: 'Product updated successfully',
        data: updatedProduct,
      });
    });

    it('should throw NotFoundException when product does not exist', async () => {
      mockProductsRepository.findOneBy.mockResolvedValue(null);

      await expect(service.update(id, dto)).rejects.toThrow(NotFoundException);
    });
  });

  // DELETE
  describe('remove', () => {
    const id = 'product-uuid';

    const product = {
      id,
      name: 'Product 1',
      price: '12',
    } as Product;

    it('should delete a product successfully', async () => {
      mockProductsRepository.findOneBy.mockResolvedValue(product);
      mockProductsRepository.delete.mockResolvedValue({ affected: 1 });

      const result = await service.remove(product.id);

      expect(mockProductsRepository.findOneBy).toHaveBeenCalledWith({
        id: product.id,
      });

      expect(mockProductsRepository.delete).toHaveBeenCalledWith(
        product.id,
      );

      expect(result).toEqual({
        message: ResponseMessages.PRODUCT_DELETED,
      });
    });

    it('should throw NotFoundException when product does not exist', async () => {
      mockProductsRepository.findOneBy.mockResolvedValue(null);

      await expect(service.remove(id)).rejects.toThrow(NotFoundException);

      expect(mockProductsRepository.remove).not.toHaveBeenCalled();
    });
  });
});
