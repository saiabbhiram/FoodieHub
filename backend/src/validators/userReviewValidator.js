const { body } = require('express-validator');

const updateProfileValidator = [
  body('fullName')
    .trim()
    .notEmpty().withMessage('Full name is required')
    .isLength({ min: 2, max: 120 }).withMessage('Full name must be between 2 and 120 characters'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 30 }).withMessage('Phone number is too long')
];

const addressValidator = [
  body('label')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 60 }).withMessage('Label must be under 60 characters'),
  body('streetAddress')
    .trim()
    .notEmpty().withMessage('Street address is required'),
  body('city')
    .trim()
    .notEmpty().withMessage('City is required'),
  body('state')
    .trim()
    .notEmpty().withMessage('State is required'),
  body('postalCode')
    .trim()
    .notEmpty().withMessage('Postal code is required'),
  body('country')
    .optional({ values: 'falsy' })
    .trim()
];

const reviewValidator = [
  body('restaurantId')
    .notEmpty().withMessage('Restaurant ID is required')
    .isInt({ min: 1 }).withMessage('Invalid restaurant ID'),
  body('foodItemId')
    .optional({ values: 'null' })
    .isInt({ min: 1 }).withMessage('Invalid food item ID'),
  body('orderId')
    .optional({ values: 'null' })
    .isInt({ min: 1 }).withMessage('Invalid order ID'),
  body('rating')
    .notEmpty().withMessage('Rating is required')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 1000 }).withMessage('Comment must be under 1000 characters')
];

module.exports = {
  updateProfileValidator,
  addressValidator,
  reviewValidator
};
