export enum ResponseMessages {
  PRODUCT_CREATED = 'Product created successfully',
  PRODUCT_UPDATED = 'Product updated successfully',
  PRODUCT_DELETED = 'Product deleted successfully',
  PRODUCT_HAS_REFERENCES = 'Cannot delete product because stock levels or stock movements are associated with it',
  WAREHOUSE_CREATED = 'Warehouse created successfully',
  WAREHOUSE_UPDATED = 'Warehouse updated successfully',
  WAREHOUSE_DELETED = 'Warehouse deleted successfully',
  WAREHOUSE_HAS_REFERENCES = 'Cannot delete warehouse because stock levels or stock movements are associated with it',
  WAREHOUSE_CODE_CONFLICT = 'Could not generate a unique warehouse code',

  STOCK_MOVEMENT_CREATED = 'Stock movement created successfully',
  STOCK_MOVEMENT_UPDATED = 'Stock movement updated successfully',
  STOCK_MOVEMENT_DELETED = 'Stock movement deleted successfully',
  PRODUCT_NOT_FOUND = 'Product not found',
  WAREHOUSE_NOT_FOUND = 'Warehouse not found',
  STOCK_LEVEL_NOT_FOUND = 'StockLevel not found',
  STOCK_LEVELS_FOR_PRODUCT_NOT_FOUND = 'No stock found for this product',
  STOCK_LEVELS_FOR_WAREHOUSE_NOT_FOUND = 'No stock found for this warehouse',
  STOCK_MOVEMENTS_NOT_FOUND = 'No movements found',

  STOCK_ENTRY_CREATED = 'Stock entry created successfully',
  STOCK_EXIT_CREATED = 'Stock exit created successfully',
  STOCK_TRANSFER_CREATED = 'Stock transfer created successfully',

  STOCK_MOVEMENT_NOT_FOUND = 'Stock movement not found',
  INVALID_MOVEMENT_TYPE = 'Invalid Movement Type',
  QUANTITY_MUST_BE_GREATER_THAN_ZERO = 'Quantity must be greater than zero',
  WAREHOUSE_UNAVAILABLE = 'Warehouse unavailable',
  INSUFFICIENT_STOCK_AVAILABLE = 'Insufficient stock available',
  INVALID_WAREHOUSE_TRANSFER = 'Invalid Warehouse Transfer',

  LOW_STOCK_THRESHOLD = 'LOW_STOCK_THRESHOLD must be a valid number'
}
