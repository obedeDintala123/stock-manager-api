import { Module } from '@nestjs/common';
import { WarehousesModule } from './warehouses/warehouses.module.js';
import { ProductsModule } from './products/products.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { StockLevelsModule } from './stock-levels/stock-levels.module.js';
import { StockMovementModule } from './stock-movement/stock-movement.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      autoLoadEntities: true,
      synchronize: true,
    }),

    ProductsModule,
    WarehousesModule,
    StockLevelsModule,
    StockMovementModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
