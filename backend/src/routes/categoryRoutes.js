const express = require('express');
const categoryController = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { categoryValidator } = require('../validators/restaurantValidator');

const router = express.Router();

router.get('/', categoryController.listCategories);
router.post(
  '/',
  authenticate,
  authorize('admin'),
  categoryValidator,
  validateRequest,
  categoryController.createCategory
);
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  categoryValidator,
  validateRequest,
  categoryController.updateCategory
);
router.delete('/:id', authenticate, authorize('admin'), categoryController.deleteCategory);

module.exports = router;
