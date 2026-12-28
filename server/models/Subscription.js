
const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
    {
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        planName: {
            type: String,
            required: true,
            enum: ['basic', 'standard', 'premium']
        },

        billingCycle: {
            type: String,
            required: true,
            enum: ['monthly', 'yearly']
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ['active', 'cancelled', 'expired'],
            default: 'active'
        },

        autoRenew: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

const Subscription = mongoose.model('Subscription', subscriptionSchema);

module.exports = Subscription;
