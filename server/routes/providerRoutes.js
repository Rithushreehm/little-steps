
const express = require('express');
const router = express.Router();

const {
    registerProvider,
    getMyProviderProfile,
    updateProviderProfile,
    updateInfrastructure,
    addCenterPhoto,
    addProviderDocument,
    searchDaycares,
    updateCenterServices
} = require('../controllers/providerController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Public daycare search
router.get('/search', searchDaycares);

// Register provider
router.post('/register', protect, authorize('provider'), registerProvider);

// Get provider profile
router.get('/profile', protect, authorize('provider'), getMyProviderProfile);

// Update provider profile
router.put('/profile', protect, authorize('provider'), updateProviderProfile);

router.put('/infrastructure', protect, authorize('provider'), updateInfrastructure);

router.put('/services', protect, authorize('provider'), updateCenterServices);

// Add center photo
router.post('/photos', protect, authorize('provider'), addCenterPhoto);

router.post('/documents', protect, authorize('provider'), addProviderDocument);

module.exports = router;
