const { body } = require('express-validator');

const restaurantValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Restaurant name is required')
    .isLength({ max: 160 }).withMessage('Restaurant name must be under 160 characters'),
  body('cuisineType')
    .trim()
    .notEmpty().withMessage('Cuisine type is required')
    .isLength({ max: 100 }).withMessage('Cuisine type must be under 100 characters'),
  body('address')
    .trim()
    .notEmpty().withMessage('Address is required'),
  body('city')
    .trim()
    .notEmpty().withMessage('City is required'),
  body('deliveryTimeMins')
    .optional()
    .isInt({ min: 5, max: 180 }).withMessage('Delivery time must be between 5 and 180 minutes'),
  body('minOrderAmount')
    .optional()
    .isFloat({ min: 0 }).withMessage('Minimum order amount cannot be negative'),
  body('isActive')
    .optional()
    .isBoolean().withMessage('isActive must be a boolean')
];

const categoryValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Category name is required')
    .isLength({ max: 100 }).withMessage('Category name must be under 100 characters'),
  body('description')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 255 }).withMessage('Description must be under 255 characters')
];

module.exports = {
  restaurantValidator,
  categoryValidator
};
