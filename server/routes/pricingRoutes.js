
const express = require('express');
const router = express.Router();

const {
    addPricingPlan,
    getMyPricingPlans,
    updatePricingPlan,
    deletePricingPlan,
    getProviderPricingPlans
} = require('../controllers/pricingController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Add pricing plan
router.post('/', protect, authorize('provider'), addPricingPlan);

// View pricing plans
router.get('/', protect, authorize('provider'), getMyPricingPlans);

// Update pricing plan
router.put('/:id', protect, authorize('provider'), updatePricingPlan);

// Delete pricing plan
router.delete('/:id', protect, authorize('provider'), deletePricingPlan);

router.get('/provider/:providerId', protect,authorize('parent'),getProviderPricingPlans);

module.exports = router;
