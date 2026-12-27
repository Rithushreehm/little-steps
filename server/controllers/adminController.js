
const Provider = require('../models/Provider');

// Approve a daycare provider
const approveProvider = async (req, res) => {
    try {
        const { providerId } = req.params;

        const provider = await Provider.findById(providerId);

        if (!provider) {
            return res.status(404).json({
                message: 'Provider not found.'
            });
        }

        if (provider.isApproved) {
            return res.status(400).json({
                message: 'Provider is already approved.'
            });
        }

        provider.isApproved = true;
        await provider.save();

        res.status(200).json({
            message: 'Provider approved successfully!',
            provider
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to approve provider.',
            error: error.message
        });
    }
};

module.exports = { approveProvider };
