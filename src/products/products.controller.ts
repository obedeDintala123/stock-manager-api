import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiQuery,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ResponseMessages } from '../common/enums/response-message.js';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a product' })
  @ApiBody({
    type: CreateProductDto,
    examples: {
      product: {
        summary: 'Product request example',
        value: {
          name: 'Wireless Mouse',
          description: 'Ergonomic wireless mouse',
          price: 29.99,
          imageUrl: 'https://example.com/wireless-mouse.jpg',
        },
      },
    },
  })
  @ApiCreatedResponse({ description: ResponseMessages.PRODUCT_CREATED })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Get()
  @ApiOperation({ summary: 'List products with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({ description: 'Paginated list of products' })
  @ApiBadRequestResponse({ description: 'Page and limit must be integers' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.productsService.findAll(page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a product by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ description: 'Product details' })
  @ApiBadRequestResponse({ description: 'ID must be a UUID' })
  @ApiNotFoundResponse({ description: ResponseMessages.PRODUCT_NOT_FOUND })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a product' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiBody({
    type: UpdateProductDto,
    examples: {
      product: {
        summary: 'Product update example',
        value: {
          name: 'Wireless Mouse Pro',
          description: 'Updated ergonomic wireless mouse',
          price: 34.99,
          imageUrl: 'https://example.com/wireless-mouse-pro.jpg',
        },
      },
    },
  })
  @ApiOkResponse({ description: ResponseMessages.PRODUCT_UPDATED })
  @ApiBadRequestResponse({ description: 'Invalid ID or request body' })
  @ApiNotFoundResponse({ description: ResponseMessages.PRODUCT_NOT_FOUND })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ description: ResponseMessages.PRODUCT_DELETED })
  @ApiBadRequestResponse({ description: 'ID must be a UUID' })
  @ApiNotFoundResponse({ description: ResponseMessages.PRODUCT_NOT_FOUND })
  @ApiConflictResponse({ description: ResponseMessages.PRODUCT_HAS_REFERENCES })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.remove(id);
  }
}
