const { body } = require('express-validator');

const foodValidator = [
  body('restaurantId')
    .notEmpty().withMessage('Restaurant is required')
    .isInt({ min: 1 }).withMessage('Invalid restaurant ID'),
  body('categoryId')
    .notEmpty().withMessage('Category is required')
    .isInt({ min: 1 }).withMessage('Invalid category ID'),
  body('name')
    .trim()
    .notEmpty().withMessage('Food item name is required')
    .isLength({ max: 160 }).withMessage('Food name must be under 160 characters'),
  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  body('discountPrice')
    .optional({ values: 'null' })
    .isFloat({ min: 0.01 }).withMessage('Discount price must be greater than 0'),
  body('prepTimeMins')
    .optional()
    .isInt({ min: 1, max: 180 }).withMessage('Prep time must be between 1 and 180 minutes')
];

module.exports = {
  foodValidator
};
