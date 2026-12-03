import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-12-01T12:00:00.000Z');

  it('returns zero when a book is returned on time', () => {
    expect(calculateFine(dueDate, new Date('2026-12-01T12:00:00.000Z'), 10)).toBe(0);
  });

  it('calculates a fine for late returns, rounding a partial day up', () => {
    expect(calculateFine(dueDate, new Date('2026-12-03T11:00:00.000Z'), 10)).toBe(20);
  });
});

// Covers both zero-fine and overdue-return calculations for the library policy.
