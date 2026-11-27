const express = require('express');
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { createOrderValidator, updateOrderStatusValidator } = require('../validators/cartOrderValidator');

const router = express.Router();

router.use(authenticate);

router.post('/', createOrderValidator, validateRequest, orderController.createOrder);
router.get('/', orderController.listOrders);
router.get('/:id', orderController.getOrderById);
router.patch('/:id/status', updateOrderStatusValidator, validateRequest, orderController.updateOrderStatus);

module.exports = router;
