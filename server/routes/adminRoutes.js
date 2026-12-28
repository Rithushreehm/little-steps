
const express = require('express');
const router = express.Router();

const {
    getAllProviders,
    approveProvider,
    rejectProvider,
    verifyProviderDocument,
    getAllUsers,
    approveParent,
    rejectParent
} = require('../controllers/adminController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All admin routes require admin login
router.use(protect, authorize('admin'));

// Provider management
router.get('/providers', getAllProviders);

router.put('/providers/:providerId/approve', approveProvider);

router.put('/providers/:providerId/reject', rejectProvider);

// Provider document verification
router.put(
    '/providers/:providerId/documents/:documentId/verify',
    verifyProviderDocument
);

// User management
router.get('/users', getAllUsers);

// Parent account management
router.put('/parents/:userId/approve', approveParent);
router.put('/parents/:userId/reject', rejectParent);

module.exports = router;
