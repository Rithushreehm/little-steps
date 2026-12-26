
const express = require('express');
const router = express.Router();

const {
    addChild,
    getMyChildren,
    updateChild,
    deleteChild
} = require('../controllers/childController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Add child
router.post('/', protect, authorize('parent'), addChild);

// View all children
router.get('/', protect, authorize('parent'), getMyChildren);

// Update child
router.put('/:id', protect, authorize('parent'), updateChild);

// Delete child
router.delete('/:id', protect, authorize('parent'), deleteChild);

module.exports = router;
