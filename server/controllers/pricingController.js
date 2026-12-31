
const PricingPlan = require('../models/PricingPlan');
const Provider = require('../models/Provider');

// Add pricing plan
const addPricingPlan = async (req, res) => {
    try {
        const {
            planName,
            serviceType,
            ageGroup,
            price,
            description
        } = req.body;

        if (
            !planName ||
            !serviceType ||
            !ageGroup ||
            price === undefined
        ) {
            return res.status(400).json({
                message: 'Please provide all required pricing details'
            });
        }

        if (
            !['hourly', 'daily', 'monthly'].includes(serviceType) ||
            !['infant', 'toddler', 'preschool'].includes(ageGroup) ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0
        ) {
            return res.status(400).json({
                message: 'Please provide valid pricing details'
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

        const pricingPlan = await PricingPlan.create({
            provider: provider._id,
            planName,
            serviceType,
            ageGroup,
            price: Number(price),
            description
        });

        res.status(201).json({
            message: 'Pricing plan added successfully!',
            pricingPlan
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add pricing plan',
            error: error.message
        });
    }
};

// Get provider pricing plans
const getMyPricingPlans = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const pricingPlans = await PricingPlan.find({
            provider: provider._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: pricingPlans.length,
            pricingPlans
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch pricing plans',
            error: error.message
        });
    }
};

// Update pricing plan
const updatePricingPlan = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const pricingPlan = await PricingPlan.findOne({
            _id: req.params.id,
            provider: provider._id
        });

        if (!pricingPlan) {
            return res.status(404).json({
                message: 'Pricing plan not found'
            });
        }

        const allowedFields = [
            'planName',
            'serviceType',
            'ageGroup',
            'price',
            'description',
            'isActive'
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (
            (updates.serviceType !== undefined &&
                !['hourly', 'daily', 'monthly'].includes(updates.serviceType)) ||
            (updates.ageGroup !== undefined &&
                !['infant', 'toddler', 'preschool'].includes(updates.ageGroup)) ||
            (updates.price !== undefined &&
                (!Number.isFinite(Number(updates.price)) ||
                    Number(updates.price) < 0))
        ) {
            return res.status(400).json({
                message: 'Please provide valid pricing details'
            });
        }

        if (updates.price !== undefined) {
            updates.price = Number(updates.price);
        }

        Object.assign(pricingPlan, updates);

        await pricingPlan.save();

        res.status(200).json({
            message: 'Pricing plan updated successfully!',
            pricingPlan
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update pricing plan',
            error: error.message
        });
    }
};

// Delete pricing plan
const deletePricingPlan = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const pricingPlan = await PricingPlan.findOne({
            _id: req.params.id,
            provider: provider._id
        });

        if (!pricingPlan) {
            return res.status(404).json({
                message: 'Pricing plan not found'
            });
        }

        await pricingPlan.deleteOne();

        res.status(200).json({
            message: 'Pricing plan deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete pricing plan',
            error: error.message
        });
    }
};

// Get active pricing plans for a selected daycare (parent access)
const getProviderPricingPlans = async (req, res) => {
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

        const pricingPlans = await PricingPlan.find({
            provider: provider._id,
            isActive: true
        }).sort({ price: 1 });

        res.status(200).json({
            count: pricingPlans.length,
            pricingPlans
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch daycare pricing plans.',
            error: error.message
        });
    }
};

module.exports = {
    addPricingPlan,
    getMyPricingPlans,
    updatePricingPlan,
    deletePricingPlan,
    getProviderPricingPlans
};
