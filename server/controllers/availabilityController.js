
const Availability = require('../models/Availability');
const Provider = require('../models/Provider');

// Validate time in HH:MM format
const isValidTime = (time) => {
    return typeof time === 'string' &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
};

// Add availability slot
const addAvailability = async (req, res) => {
    try {
        const {
            date,
            startTime,
            endTime,
            capacity
        } = req.body;

        if (!date || !startTime || !endTime || capacity === undefined) {
            return res.status(400).json({
                message: 'Please provide date, start time, end time and capacity'
            });
        }

        if (
            Number.isNaN(Date.parse(date)) ||
            !isValidTime(startTime) ||
            !isValidTime(endTime) ||
            startTime >= endTime ||
            !Number.isInteger(Number(capacity)) ||
            Number(capacity) < 1
        ) {
            return res.status(400).json({
                message: 'Please provide valid availability details'
            });
        }

        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const availability = await Availability.create({
            provider: provider._id,
            date: new Date(date),
            startTime,
            endTime,
            capacity: Number(capacity)
        });

        res.status(201).json({
            message: 'Availability slot added successfully!',
            availability
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'This availability slot already exists'
            });
        }

        res.status(500).json({
            message: 'Failed to add availability',
            error: error.message
        });
    }
};

// Get provider availability slots
const getMyAvailability = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const availability = await Availability.find({
            provider: provider._id
        }).sort({ date: 1, startTime: 1 });

        res.status(200).json({
            count: availability.length,
            availability
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch availability',
            error: error.message
        });
    }
};

// Update availability slot
const updateAvailability = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const availability = await Availability.findOne({
            _id: req.params.id,
            provider: provider._id
        });

        if (!availability) {
            return res.status(404).json({
                message: 'Availability slot not found'
            });
        }

        const allowedFields = [
            'date',
            'startTime',
            'endTime',
            'capacity',
            'isAvailable'
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'No valid fields provided for update'
            });
        }

        const newStartTime = updates.startTime ?? availability.startTime;
        const newEndTime = updates.endTime ?? availability.endTime;
        const newCapacity = updates.capacity ?? availability.capacity;

        if (
            (updates.date !== undefined &&
                Number.isNaN(Date.parse(updates.date))) ||
            !isValidTime(newStartTime) ||
            !isValidTime(newEndTime) ||
            newStartTime >= newEndTime ||
            !Number.isInteger(Number(newCapacity)) ||
            Number(newCapacity) < availability.bookedCount
        ) {
            return res.status(400).json({
                message: 'Invalid details. Capacity cannot be less than existing bookings.'
            });
        }

        Object.assign(availability, updates);

        await availability.save();

        res.status(200).json({
            message: 'Availability updated successfully!',
            availability
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'This availability slot already exists'
            });
        }

        res.status(500).json({
            message: 'Failed to update availability',
            error: error.message
        });
    }
};

// Delete availability slot
const deleteAvailability = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const availability = await Availability.findOne({
            _id: req.params.id,
            provider: provider._id
        });

        if (!availability) {
            return res.status(404).json({
                message: 'Availability slot not found'
            });
        }

        if (availability.bookedCount > 0) {
            return res.status(400).json({
                message: 'Cannot delete a slot with existing bookings'
            });
        }

        await availability.deleteOne();

        res.status(200).json({
            message: 'Availability slot deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete availability',
            error: error.message
        });
    }
};

// Get available slots for a selected daycare (parent access)
const getProviderAvailability = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            _id: req.params.providerId,
            isApproved: true,
            isRejected: { $ne: true }
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Verified daycare center not found.'
            });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const availability = await Availability.find({
            provider: provider._id,
            isAvailable: true,
            date: { $gte: today },
            $expr: { $lt: ['$bookedCount', '$capacity'] }
        }).sort({ date: 1, startTime: 1 });

        res.status(200).json({
            count: availability.length,
            availability
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch available slots.',
            error: error.message
        });
    }
};

module.exports = {
    addAvailability,
    getMyAvailability,
    updateAvailability,
    deleteAvailability,
    getProviderAvailability
};
