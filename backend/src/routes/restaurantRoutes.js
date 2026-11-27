const express = require('express');
const restaurantController = require('../controllers/restaurantController');
const { authenticate, authorize } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { restaurantValidator } = require('../validators/restaurantValidator');

const router = express.Router();

router.get('/', restaurantController.listRestaurants);
router.get('/:id', restaurantController.getRestaurantById);

router.post(
  '/',
  authenticate,
  authorize('admin'),
  restaurantValidator,
  validateRequest,
  restaurantController.createRestaurant
);
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  restaurantValidator,
  validateRequest,
  restaurantController.updateRestaurant
);
router.delete('/:id', authenticate, authorize('admin'), restaurantController.deleteRestaurant);

module.exports = router;
