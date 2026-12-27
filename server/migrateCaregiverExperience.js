require('dotenv').config();

const mongoose = require('mongoose');

const migrateCaregivers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const result = await mongoose.connection
            .collection('caregivers')
            .updateMany(
                {},
                [
                    {
                        $set: {
                            previousExperience: {
                                $ifNull: ['$previousExperience', '$experience']
                            },
                            joiningDate: {
                                $ifNull: ['$joiningDate', '$createdAt']
                            }
                        }
                    },
                    {
                        $unset: 'experience'
                    }
                ]
            );

        console.log('Caregiver migration completed!');
        console.log('Matched records:', result.matchedCount);
        console.log('Modified records:', result.modifiedCount);

    } catch (error) {
        console.error('Migration failed:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

migrateCaregivers();