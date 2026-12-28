
const Provider = require('../models/Provider');
const PricingPlan = require('../models/PricingPlan');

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

// Submit a document for admin verification
const addProviderDocument = async (req, res) => {
    try {
        const { documentType, documentUrl } = req.body;

        if (!documentType || !documentUrl) {
            return res.status(400).json({
                message: 'Document type and document URL are required.'
            });
        }

        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found.'
            });
        }

        provider.documents.push({
            documentType,
            documentUrl,
            isVerified: false
        });

        await provider.save();

        res.status(201).json({
            message: 'Document submitted successfully!',
            documents: provider.documents
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to submit document.',
            error: error.message
        });
    }
};

// Public daycare search with filters
const searchDaycares = async (req, res) => {
    try {
        const {
            city,
            name,
            is24x7,
            ageGroup,
            serviceType,
            careTiming,
            emergencyCare,
            minPrice,
            maxPrice
        } = req.query;

        const filter = {
            isApproved: true,
            isRejected: { $ne: true }
        };

        if (city) {
            filter.city = { $regex: city, $options: 'i' };
        }

        if (name) {
            filter.businessName = { $regex: name, $options: 'i' };
        }

        if (is24x7 !== undefined) {
            if (!['true', 'false'].includes(is24x7)) {
                return res.status(400).json({
                    message: 'is24x7 must be true or false'
                });
            }
            filter.is24x7 = is24x7 === 'true';
        }

        if (ageGroup) {
            filter.ageGroups = ageGroup.toLowerCase();
        }

        if (careTiming) {
            filter.careTimings = careTiming.toLowerCase();
        }

        if (emergencyCare !== undefined) {
            if (!['true', 'false'].includes(emergencyCare)) {
                return res.status(400).json({
                    message: 'emergencyCare must be true or false'
                });
            }
            filter.emergencyCare = emergencyCare === 'true';
        }

        let providers = await Provider.find(filter)
            .select('-documents')
            .sort({ createdAt: -1 });

        // Apply pricing filters
        if (
            minPrice !== undefined ||
            maxPrice !== undefined ||
            serviceType
        ) {
            const priceFilter = {};

            if (minPrice !== undefined) {
                priceFilter.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                priceFilter.$lte = Number(maxPrice);
            }

            if (
                (minPrice !== undefined &&
                    (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) ||
                (maxPrice !== undefined &&
                    (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)) ||
                (minPrice !== undefined && maxPrice !== undefined &&
                    Number(minPrice) > Number(maxPrice))
            ) {
                return res.status(400).json({
                    message: 'Invalid price range'
                });
            }

            const planFilter = { isActive: true };

            if (serviceType) {
                if (!['hourly', 'daily', 'monthly'].includes(serviceType)) {
                    return res.status(400).json({
                        message: 'Invalid service type'
                    });
                }
                planFilter.serviceType = serviceType;
            }

            if (Object.keys(priceFilter).length) {
                planFilter.price = priceFilter;
            }

            const plans = await PricingPlan.find(planFilter).select('provider');
            const matchingIds = plans.map(plan => plan.provider.toString());

            providers = providers.filter(provider =>
                matchingIds.includes(provider._id.toString())
            );
        }

        res.status(200).json({
            count: providers.length,
            providers
        });

    } catch (error) {
        res.status(500).json({
            message: 'Daycare search failed',
            error: error.message
        });
    }
};

// Update daycare services and availability
const updateCenterServices = async (req, res) => {
    try {
        const {
            is24x7,
            ageGroups,
            careTimings,
            emergencyCare
        } = req.body;

        const provider = await Provider.findOne({ user: req.user._id });

        if (!provider) {
            return res.status(404).json({ message: 'Provider profile not found' });
        }

        if (is24x7 !== undefined) provider.is24x7 = is24x7;
        if (ageGroups !== undefined) provider.ageGroups = ageGroups;
        if (careTimings !== undefined) provider.careTimings = careTimings;
        if (emergencyCare !== undefined) provider.emergencyCare = emergencyCare;

        await provider.save();

        res.status(200).json({
            message: 'Daycare services updated successfully',
            provider
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to update daycare services',
            error: error.message
        });
    }
};

module.exports = {
    registerProvider,
    getMyProviderProfile,
    updateProviderProfile,
    updateInfrastructure,
    addCenterPhoto,
    addProviderDocument,
    searchDaycares,
    updateCenterServices
};
