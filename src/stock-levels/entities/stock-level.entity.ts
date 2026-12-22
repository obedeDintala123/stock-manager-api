import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Warehouse } from '../../warehouses/entities/warehouse.entity.js';

@Entity('stock_levels')
@Unique(['product', 'warehouse'])
export class StockLevel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Product, (product) => product.stockLevels)
  @JoinColumn({ name: 'productId' })
  product: Relation<Product>;

  @ManyToOne(() => Warehouse, (warehouse) => warehouse.stockLevels)
  @JoinColumn({ name: 'warehouseId' })
  warehouse: Relation<Warehouse>;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @CreateDateColumn({
    type: 'timestamptz',
  })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamptz',
  })
  updatedAt: Date;
}
