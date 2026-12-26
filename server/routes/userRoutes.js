
const express = require('express');
const router = express.Router();

const {
    getMyProfile,
    updateMyProfile,
    changePassword
} = require('../controllers/userController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// View parent profile
router.get('/profile', protect, authorize('parent'), getMyProfile);

// Update parent profile
router.put('/profile', protect, authorize('parent'), updateMyProfile);

// Change parent password
router.put('/change-password', protect, authorize('parent'), changePassword);

module.exports = router;
