import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Warehouse } from '../../warehouses/entities/warehouse.entity.js';

export enum StockMovementType {
  IN = 'IN',
  OUT = 'OUT',
  TRANSFER = 'TRANSFER',
}

@Entity('stock_movements')
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Product, (product) => product.stockMovements)
  @JoinColumn({ name: 'productId' })
  product: Relation <Product>;

  @ManyToOne(() => Warehouse, (warehouse) => warehouse.outgoingMovements, {
    nullable: true,
  })
  @JoinColumn({ name: 'sourceWarehouseId' })
  sourceWarehouse: Relation <Warehouse>;

  @ManyToOne(() => Warehouse, (warehouse) => warehouse.incomingMovements, {
    nullable: true,
  })
  @JoinColumn({ name: 'destinationWarehouseId' })
  destinationWarehouse: Relation <Warehouse>;

  @Column({
    type: 'enum',
    enum: StockMovementType,
  })
  type: StockMovementType;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'varchar', nullable: true })
  description: string;

  @CreateDateColumn({
    type: 'timestamptz',
  })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamptz',
  })
  updatedAt: Date;
}
