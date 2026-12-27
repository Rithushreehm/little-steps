
const express = require('express');
const router = express.Router();

const {
    createBooking,
    getProviderBookings,
    updateBookingStatus,
    getMyBookings,
    cancelBooking
} = require('../controllers/bookingController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Parent creates booking
router.post('/', protect, authorize('parent'), createBooking);

// Parent views booking history
router.get('/my-bookings', protect, authorize('parent'), getMyBookings);

// Provider views bookings
router.get('/provider', protect, authorize('provider'), getProviderBookings);

// Provider accepts or rejects booking
router.put('/:id/status', protect, authorize('provider'), updateBookingStatus);

// Parent cancels a booking
router.put('/:id/cancel', protect, authorize('parent'), cancelBooking);

module.exports = router;
