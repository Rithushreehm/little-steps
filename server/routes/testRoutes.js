
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Any logged-in user
router.get('/profile', protect, (req, res) => {
    res.json({
        message: 'Authentication successful!',
        user: req.user
    });
});

// Only providers
router.get('/provider', protect, authorize('provider'), (req, res) => {
    res.json({
        message: 'Welcome to the provider area!'
    });
});

module.exports = router;
