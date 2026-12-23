import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResponseMessages } from '../common/enums/response-message.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product } from './entities/product.entity.js';
import { ProductsService } from './products.service.js';

describe('ProductsService', () => {
  let service: ProductsService;
  let productsRepository: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    findAndCount: ReturnType<typeof vi.fn>;
    findOneBy: ReturnType<typeof vi.fn>;
    merge: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    productsRepository = {
      create: vi.fn(),
      save: vi.fn(),
      findAndCount: vi.fn(),
      findOneBy: vi.fn(),
      merge: vi.fn(),
      delete: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: productsRepository,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  describe('create', () => {
    it('creates the product with price converted to a string', async () => {
      const dto: CreateProductDto = {
        name: 'Wireless Mouse',
        description: 'Ergonomic mouse',
        price: 29.99,
        imageUrl: 'https://example.com/mouse.jpg',
      };
      const entity = { ...dto, price: '29.99' } as Product;
      productsRepository.create.mockReturnValue(entity);
      productsRepository.save.mockResolvedValue(entity);

      await expect(service.create(dto)).resolves.toEqual({
        message: ResponseMessages.PRODUCT_CREATED,
        data: entity,
      });
      expect(productsRepository.create).toHaveBeenCalledWith({
        ...dto,
        price: '29.99',
      });
      expect(productsRepository.save).toHaveBeenCalledWith(entity);
    });
  });

  describe('findAll', () => {
    it('returns products and pagination metadata using the requested page and limit', async () => {
      const products = [{ id: 'product-1' }, { id: 'product-2' }] as Product[];
      productsRepository.findAndCount.mockResolvedValue([products, 12]);

      await expect(service.findAll(2, 5)).resolves.toEqual({
        data: products,
        total: 12,
        page: 2,
        limit: 5,
        totalPages: 3,
      });
      expect(productsRepository.findAndCount).toHaveBeenCalledWith({
        skip: 5,
        take: 5,
        order: { createdAt: 'DESC' },
      });
    });

    it('returns zero total pages when there are no products', async () => {
      productsRepository.findAndCount.mockResolvedValue([[], 0]);

      await expect(service.findAll(1, 10)).resolves.toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      });
    });
  });

  describe('findOne', () => {
    it('returns the product found by id', async () => {
      const product = { id: 'product-1', name: 'Mouse' } as Product;
      productsRepository.findOneBy.mockResolvedValue(product);

      await expect(service.findOne('product-1')).resolves.toBe(product);
      expect(productsRepository.findOneBy).toHaveBeenCalledWith({
        id: 'product-1',
      });
    });

    it('throws NotFoundException when the product does not exist', async () => {
      productsRepository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne('missing-id')).rejects.toThrow(
        new NotFoundException(ResponseMessages.PRODUCT_NOT_FOUND),
      );
    });
  });

  describe('update', () => {
    it('merges the partial data, converts price, and saves the product', async () => {
      const id = 'product-1';
      const product = { id, name: 'Mouse', price: '29.99' } as Product;
      const dto: UpdateProductDto = { name: 'Mouse Pro', price: 34.99 };
      const updatedProduct = {
        id,
        name: 'Mouse Pro',
        price: '34.99',
      } as Product;
      productsRepository.findOneBy.mockResolvedValue(product);
      productsRepository.merge.mockReturnValue(updatedProduct);
      productsRepository.save.mockResolvedValue(updatedProduct);

      await expect(service.update(id, dto)).resolves.toEqual({
        message: ResponseMessages.PRODUCT_UPDATED,
        data: updatedProduct,
      });
      expect(productsRepository.merge).toHaveBeenCalledWith(product, {
        ...dto,
        price: '34.99',
      });
      expect(productsRepository.save).toHaveBeenCalledWith(product);
    });

    it('does not save when the product does not exist', async () => {
      productsRepository.findOneBy.mockResolvedValue(null);

      await expect(
        service.update('missing-id', { name: 'Mouse Pro' }),
      ).rejects.toThrow(NotFoundException);
      expect(productsRepository.merge).not.toHaveBeenCalled();
      expect(productsRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('deletes an existing product and returns the success message', async () => {
      const product = { id: 'product-1' } as Product;
      productsRepository.findOneBy.mockResolvedValue(product);
      productsRepository.delete.mockResolvedValue({ affected: 1 });

      await expect(service.remove('product-1')).resolves.toEqual({
        message: ResponseMessages.PRODUCT_DELETED,
      });
      expect(productsRepository.delete).toHaveBeenCalledWith('product-1');
    });

    it('does not delete when the product does not exist', async () => {
      productsRepository.findOneBy.mockResolvedValue(null);

      await expect(service.remove('missing-id')).rejects.toThrow(
        NotFoundException,
      );
      expect(productsRepository.delete).not.toHaveBeenCalled();
    });

    it('returns a conflict when a product has foreign-key references', async () => {
      productsRepository.findOneBy.mockResolvedValue({ id: 'product-1' });
      productsRepository.delete.mockRejectedValue({ code: '23503' });
      await expect(service.remove('product-1')).rejects.toThrow(
        new ConflictException(ResponseMessages.PRODUCT_HAS_REFERENCES),
      );
    });
  });
});
