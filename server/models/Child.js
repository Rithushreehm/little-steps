
const mongoose = require('mongoose');

const childSchema = new mongoose.Schema(
    {
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        dateOfBirth: {
            type: Date,
            required: true
        },

        gender: {
            type: String,
            enum: ['Male', 'Female', 'Other'],
            required: true
        },

        specialRequirements: {
            type: String,
            default: ''
        }
    },
    { timestamps: true }
);

const Child = mongoose.model('Child', childSchema);

module.exports = Child;
