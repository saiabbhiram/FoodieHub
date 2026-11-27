const { body } = require('express-validator');

const addToCartValidator = [
  body('foodItemId')
    .notEmpty().withMessage('Food item ID is required')
    .isInt({ min: 1 }).withMessage('Invalid food item ID'),
  body('quantity')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('Quantity must be between 1 and 50')
];

const updateCartItemValidator = [
  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt({ min: 0, max: 50 }).withMessage('Quantity must be between 0 and 50')
];

const createOrderValidator = [
  body('addressId')
    .optional({ values: 'null' })
    .isInt({ min: 1 }).withMessage('Invalid address ID'),
  body('deliveryAddress')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 5, max: 500 }).withMessage('Delivery address must be between 5 and 500 characters'),
  body('paymentMethod')
    .optional()
    .isIn(['Cash on Delivery']).withMessage('Only Cash on Delivery is currently supported'),
  body('notes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 }).withMessage('Notes must be under 500 characters')
];

const updateOrderStatusValidator = [
  body('status')
    .notEmpty().withMessage('Order status is required')
    .isIn(['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'])
    .withMessage('Invalid order status')
];

module.exports = {
  addToCartValidator,
  updateCartItemValidator,
  createOrderValidator,
  updateOrderStatusValidator
};
