import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
  ParseEnumPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiServiceUnavailableResponse,
  ApiQuery,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { StockMovementService } from './stock-movement.service.js';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto.js';
import { StockMovementType } from './entities/stock-movement.entity.js';
import { ResponseMessages } from '../common/enums/response-message.js';

@ApiTags('Stock movements')
@Controller('stock-movement')
export class StockMovementController {
  constructor(private readonly stockMovementService: StockMovementService) {}

  @Post('create/entry')
  @ApiOperation({ summary: 'Register a stock entry' })
  @ApiBody({
    type: CreateStockMovementDto,
    examples: {
      stockIn: {
        summary: 'Stock entry',
        value: {
          productId: '7b0e8400-e29b-41d4-a716-446655440000',
          type: StockMovementType.IN,
          destinationWarehouseId: '8b0e8400-e29b-41d4-a716-446655440000',
          quantity: 25,
          description: 'Initial stock receipt',
        },
      },
    },
  })
  @ApiCreatedResponse({ description: ResponseMessages.STOCK_MOVEMENT_CREATED })
  @ApiBadRequestResponse({
    description: ResponseMessages.INVALID_MOVEMENT_TYPE,
  })
  @ApiNotFoundResponse({
    description: `${ResponseMessages.PRODUCT_NOT_FOUND} or ${ResponseMessages.WAREHOUSE_NOT_FOUND}`,
  })
  @ApiServiceUnavailableResponse({
    description: ResponseMessages.WAREHOUSE_UNAVAILABLE,
  })
  createEntry(@Body() createStockMovementDto: CreateStockMovementDto) {
    return this.stockMovementService.createEntry(createStockMovementDto);
  }

  @Post('create/exit')
  @ApiOperation({ summary: 'Register a stock exit or transfer' })
  @ApiBody({
    type: CreateStockMovementDto,
    examples: {
      stockOut: {
        summary: 'Stock exit',
        value: {
          productId: '7b0e8400-e29b-41d4-a716-446655440000',
          type: StockMovementType.OUT,
          sourceWarehouseId: '8b0e8400-e29b-41d4-a716-446655440000',
          quantity: 3,
          description: 'Customer order dispatch',
        },
      },
    },
  })
  @ApiCreatedResponse({ description: ResponseMessages.STOCK_MOVEMENT_CREATED })
  @ApiBadRequestResponse({
    description: `${ResponseMessages.INVALID_MOVEMENT_TYPE} or ${ResponseMessages.QUANTITY_MUST_BE_GREATER_THAN_ZERO}`,
  })
  @ApiNotFoundResponse({
    description: `${ResponseMessages.PRODUCT_NOT_FOUND} or ${ResponseMessages.WAREHOUSE_NOT_FOUND}`,
  })
  @ApiServiceUnavailableResponse({
    description: ResponseMessages.WAREHOUSE_UNAVAILABLE,
  })
  @ApiConflictResponse({
    description: ResponseMessages.INSUFFICIENT_STOCK_AVAILABLE,
  })
  createExit(@Body() createStockMovementDto: CreateStockMovementDto) {
    return this.stockMovementService.createExit(createStockMovementDto);
  }

  @Post('create/transfer')
  @ApiOperation({ summary: 'Transfer stock between warehouses' })
  @ApiBody({
    type: CreateStockMovementDto,
    examples: {
      transfer: {
        summary: 'Stock transfer',
        value: {
          productId: '7b0e8400-e29b-41d4-a716-446655440000',
          type: StockMovementType.TRANSFER,
          sourceWarehouseId: '8b0e8400-e29b-41d4-a716-446655440000',
          destinationWarehouseId: '9b0e8400-e29b-41d4-a716-446655440000',
          quantity: 10,
          description: 'Transfer to secondary warehouse',
        },
      },
    },
  })
  @ApiCreatedResponse({ description: ResponseMessages.STOCK_TRANSFER_CREATED })
  @ApiBadRequestResponse({
    description: `${ResponseMessages.INVALID_MOVEMENT_TYPE}, ${ResponseMessages.QUANTITY_MUST_BE_GREATER_THAN_ZERO}, or ${ResponseMessages.INVALID_WAREHOUSE_TRANSFER}`,
  })
  @ApiNotFoundResponse({
    description: `${ResponseMessages.PRODUCT_NOT_FOUND} or ${ResponseMessages.WAREHOUSE_NOT_FOUND}`,
  })
  @ApiServiceUnavailableResponse({
    description: ResponseMessages.WAREHOUSE_UNAVAILABLE,
  })
  @ApiConflictResponse({
    description: ResponseMessages.INSUFFICIENT_STOCK_AVAILABLE,
  })
  createTransfer(@Body() createStockMovementDto: CreateStockMovementDto) {
    return this.stockMovementService.createTransfer(createStockMovementDto);
  }

  @Get()
  @ApiOperation({
    summary: 'List stock movements with pagination and optional type filter',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'type', required: false, enum: StockMovementType })
  @ApiOkResponse({ description: 'Paginated list of stock movements' })
  @ApiBadRequestResponse({
    description: 'Invalid pagination values or movement type',
  })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.stockMovementService.findAll(page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a stock movement by ID' })
  @ApiParam({ name: 'id', description: 'Stock movement ID' })
  @ApiOkResponse({ description: 'Stock movement details' })
  @ApiNotFoundResponse({
    description: ResponseMessages.STOCK_MOVEMENT_NOT_FOUND,
  })
  findOne(@Param('id') id: string) {
    return this.stockMovementService.findOne(id);
  }

  @Get('product/:id')
  @ApiOperation({ summary: 'List stock movements for a product' })
  @ApiParam({ name: 'id', description: 'Product ID' })
  @ApiOkResponse({ description: 'Stock movements for the product' })
  @ApiNotFoundResponse({
    description: ResponseMessages.STOCK_MOVEMENTS_NOT_FOUND,
  })
  findByProduct(@Param('id') id: string) {
    return this.stockMovementService.findByProduct(id);
  }

  @Get('warehouse/:id')
  @ApiOperation({ summary: 'List stock movements involving a warehouse' })
  @ApiParam({ name: 'id', description: 'Warehouse ID' })
  @ApiOkResponse({ description: 'Stock movements involving the warehouse' })
  @ApiNotFoundResponse({
    description: ResponseMessages.STOCK_MOVEMENTS_NOT_FOUND,
  })
  findByWarehouse(@Param('id') id: string) {
    return this.stockMovementService.findByWarehouse(id);
  }
}
