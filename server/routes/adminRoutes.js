
const express = require('express');
const router = express.Router();

const { approveProvider } = require('../controllers/adminController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Admin approves a daycare provider
router.put(
    '/providers/:providerId/approve',
    protect,
    authorize('admin'),
    approveProvider
);

module.exports = router;
