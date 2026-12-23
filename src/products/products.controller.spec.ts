import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ResponseMessages } from '../common/enums/response-message.js';
import { ParseIntPipe, ParseUUIDPipe } from '@nestjs/common';

describe('ProductController', () => {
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

    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a product', async () => {
      const product: CreateProductDto = {
        name: 'product1',
        price: 20.4,
        description: 'description',
      };

      const expected = {
        id: '6b2aa36a-ef4c-83ea-bb4b-1644a3d89054',
        ...product,
      };

      mockProductsService.create.mockResolvedValue(expected);

      const result = await controller.create(product);

      expect(result).toEqual(expected);
      expect(mockProductsService.create).toHaveBeenCalledWith(product);
    });
  });

  describe('findAll', () => {
    it('should find all products', async () => {
      const page = 1;
      const limit = 10;

      const products = [
        {
          id: 'product1029',
          name: 'product1',
          price: 20.4,
          description: 'description',
        },
        {
          id: 'product104',
          name: 'product2',
          price: 20.4,
          description: 'description',
        },
      ];

      mockProductsService.findAll.mockResolvedValue(products);

      const result = await controller.findAll(page, limit);

      expect(result).toEqual(products);
      expect(mockProductsService.findAll).toHaveBeenCalledWith(page, limit);
    });
  });

  describe('findOne', () => {
    it('should find a product by id', async () => {
      const id = '6b2aa36a-ef4c-83ea-bb4b-1644a3d89054';

      const expected = {
        id,
        name: 'product1',
        price: 20.4,
        description: 'description',
      };

      mockProductsService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(id);

      expect(result).toEqual(expected);
      expect(mockProductsService.findOne).toHaveBeenCalledWith(id);
    });
  });

  describe('update', () => {
    it('should update a product', async () => {
      const id = '6b2aa36a-ef4c-83ea-bb4b-1644a3d89054';

      const updateProductDto: UpdateProductDto = {
        name: 'product updated',
        price: 30.5,
      };

      const expected = {
        id,
        name: 'product updated',
        price: 30.5,
        description: 'description',
      };

      mockProductsService.update.mockResolvedValue(expected);

      const result = await controller.update(id, updateProductDto);

      expect(result).toEqual(expected);
      expect(mockProductsService.update).toHaveBeenCalledWith(
        id,
        updateProductDto,
      );
    });
  });

  describe('remove', () => {
    it('should remove a product', async () => {
      const id = '6b2aa36a-ef4c-83ea-bb4b-1644a3d89054';

      const expected = {
        message: ResponseMessages.PRODUCT_DELETED,
      };

      mockProductsService.remove.mockResolvedValue(expected);

      const result = await controller.remove(id);

      expect(result).toEqual(expected);
      expect(mockProductsService.remove).toHaveBeenCalledWith(id);
    });
  });

  describe('HTTP parameter validation', () => {
    it('rejects non-UUID product ids before calling the service', async () => {
      const parseUUIDPipe = new ParseUUIDPipe();

      await expect(
        parseUUIDPipe.transform('product1029', { type: 'param', data: 'id' }),
      ).rejects.toThrow();

      expect(mockProductsService.findOne).not.toHaveBeenCalled();
      expect(mockProductsService.update).not.toHaveBeenCalled();
      expect(mockProductsService.remove).not.toHaveBeenCalled();
    });

    it('rejects non-integer pagination values before calling the service', async () => {
      const parseIntPipe = new ParseIntPipe();

      await expect(
        parseIntPipe.transform('1.5', { type: 'query', data: 'page' }),
      ).rejects.toThrow();
      await expect(
        parseIntPipe.transform('abc', { type: 'query', data: 'page' }),
      ).rejects.toThrow();
      expect(mockProductsService.findAll).not.toHaveBeenCalled();
    });
  });
});
