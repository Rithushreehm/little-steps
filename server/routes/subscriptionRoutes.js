
const express = require('express');
const router = express.Router();

const {
    createSubscription,
    getMySubscription,
    getSubscriptionHistory,
    cancelSubscription
} = require('../controllers/subscriptionController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All routes require parent login
router.use(protect, authorize('parent'));

router.post('/', createSubscription);

router.get('/my-subscription', getMySubscription);

router.get('/history', getSubscriptionHistory);

router.put('/:id/cancel', cancelSubscription);

module.exports = router;
