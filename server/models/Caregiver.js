const mongoose = require('mongoose');

const caregiverSchema = new mongoose.Schema(
    {
        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Provider',
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        age: {
            type: Number,
            required: true,
            min: 18
        },

        qualification: {
            type: String,
            required: true
        },

        // Experience before joining this center
        previousExperience: {
            type: Number,
            default: 0,
            min: 0
        },

        // Date caregiver joined this center
        joiningDate: {
            type: Date,
            default: Date.now
        },

        phone: {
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

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

// Calculate total experience automatically
caregiverSchema.virtual('totalExperience').get(function () {
    const previous = this.previousExperience || 0;
    const joiningDate = new Date(this.joiningDate);
    const today = new Date();

    let years = today.getFullYear() - joiningDate.getFullYear();

    const anniversaryPassed =
        today.getMonth() > joiningDate.getMonth() ||
        (
            today.getMonth() === joiningDate.getMonth() &&
            today.getDate() >= joiningDate.getDate()
        );

    if (!anniversaryPassed) {
        years--;
    }

    return previous + Math.max(0, years);
});

caregiverSchema.set('toJSON', { virtuals: true });
caregiverSchema.set('toObject', { virtuals: true });

const Caregiver = mongoose.model('Caregiver', caregiverSchema);

module.exports = Caregiver;