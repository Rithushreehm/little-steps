
const Subscription = require('../models/Subscription');

// Create subscription
const createSubscription = async (req, res) => {
    try {
        const { planName, billingCycle, price } = req.body;

        if (!['basic', 'standard', 'premium'].includes(planName)) {
            return res.status(400).json({ message: 'Invalid subscription plan' });
        }

        if (!['monthly', 'yearly'].includes(billingCycle)) {
            return res.status(400).json({ message: 'Invalid billing cycle' });
        }

        if (!Number.isFinite(price) || price <= 0) {
            return res.status(400).json({ message: 'Invalid subscription price' });
        }

        const existing = await Subscription.findOne({
            parent: req.user._id,
            status: 'active',
            endDate: { $gt: new Date() }
        });

        if (existing) {
            return res.status(400).json({
                message: 'You already have an active subscription'
            });
        }

        const startDate = new Date();
        const endDate = new Date(startDate);

        if (billingCycle === 'monthly') {
            endDate.setMonth(endDate.getMonth() + 1);
        } else {
            endDate.setFullYear(endDate.getFullYear() + 1);
        }

        const subscription = await Subscription.create({
            parent: req.user._id,
            planName,
            billingCycle,
            price,
            startDate,
            endDate
        });

        res.status(201).json({
            message: 'Subscription created successfully!',
            subscription
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to create subscription',
            error: error.message
        });
    }
};

// Get current subscription
const getMySubscription = async (req, res) => {
    try {
        const subscription = await Subscription.findOne({
            parent: req.user._id,
            status: 'active',
            endDate: { $gt: new Date() }
        }).sort({ createdAt: -1 });

        res.status(200).json({
            subscription
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch subscription',
            error: error.message
        });
    }
};

// Get subscription history
const getSubscriptionHistory = async (req, res) => {
    try {
        const subscriptions = await Subscription.find({
            parent: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: subscriptions.length,
            subscriptions
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch subscription history',
            error: error.message
        });
    }
};

// Cancel subscription
const cancelSubscription = async (req, res) => {
    try {
        const subscription = await Subscription.findOneAndUpdate(
            {
                _id: req.params.id,
                parent: req.user._id,
                status: 'active',
                endDate: { $gt: new Date() }
            },
            {
                $set: {
                    status: 'cancelled',
                    autoRenew: false
                }
            },
            { new: true }
        );

        if (!subscription) {
            return res.status(404).json({
                message: 'Active subscription not found'
            });
        }

        res.status(200).json({
            message: 'Subscription cancelled successfully!',
            subscription
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to cancel subscription',
            error: error.message
        });
    }
};

module.exports = {
    createSubscription,
    getMySubscription,
    getSubscriptionHistory,
    cancelSubscription
};
