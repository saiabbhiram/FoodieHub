const express = require('express');
const foodController = require('../controllers/foodController');
const { authenticate, authorize } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { foodValidator } = require('../validators/foodValidator');
const { uploadFoodImage } = require('../middleware/upload');

const router = express.Router();

router.get('/', foodController.listFoods);
router.get('/:id', foodController.getFoodById);

router.post(
  '/upload-image',
  authenticate,
  authorize('admin'),
  uploadFoodImage.single('image'),
  foodController.uploadFoodImage
);
router.post(
  '/',
  authenticate,
  authorize('admin'),
  foodValidator,
  validateRequest,
  foodController.createFood
);
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  foodValidator,
  validateRequest,
  foodController.updateFood
);
router.delete('/:id', authenticate, authorize('admin'), foodController.deleteFood);

module.exports = router;
