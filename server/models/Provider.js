
const mongoose = require('mongoose');

const providerSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },

        ownerName: {
            type: String,
            required: true,
            trim: true
        },

        businessName: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true
        },

        address: {
            type: String,
            required: true
        },

        city: {
            type: String,
            required: true
        },

        documents: [{
            documentType: String,
            documentUrl: String,
            isVerified: {
                type: Boolean,
                default: false
            }
        }],


        photos: [{
            imageUrl: {
                type: String,
                required: true
            },
            description: {
                type: String,
                default: ''
            }
        }],

        infrastructure: {
            totalCapacity: {
                type: Number,
                default: 0
            },
            playArea: {
                type: Boolean,
                default: false
            },
            cctv: {
                type: Boolean,
                default: false
            },
            firstAid: {
                type: Boolean,
                default: false
            },
            description: {
                type: String,
                default: ''
            }
        },

        // Daycare search and service availability
        is24x7: {
            type: Boolean,
            default: false
        },

        ageGroups: [{
            type: String,
            enum: ['infant', 'toddler', 'preschool']
        }],

        careTimings: [{
            type: String,
            enum: ['day', 'night', 'emergency']
        }],

        emergencyCare: {
            type: Boolean,
            default: false
        },

        isApproved: {
            type: Boolean,
            default: false
        },

        isRejected: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

const Provider = mongoose.model('Provider', providerSchema);

module.exports = Provider;
