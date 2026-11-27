const { calculateOrderTotals, roundCurrency, slugify } = require('../src/utils/pricing');

describe('Pricing & Utility Functions', () => {
  test('roundCurrency rounds to 2 decimal places accurately', () => {
    expect(roundCurrency(10.005)).toBe(10.01);
    expect(roundCurrency(12.344)).toBe(12.34);
  });

  test('calculateOrderTotals returns zero totals for empty items', () => {
    const totals = calculateOrderTotals([]);
    expect(totals.subtotal).toBe(0);
    expect(totals.taxAmount).toBe(0);
    expect(totals.deliveryFee).toBe(0);
    expect(totals.totalAmount).toBe(0);
  });

  test('calculateOrderTotals applies tax and delivery fee below threshold', () => {
    const totals = calculateOrderTotals([
      { unitPrice: 10.0, quantity: 2 } // subtotal = 20.00
    ]);
    expect(totals.subtotal).toBe(20);
    expect(totals.taxAmount).toBe(1.6); // 8% of 20
    expect(totals.deliveryFee).toBe(3.99);
    expect(totals.totalAmount).toBe(25.59);
  });

  test('calculateOrderTotals waives delivery fee at or above threshold ($35)', () => {
    const totals = calculateOrderTotals([
      { unitPrice: 18.0, quantity: 2 } // subtotal = 36.00
    ]);
    expect(totals.subtotal).toBe(36);
    expect(totals.taxAmount).toBe(2.88);
    expect(totals.deliveryFee).toBe(0);
    expect(totals.totalAmount).toBe(38.88);
  });

  test('slugify formats names cleanly', () => {
    expect(slugify('Margherita Pizza & Basil!')).toBe('margherita-pizza-basil');
  });
});
