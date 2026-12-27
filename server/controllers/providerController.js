
const Provider = require('../models/Provider');

// Register a childcare provider
const registerProvider = async (req, res) => {
    try {
        const {
            ownerName,
            businessName,
            phone,
            address,
            city
        } = req.body;

        if (!ownerName || !businessName || !phone || !address || !city) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            });
        }

        const existingProvider = await Provider.findOne({
            user: req.user._id
        });

        if (existingProvider) {
            return res.status(409).json({
                message: 'Provider profile already exists'
            });
        }

        const provider = await Provider.create({
            user: req.user._id,
            ownerName,
            businessName,
            phone,
            address,
            city
        });

        res.status(201).json({
            message: 'Provider registration submitted successfully!',
            provider
        });

    } catch (error) {
        res.status(500).json({
            message: 'Provider registration failed',
            error: error.message
        });
    }
};


// Get provider profile
const getMyProviderProfile = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        res.status(200).json({
            message: 'Provider profile fetched successfully',
            provider
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch provider profile',
            error: error.message
        });
    }
};


const updateProviderProfile = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const {
            ownerName,
            businessName,
            phone,
            address,
            city
        } = req.body;

        if (ownerName !== undefined) provider.ownerName = ownerName;
        if (businessName !== undefined) provider.businessName = businessName;
        if (phone !== undefined) provider.phone = phone;
        if (address !== undefined) provider.address = address;
        if (city !== undefined) provider.city = city;

        await provider.save();

        res.status(200).json({
            message: 'Provider profile updated successfully!',
            provider
        });

    } catch (error) {
        res.status(500).json({
            message: 'Provider profile update failed',
            error: error.message
        });
    }
};


const updateInfrastructure = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const {
            totalCapacity,
            playArea,
            cctv,
            firstAid,
            description
        } = req.body;

        provider.infrastructure = {
            totalCapacity,
            playArea,
            cctv,
            firstAid,
            description
        };

        await provider.save();

        res.status(200).json({
            message: 'Infrastructure details updated successfully!',
            infrastructure: provider.infrastructure
        });

    } catch (error) {
        res.status(500).json({
            message: 'Infrastructure update failed',
            error: error.message
        });
    }
};


const addCenterPhoto = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const { imageUrl, description } = req.body;

        if (!imageUrl) {
            return res.status(400).json({
                message: 'Image URL is required'
            });
        }

        provider.photos.push({
            imageUrl,
            description: description || ''
        });

        await provider.save();

        res.status(201).json({
            message: 'Center photo added successfully!',
            photos: provider.photos
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add center photo',
            error: error.message
        });
    }
};

module.exports = {
    registerProvider,
    getMyProviderProfile,
    updateProviderProfile,
    updateInfrastructure,
    addCenterPhoto
};
