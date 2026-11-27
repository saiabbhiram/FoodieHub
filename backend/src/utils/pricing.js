const env = require('../config/env');

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

/**
 * Computes authoritative order totals on the server from cart/order items.
 * Each item must have { unitPrice, quantity }.
 */
function calculateOrderTotals(items) {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantity), 0)
  );

  if (subtotal <= 0) {
    return {
      subtotal: 0,
      taxAmount: 0,
      deliveryFee: 0,
      totalAmount: 0,
      freeDeliveryThreshold: env.pricing.freeDeliveryThreshold
    };
  }

  const taxAmount = roundCurrency(subtotal * env.pricing.taxRate);
  const deliveryFee =
    subtotal >= env.pricing.freeDeliveryThreshold ? 0 : roundCurrency(env.pricing.deliveryFee);
  const totalAmount = roundCurrency(subtotal + taxAmount + deliveryFee);

  return {
    subtotal,
    taxAmount,
    deliveryFee,
    totalAmount,
    freeDeliveryThreshold: env.pricing.freeDeliveryThreshold
  };
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

module.exports = {
  roundCurrency,
  calculateOrderTotals,
  slugify
};
