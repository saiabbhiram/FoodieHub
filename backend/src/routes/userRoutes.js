const express = require('express');
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { updateProfileValidator, addressValidator } = require('../validators/userReviewValidator');

const router = express.Router();

router.use(authenticate);

router.put('/profile', updateProfileValidator, validateRequest, userController.updateProfile);
router.get('/addresses', userController.getAddresses);
router.post('/addresses', addressValidator, validateRequest, userController.addAddress);
router.put('/addresses/:id', addressValidator, validateRequest, userController.updateAddress);
router.delete('/addresses/:id', userController.deleteAddress);

module.exports = router;
