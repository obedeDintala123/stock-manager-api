import { Test, TestingModule } from '@nestjs/testing';
import { StockLevelsController } from './stock-levels.controller.js';
import { StockLevelsService } from './stock-levels.service.js';

describe('StockLevelsController', () => {
  let controller: StockLevelsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StockLevelsController],
      providers: [StockLevelsService],
    }).compile();

    controller = module.get<StockLevelsController>(StockLevelsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
