
const express = require('express');
const router = express.Router();

const {
    addAvailability,
    getMyAvailability,
    updateAvailability,
    deleteAvailability,
    getProviderAvailability
} = require('../controllers/availabilityController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Add availability
router.post('/', protect, authorize('provider'), addAvailability);

// View provider availability
router.get('/', protect, authorize('provider'), getMyAvailability);

// Update availability
router.put('/:id', protect, authorize('provider'), updateAvailability);

// Delete availability
router.delete('/:id', protect, authorize('provider'), deleteAvailability);

router.get('/provider/:providerId',protect,authorize('parent'), getProviderAvailability);

module.exports = router;
