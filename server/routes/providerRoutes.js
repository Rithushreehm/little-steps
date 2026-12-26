
const express = require('express');
const router = express.Router();

const {
    registerProvider,
    getMyProviderProfile,
    updateProviderProfile,
    updateInfrastructure
} = require('../controllers/providerController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Register provider
router.post('/register', protect, authorize('provider'), registerProvider);

// Get provider profile
router.get('/profile', protect, authorize('provider'), getMyProviderProfile);

// Update provider profile
router.put('/profile', protect, authorize('provider'), updateProviderProfile);

router.put('/infrastructure', protect, authorize('provider'), updateInfrastructure);

module.exports = router;
