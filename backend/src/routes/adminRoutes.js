const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', adminController.getDashboardStats);
router.get('/customers', adminController.listCustomers);
router.patch('/customers/:id/toggle-status', adminController.toggleCustomerStatus);

module.exports = router;
