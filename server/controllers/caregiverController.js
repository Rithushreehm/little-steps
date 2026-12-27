
const Caregiver = require('../models/Caregiver');
const Provider = require('../models/Provider');

// Add caregiver
const addCaregiver = async (req, res) => {
    try {
        const {
            name,
            age,
            qualification,
            previousExperience,
            joiningDate,
            phone
        } = req.body;

        if (!name || !age || !qualification || !phone) {
            return res.status(400).json({
                message: 'Please provide all required caregiver details'
            });
        }

        if (
            age < 18 ||
            !Number.isFinite(Number(previousExperience ?? 0)) ||
            Number(previousExperience ?? 0) < 0 ||
            (joiningDate && Number.isNaN(Date.parse(joiningDate)))
        ) {
            return res.status(400).json({
                message: 'Please provide valid caregiver details'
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

        const caregiver = await Caregiver.create({
            provider: provider._id,
            name,
            age,
            qualification,
            previousExperience: Number(previousExperience ?? 0),
            joiningDate: joiningDate || Date.now(),
            phone
        });

        res.status(201).json({
            message: 'Caregiver added successfully!',
            caregiver
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add caregiver',
            error: error.message
        });
    }
};

// Get all caregivers
const getMyCaregivers = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const caregivers = await Caregiver.find({
            provider: provider._id
        }).select('-__v');

        res.status(200).json({
            count: caregivers.length,
            caregivers
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch caregivers',
            error: error.message
        });
    }
};


// Search caregivers
const searchCaregivers = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const { name, qualification, minExperience, maxExperience, isActive } = req.query;

        const searchFilter = {
            provider: provider._id
        };

        if (name) {
            searchFilter.name = {
                $regex: name,
                $options: 'i'
            };
        }

        if (qualification) {
            searchFilter.qualification = {
                $regex: qualification,
                $options: 'i'
            };
        }

        if (isActive !== undefined) {
            if (!['true', 'false'].includes(isActive)) {
                return res.status(400).json({
                    message: 'isActive must be true or false'
                });
            }

            searchFilter.isActive = isActive === 'true';
        }

        if (
            (minExperience !== undefined &&
                (!Number.isFinite(Number(minExperience)) || Number(minExperience) < 0)) ||
            (maxExperience !== undefined &&
                (!Number.isFinite(Number(maxExperience)) || Number(maxExperience) < 0)) ||
            (minExperience !== undefined &&
                maxExperience !== undefined &&
                Number(minExperience) > Number(maxExperience))
        ) {
            return res.status(400).json({
                message: 'Please provide valid experience filters'
            });
        }

        const caregivers = await Caregiver.find(searchFilter);

        const filteredCaregivers = caregivers.filter((caregiver) => {
            const experience = caregiver.totalExperience;

            if (
                minExperience !== undefined &&
                experience < Number(minExperience)
            ) {
                return false;
            }

            if (
                maxExperience !== undefined &&
                experience > Number(maxExperience)
            ) {
                return false;
            }

            return true;
        });

        res.status(200).json({
            count: filteredCaregivers.length,
            caregivers: filteredCaregivers
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to search caregivers',
            error: error.message
        });
    }
};

// Update caregiver
const updateCaregiver = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const caregiver = await Caregiver.findOne({
            _id: req.params.id,
            provider: provider._id
        });

        if (!caregiver) {
            return res.status(404).json({
                message: 'Caregiver not found'
            });
        }

        const allowedFields = [
            'name',
            'age',
            'qualification',
            'previousExperience',
            'joiningDate',
            'phone',
            'isActive'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                caregiver[field] = req.body[field];
            }
        });

        await caregiver.save();

        res.status(200).json({
            message: 'Caregiver updated successfully!',
            caregiver
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update caregiver',
            error: error.message
        });
    }
};

// Delete caregiver
const deleteCaregiver = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const caregiver = await Caregiver.findOne({
            _id: req.params.id,
            provider: provider._id
        });

        if (!caregiver) {
            return res.status(404).json({
                message: 'Caregiver not found'
            });
        }

        await caregiver.deleteOne();

        res.status(200).json({
            message: 'Caregiver deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete caregiver',
            error: error.message
        });
    }
};


// Add caregiver document
const addCaregiverDocument = async (req, res) => {
    try {
        const { documentType, documentUrl } = req.body;

        if (!documentType || !documentUrl) {
            return res.status(400).json({
                message: 'Document type and document URL are required'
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

        const caregiver = await Caregiver.findOne({
            _id: req.params.id,
            provider: provider._id
        });

        if (!caregiver) {
            return res.status(404).json({
                message: 'Caregiver not found'
            });
        }

        caregiver.documents.push({
            documentType,
            documentUrl,
            isVerified: false
        });

        await caregiver.save();

        res.status(201).json({
            message: 'Caregiver document submitted successfully!',
            documents: caregiver.documents
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to submit caregiver document',
            error: error.message
        });
    }
};

// Delete caregiver document
const deleteCaregiverDocument = async (req, res) => {
    try {
        const provider = await Provider.findOne({
            user: req.user._id
        });

        if (!provider) {
            return res.status(404).json({
                message: 'Provider profile not found'
            });
        }

        const caregiver = await Caregiver.findOne({
            _id: req.params.id,
            provider: provider._id
        });

        if (!caregiver) {
            return res.status(404).json({
                message: 'Caregiver not found'
            });
        }

        const document = caregiver.documents.id(req.params.documentId);

        if (!document) {
            return res.status(404).json({
                message: 'Document not found'
            });
        }

        if (document.isVerified) {
            return res.status(403).json({
                message: 'Verified documents cannot be deleted'
            });
        }

        document.deleteOne();
        await caregiver.save();

        res.status(200).json({
            message: 'Caregiver document deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete caregiver document',
            error: error.message
        });
    }
};

// Verify caregiver document (Admin only)
const verifyCaregiverDocument = async (req, res) => {
    try {
        const caregiver = await Caregiver.findById(req.params.id);

        if (!caregiver) {
            return res.status(404).json({
                message: 'Caregiver not found'
            });
        }

        const document = caregiver.documents.id(req.params.documentId);

        if (!document) {
            return res.status(404).json({
                message: 'Document not found'
            });
        }

        document.isVerified = true;

        await caregiver.save();

        res.status(200).json({
            message: 'Caregiver document verified successfully!',
            document
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to verify caregiver document',
            error: error.message
        });
    }
};

module.exports = {
    addCaregiver,
    getMyCaregivers,
    searchCaregivers,
    updateCaregiver,
    deleteCaregiver,
    addCaregiverDocument,
    deleteCaregiverDocument,
    verifyCaregiverDocument
};
