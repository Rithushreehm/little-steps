
const Booking = require('../models/Booking');
const Child = require('../models/Child');
const Provider = require('../models/Provider');
const PricingPlan = require('../models/PricingPlan');
const Availability = require('../models/Availability');

// Create a booking request
const createBooking = async (req, res) => {
    try {
        const {
            childId,
            providerId,
            pricingPlanId,
            availabilityId,
            startDate,
            endDate
        } = req.body;

        if (
            !childId ||
            !providerId ||
            !pricingPlanId ||
            !availabilityId ||
            !startDate ||
            !endDate
        ) {
            return res.status(400).json({
                message: 'Please provide all required booking details.'
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end <= start
        ) {
            return res.status(400).json({
                message: 'Please provide valid booking dates.'
            });
        }

        // Check that the child belongs to the logged-in parent
        const child = await Child.findOne({
            _id: childId,
            parent: req.user._id
        });

        if (!child) {
            return res.status(404).json({
                message: 'Child not found in your account.'
            });
        }

        // Check provider
        const provider = await Provider.findById(providerId);

        if (!provider || !provider.isApproved) {
            return res.status(400).json({
                message: 'Provider is not available for booking.'
            });
        }

        // Check pricing plan belongs to this provider
        const pricingPlan = await PricingPlan.findOne({
            _id: pricingPlanId,
            provider: providerId,
            isActive: true
        });

        if (!pricingPlan) {
            return res.status(404).json({
                message: 'Active pricing plan not found.'
            });
        }

        // Check availability slot belongs to this provider
        const availability = await Availability.findOne({
            _id: availabilityId,
            provider: providerId,
            isAvailable: true
        });

        if (!availability) {
            return res.status(404).json({
                message: 'Availability slot not found.'
            });
        }

        // Ensure booking is within the selected availability slot
        const slotDate = new Date(availability.date);

        const sameDay =
            start.getFullYear() === slotDate.getFullYear() &&
            start.getMonth() === slotDate.getMonth() &&
            start.getDate() === slotDate.getDate();

        const [slotStartHour, slotStartMinute] =
            availability.startTime.split(':').map(Number);

        const [slotEndHour, slotEndMinute] =
            availability.endTime.split(':').map(Number);

        const slotStart = new Date(slotDate);
        slotStart.setHours(slotStartHour, slotStartMinute, 0, 0);

        const slotEnd = new Date(slotDate);
        slotEnd.setHours(slotEndHour, slotEndMinute, 0, 0);

        if (
            !sameDay ||
            start < slotStart ||
            end > slotEnd
        ) {
            return res.status(400).json({
                message: 'Booking dates must be within the selected availability slot.'
            });
        }

        // Atomically reserve one place to prevent overbooking
        const reservedSlot = await Availability.findOneAndUpdate(
            {
                _id: availabilityId,
                provider: providerId,
                isAvailable: true,
                $expr: { $lt: ['$bookedCount', '$capacity'] }
            },
            {
                $inc: { bookedCount: 1 }
            },
            { new: true }
        );

        if (!reservedSlot) {
            return res.status(409).json({
                message: 'No available capacity in this time slot.'
            });
        }

        try {
            const booking = await Booking.create({
                parent: req.user._id,
                child: childId,
                provider: providerId,
                pricingPlan: pricingPlanId,
                availability: availabilityId,
                serviceType: pricingPlan.serviceType,
                startDate: start,
                endDate: end,
                totalAmount: pricingPlan.price,
                status: 'pending'
            });

            return res.status(201).json({
                message: 'Booking request created successfully!',
                booking
            });

        } catch (error) {
            // Release reserved capacity if booking creation fails
            await Availability.updateOne(
                { _id: availabilityId, bookedCount: { $gt: 0 } },
                { $inc: { bookedCount: -1 } }
            );

            throw error;
        }

    } catch (error) {
        res.status(500).json({
            message: 'Failed to create booking.',
            error: error.message
        });
    }
};


const getProviderBookings = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found.'
            });
        }

        const bookings = await Booking.find({
            provider: provider._id
        })
            .populate('parent', 'name email phone')
            .populate('child', 'name dateOfBirth')
            .populate('pricingPlan', 'planName price serviceType')
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: bookings.length,
            bookings
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve bookings.',
            error: error.message
        });
    }
};


const updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['confirmed', 'rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Status must be confirmed or rejected.'
            });
        }

        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found.'
            });
        }

        const booking = await Booking.findOne({
            _id: req.params.id,
            provider: provider._id,
            status: 'pending'
        });

        if (!booking) {
            return res.status(404).json({
                message: 'Pending booking not found.'
            });
        }

        booking.status = status;
        await booking.save();

        // Release reserved capacity if rejected
        if (status === 'rejected') {
            await Availability.updateOne(
                {
                    _id: booking.availability,
                    bookedCount: { $gt: 0 }
                },
                {
                    $inc: { bookedCount: -1 }
                }
            );
        }

        res.status(200).json({
            message: `Booking ${status} successfully!`,
            booking
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update booking status.',
            error: error.message
        });
    }
};


const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            parent: req.user._id
        })
            .populate('child', 'name dateOfBirth')
            .populate('provider', 'businessName city address')
            .populate('pricingPlan', 'planName price serviceType')
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: bookings.length,
            bookings
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve booking history.',
            error: error.message
        });
    }
};


const cancelBooking = async (req, res) => {
    try {
        // Only the booking owner can cancel it.
        // Atomic update prevents cancelling the same booking twice.
        const booking = await Booking.findOneAndUpdate(
            {
                _id: req.params.id,
                parent: req.user._id,
                status: { $in: ['pending', 'confirmed'] },
                startDate: { $gt: new Date() }
            },
            {
                $set: { status: 'cancelled' }
            },
            { new: true }
        );

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found or cannot be cancelled.'
            });
        }

        // Release the reserved capacity exactly once.
        await Availability.updateOne(
            {
                _id: booking.availability,
                bookedCount: { $gt: 0 }
            },
            {
                $inc: { bookedCount: -1 }
            }
        );

        res.status(200).json({
            message: 'Booking cancelled successfully!',
            booking
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to cancel booking.',
            error: error.message
        });
    }
};


module.exports = { 
    createBooking,
    getProviderBookings,
    updateBookingStatus,
    getMyBookings,
    cancelBooking
 };

