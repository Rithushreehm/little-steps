
const User = require('../models/User');

// Get logged-in parent's profile
const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'Profile retrieved successfully!',
            user
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const updateMyProfile = async (req, res) => {
    try {
        const { name, email, phone } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Check whether the email is already used
        if (email && email.toLowerCase().trim() !== user.email) {
            const existingUser = await User.findOne({
                email: email.toLowerCase().trim()
            });

            if (existingUser) {
                return res.status(409).json({
                    message: 'Email is already registered'
                });
            }

            user.email = email.toLowerCase().trim();
        }

        if (name !== undefined) user.name = name.trim();
        if (phone !== undefined) user.phone = phone;

        await user.save();

        res.status(200).json({
            message: 'Profile updated successfully!',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const bcrypt = require('bcryptjs');

// Change parent password
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: 'Please provide current and new passwords'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: 'New password must be at least 8 characters long'
            });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const isMatch = await user.comparePassword(currentPassword);

        if (!isMatch) {
            return res.status(401).json({
                message: 'Current password is incorrect'
            });
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({
            message: 'Password changed successfully!'
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = { getMyProfile, updateMyProfile, changePassword };
