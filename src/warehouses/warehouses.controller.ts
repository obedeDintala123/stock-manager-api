import { Controller, Get, Post, Body, Patch, Param, Delete, Query, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiNotFoundResponse, ApiBadRequestResponse, ApiQuery, ApiParam, ApiBody, ApiConflictResponse } from '@nestjs/swagger';
import { WarehousesService } from './warehouses.service.js';
import { CreateWarehouseDto } from './dto/create-warehouse.dto.js';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto.js';
import { ResponseMessages } from '../common/enums/response-message.js';

@ApiTags('Warehouses')
@Controller('warehouses')
export class WarehousesController {
  constructor(private readonly warehousesService: WarehousesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a warehouse' })
  @ApiBody({
    type: CreateWarehouseDto,
    examples: {
      warehouse: {
        summary: 'Warehouse request example',
        value: {
          name: 'Central Warehouse',
          code: 'WH-CENTRAL',
          description: 'Main distribution warehouse',
          country: 'Angola',
          city: 'Luanda',
          address: 'Rua da Missão, 100',
          managerName: 'Ana Silva',
          managerEmail: 'ana.silva@example.com',
          managerPhone: '+244 923 000 000',
          isActive: true,
        },
      },
    },
  })
  @ApiCreatedResponse({ description: ResponseMessages.WAREHOUSE_CREATED })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  create(@Body() createWarehouseDto: CreateWarehouseDto) { return this.warehousesService.create(createWarehouseDto); }

  @Get()
  @ApiOperation({ summary: 'List warehouses with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({ description: 'Paginated list of warehouses' })
  @ApiBadRequestResponse({ description: 'Page and limit must be integers' })
  findAll(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number, @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number) { return this.warehousesService.findAll(page, limit); }

  @Get(':id')
  @ApiOperation({ summary: 'Get a warehouse by ID' })
  @ApiParam({ name: 'id', description: 'Warehouse ID' })
  @ApiOkResponse({ description: 'Warehouse details' })
  @ApiNotFoundResponse({ description: ResponseMessages.WAREHOUSE_NOT_FOUND })
  findOne(@Param('id') id: string) { return this.warehousesService.findOne(id); }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a warehouse' })
  @ApiParam({ name: 'id', description: 'Warehouse ID' })
  @ApiBody({
    type: UpdateWarehouseDto,
    examples: {
      warehouse: {
        summary: 'Warehouse update example',
        value: {
          name: 'Central Warehouse - Luanda',
          description: 'Updated main distribution warehouse',
          city: 'Luanda',
          managerName: 'Ana Silva',
          managerEmail: 'ana.silva@example.com',
          isActive: true,
        },
      },
    },
  })
  @ApiOkResponse({ description: ResponseMessages.WAREHOUSE_UPDATED })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiNotFoundResponse({ description: ResponseMessages.WAREHOUSE_NOT_FOUND })
  update(@Param('id') id: string, @Body() updateWarehouseDto: UpdateWarehouseDto) { return this.warehousesService.update(id, updateWarehouseDto); }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a warehouse' })
  @ApiParam({ name: 'id', description: 'Warehouse ID' })
  @ApiOkResponse({ description: ResponseMessages.WAREHOUSE_DELETED })
  @ApiNotFoundResponse({ description: ResponseMessages.WAREHOUSE_NOT_FOUND })
  @ApiConflictResponse({ description: ResponseMessages.WAREHOUSE_HAS_REFERENCES })
  remove(@Param('id') id: string) { return this.warehousesService.remove(id); }
}
