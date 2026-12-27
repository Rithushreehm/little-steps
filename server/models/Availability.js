
const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema(
    {
        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Provider',
            required: true
        },

        date: {
            type: Date,
            required: true
        },

        startTime: {
            type: String,
            required: true
        },

        endTime: {
            type: String,
            required: true
        },

        capacity: {
            type: Number,
            required: true,
            min: 1
        },

        bookedCount: {
            type: Number,
            default: 0,
            min: 0
        },

        isAvailable: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

// Prevent duplicate time slots for the same provider
availabilitySchema.index(
    { provider: 1, date: 1, startTime: 1, endTime: 1 },
    { unique: true }
);

const Availability = mongoose.model(
    'Availability',
    availabilitySchema
);

module.exports = Availability;
