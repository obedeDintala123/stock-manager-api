import { Controller, Get, Param, Query, DefaultValuePipe, ParseIntPipe, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse, ApiNotFoundResponse, ApiBadRequestResponse, ApiQuery, ApiParam } from '@nestjs/swagger';
import { StockLevelsService } from './stock-levels.service.js';
import { ResponseMessages } from '../common/enums/response-message.js';

@ApiTags('Stock levels')
@Controller('stock-levels')
export class StockLevelsController {
  constructor(private readonly stockLevelsService: StockLevelsService) {}

  @Get()
  @ApiOperation({ summary: 'List stock levels with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({ description: 'Paginated list of stock levels' })
  @ApiBadRequestResponse({ description: 'Page and limit must be integers' })
  findAll(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number, @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number) { return this.stockLevelsService.findAll(page, limit); }

  @Get(':id')
  @ApiOperation({ summary: 'Get a stock level by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ description: 'Stock level details' })
  @ApiBadRequestResponse({ description: 'ID must be a UUID' })
  @ApiNotFoundResponse({ description: ResponseMessages.STOCK_LEVEL_NOT_FOUND })
  findOne(@Param('id', ParseUUIDPipe) id: string) { return this.stockLevelsService.findOne(id); }

  @Get('product/:productId')
  @ApiOperation({ summary: 'List stock levels for a product' })
  @ApiParam({ name: 'productId', format: 'uuid' })
  @ApiOkResponse({ description: 'Stock levels for the product' })
  @ApiBadRequestResponse({ description: 'Product ID must be a UUID' })
  @ApiNotFoundResponse({ description: ResponseMessages.STOCK_LEVELS_FOR_PRODUCT_NOT_FOUND })
  findByProduct(@Param('productId', ParseUUIDPipe) id: string) { return this.stockLevelsService.findByProduct(id); }

  @Get('warehouse/:warehouseId')
  @ApiOperation({ summary: 'List stock levels for a warehouse' })
  @ApiParam({ name: 'warehouseId', format: 'uuid' })
  @ApiOkResponse({ description: 'Stock levels for the warehouse' })
  @ApiBadRequestResponse({ description: 'Warehouse ID must be a UUID' })
  @ApiNotFoundResponse({ description: ResponseMessages.STOCK_LEVELS_FOR_WAREHOUSE_NOT_FOUND })
  findByWarehouse(@Param('warehouseId', ParseUUIDPipe) id: string) { return this.stockLevelsService.findByWarehouse(id); }
}
