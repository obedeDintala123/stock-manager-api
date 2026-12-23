import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity.js';
import { Repository } from 'typeorm';
import { ResponseMessages } from '../common/enums/response-message.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}

  async create(
    createProductDto: CreateProductDto,
  ): Promise<{ message: ResponseMessages; data: Product }> {
    const product = this.productsRepository.create({
      ...createProductDto,
      price: createProductDto.price.toString(),
    });

    const savedProduct = await this.productsRepository.save(product);

    return {
      message: ResponseMessages.PRODUCT_CREATED,
      data: savedProduct,
    };
  }

  async findAll(page: number, limit: number) {
    const [products, total] = await this.productsRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: {
        createdAt: 'DESC',
      },
    });

    return {
      data: products,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productsRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException(ResponseMessages.PRODUCT_NOT_FOUND);
    }

    return product;
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<{ message: ResponseMessages; data: Product }> {
    const product = await this.findOne(id);

    this.productsRepository.merge(product, {
      ...updateProductDto,
      price: updateProductDto.price?.toString(),
    });

    const updatedProduct = await this.productsRepository.save(product);
    return {
      message: ResponseMessages.PRODUCT_UPDATED,
      data: updatedProduct,
    };
  }

  async remove(id: string): Promise<{ message: ResponseMessages }> {
    await this.findOne(id);

    try {
      await this.productsRepository.delete(id);
    } catch (error) {
      if ((error as { code?: string }).code === '23503') {
        throw new ConflictException(ResponseMessages.PRODUCT_HAS_REFERENCES);
      }
      throw error;
    }

    return {
      message: ResponseMessages.PRODUCT_DELETED,
    };
  }
}
