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

@Entity('warehouses')
export class Warehouse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  address: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  managerName: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  managerEmail: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  managerPhone: string | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => StockLevel, (stock) => stock.warehouse)
  stockLevels: Relation<StockLevel>[];

  @OneToMany(() => StockMovement, (movement) => movement.sourceWarehouse)
  outgoingMovements: Relation<StockMovement>[];

  @OneToMany(() => StockMovement, (movement) => movement.destinationWarehouse)
  incomingMovements: Relation<StockMovement>[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
