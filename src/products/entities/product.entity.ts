import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Relation,
} from 'typeorm';
import { StockLevel } from '../../stock-levels/entities/stock-level.entity.js';
import { StockMovement } from '../../stock-movement/entities/stock-movement.entity.js';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'varchar', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', nullable: true })
  imageUrl: string | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  price: string;

  @OneToMany(() => StockLevel, (stock) => stock.product)
  stockLevels: Relation<StockLevel>[];

  @OneToMany(() => StockMovement, (stock) => stock.product)
  stockMovements: Relation<StockMovement>[];

  @CreateDateColumn({
    type: 'timestamptz',
  })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamptz',
  })
  updatedAt: Date;
}
