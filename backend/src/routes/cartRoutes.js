const express = require('express');
const cartController = require('../controllers/cartController');
const { authenticate } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { addToCartValidator, updateCartItemValidator } = require('../validators/cartOrderValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/items', addToCartValidator, validateRequest, cartController.addCartItem);
router.put('/items/:id', updateCartItemValidator, validateRequest, cartController.updateCartItem);
router.delete('/items/:id', cartController.removeCartItem);
router.delete('/', cartController.clearCart);

module.exports = router;
