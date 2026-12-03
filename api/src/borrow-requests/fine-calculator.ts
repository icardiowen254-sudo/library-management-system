/**
 * Calculates a late-return fine. Partial overdue days are rounded up to a full day.
 * Returns zero when the item is returned on or before its due date.
 */
export function calculateFine(dueDate: Date, returnDate: Date, ratePerDay: number): number {
  if (!(dueDate instanceof Date) || Number.isNaN(dueDate.getTime())) {
    throw new TypeError('dueDate must be a valid Date');
  }
  if (!(returnDate instanceof Date) || Number.isNaN(returnDate.getTime())) {
    throw new TypeError('returnDate must be a valid Date');
  }
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('ratePerDay must be a non-negative number');
  }
  const overdueMilliseconds = returnDate.getTime() - dueDate.getTime();
  if (overdueMilliseconds <= 0) return 0;
  const overdueDays = Math.ceil(overdueMilliseconds / 86_400_000);
  return Math.round(overdueDays * ratePerDay * 100) / 100;
}
