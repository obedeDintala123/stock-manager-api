import { generateWarehouseCode } from './utlis.js';

describe('generateWarehouseCode', () => {
  it('uses a one-based month and includes a four-character suffix', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    expect(generateWarehouseCode('Luanda Norte', new Date(2026, 11, 24))).toBe(
      'LU24122026-8000',
    );

    vi.restoreAllMocks();
  });
});
