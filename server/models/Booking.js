
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
    {
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        child: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Child',
            required: true
        },

        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Provider',
            required: true
        },

        pricingPlan: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'PricingPlan',
            required: true
        },

        availability: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Availability',
            required: true
        },

        serviceType: {
            type: String,
            enum: ['hourly', 'daily', 'monthly'],
            required: true
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: ['pending', 'confirmed', 'rejected', 'cancelled', 'expired'],
            default: 'pending'
        }
    },
    { timestamps: true }
);

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
