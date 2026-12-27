const express = require('express');
const router = express.Router();

const {
    addCaregiver,
    getMyCaregivers,
    searchCaregivers,
    updateCaregiver,
    deleteCaregiver,
    addCaregiverDocument,
    deleteCaregiverDocument,
    verifyCaregiverDocument
} = require('../controllers/caregiverController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Add caregiver
router.post('/', protect, authorize('provider'), addCaregiver);

// View my caregivers
router.get('/', protect, authorize('provider'), getMyCaregivers);

// Search caregivers
router.get('/search', protect, authorize('provider'), searchCaregivers);

// Update caregiver
router.put('/:id', protect, authorize('provider'), updateCaregiver);

// Delete caregiver
router.delete('/:id', protect, authorize('provider'), deleteCaregiver);

// Submit caregiver document
router.post(  '/:id/documents', protect, authorize('provider'),addCaregiverDocument);

// Delete caregiver document
router.delete('/:id/documents/:documentId',protect,authorize('provider'),deleteCaregiverDocument);

// Admin verifies caregiver documents
router.put('/:id/documents/:documentId/verify', protect,authorize('admin'),verifyCaregiverDocument);

module.exports = router;