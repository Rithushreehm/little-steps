
const Child = require('../models/Child');

// Add a new child

const addChild = async (req, res) => {
    try {
        const { name, dateOfBirth, gender, specialRequirements } = req.body;

        if (!name || !dateOfBirth || !gender) {
            return res.status(400).json({
                message: 'Please provide name, date of birth and gender'
            });
        }

        // Check for duplicate child
        const existingChild = await Child.findOne({
            parent: req.user._id,
            name: name.trim(),
            dateOfBirth: new Date(dateOfBirth)
        });

        if (existingChild) {
            return res.status(409).json({
                message: 'This child is already registered in your account.'
            });
        }

        // Create child profile
        const child = await Child.create({
            parent: req.user._id,
            name: name.trim(),
            dateOfBirth,
            gender,
            specialRequirements
        });

        res.status(201).json({
            message: 'Child profile created successfully!',
            child
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get all children belonging to the logged-in parent
const getMyChildren = async (req, res) => {
    try {
        const children = await Child.find({
            parent: req.user._id
        });

        res.status(200).json({
            message: 'Children retrieved successfully!',
            count: children.length,
            children
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const updateChild = async (req, res) => {
    try {
        const { name, dateOfBirth, gender, specialRequirements } = req.body;

        const child = await Child.findOne({
            _id: req.params.id,
            parent: req.user._id
        });

        if (!child) {
            return res.status(404).json({
                message: 'Child not found'
            });
        }

        if (name !== undefined) child.name = name;
        if (dateOfBirth !== undefined) child.dateOfBirth = dateOfBirth;
        if (gender !== undefined) child.gender = gender;
        if (specialRequirements !== undefined) {
            child.specialRequirements = specialRequirements;
        }

        await child.save();

        res.status(200).json({
            message: 'Child profile updated successfully!',
            child
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteChild = async (req, res) => {
    try {
        const child = await Child.findOne({
            _id: req.params.id,
            parent: req.user._id
        });

        if (!child) {
            return res.status(404).json({
                message: 'Child not found'
            });
        }

        await child.deleteOne();

        res.status(200).json({
            message: 'Child profile deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = { addChild, getMyChildren, updateChild, deleteChild};
