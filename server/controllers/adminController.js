
const Provider = require('../models/Provider');
const User = require('../models/User');

// Get all providers
const getAllProviders = async (req, res) => {
    try {
        const providers = await Provider.find()
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: providers.length,
            providers
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch providers',
            error: error.message
        });
    }
};

// Approve provider
const approveProvider = async (req, res) => {
    try {
        const provider = await Provider.findById(req.params.providerId);

        if (!provider) {
            return res.status(404).json({ message: 'Provider not found.' });
        }

        if (provider.isApproved) {
            return res.status(400).json({
                message: 'Provider is already approved.'
            });
        }

        provider.isApproved = true;
        provider.isRejected = false;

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

// Reject provider
const rejectProvider = async (req, res) => {
    try {
        const provider = await Provider.findById(req.params.providerId);

        if (!provider) {
            return res.status(404).json({ message: 'Provider not found.' });
        }

        if (provider.isApproved) {
            return res.status(400).json({
                message: 'An approved provider cannot be rejected directly.'
            });
        }

        provider.isRejected = true;
        await provider.save();

        res.status(200).json({
            message: 'Provider rejected successfully!',
            provider
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to reject provider.',
            error: error.message
        });
    }
};

// Verify provider document
const verifyProviderDocument = async (req, res) => {
    try {
        const { providerId, documentId } = req.params;

        const provider = await Provider.findById(providerId);

        if (!provider) {
            return res.status(404).json({ message: 'Provider not found.' });
        }

        const document = provider.documents.id(documentId);

        if (!document) {
            return res.status(404).json({ message: 'Document not found.' });
        }

        document.isVerified = true;
        await provider.save();

        res.status(200).json({
            message: 'Provider document verified successfully!',
            document
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to verify document.',
            error: error.message
        });
    }
};

// Get all registered users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: users.length,
            users
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch users.',
            error: error.message
        });
    }
};

// Approve parent account
const approveParent = async (req, res) => {
    try {
        const parent = await User.findOne({
            _id: req.params.userId,
            role: 'parent'
        });

        if (!parent) {
            return res.status(404).json({
                message: 'Parent account not found.'
            });
        }

        parent.isApproved = true;
        parent.isRejected = false;

        await parent.save();

        res.status(200).json({
            message: 'Parent approved successfully!',
            parent: {
                id: parent._id,
                name: parent.name,
                email: parent.email,
                isApproved: parent.isApproved,
                isRejected: parent.isRejected
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to approve parent.',
            error: error.message
        });
    }
};

// Reject parent account
const rejectParent = async (req, res) => {
    try {
        const parent = await User.findOne({
            _id: req.params.userId,
            role: 'parent'
        });

        if (!parent) {
            return res.status(404).json({
                message: 'Parent account not found.'
            });
        }

        parent.isApproved = false;
        parent.isRejected = true;

        await parent.save();

        res.status(200).json({
            message: 'Parent rejected successfully!',
            parent: {
                id: parent._id,
                name: parent.name,
                email: parent.email,
                isApproved: parent.isApproved,
                isRejected: parent.isRejected
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to reject parent.',
            error: error.message
        });
    }
};

module.exports = {
    getAllProviders,
    approveProvider,
    rejectProvider,
    verifyProviderDocument,
    getAllUsers,
    approveParent,
    rejectParent
};
