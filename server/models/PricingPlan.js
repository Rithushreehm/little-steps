
const mongoose = require('mongoose');

const pricingPlanSchema = new mongoose.Schema(
    {
        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Provider',
            required: true
        },

        planName: {
            type: String,
            required: true,
            trim: true
        },

        serviceType: {
            type: String,
            enum: ['hourly', 'daily', 'monthly'],
            required: true
        },

        ageGroup: {
            type: String,
            enum: ['infant', 'toddler', 'preschool'],
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        description: {
            type: String,
            default: ''
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

pricingPlanSchema.index({
    provider: 1,
    serviceType: 1,
    ageGroup: 1
});

const PricingPlan = mongoose.model(
    'PricingPlan',
    pricingPlanSchema
);

module.exports = PricingPlan;
