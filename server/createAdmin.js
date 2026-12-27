
require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const email = process.env.ADMIN_EMAIL?.toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required in .env');
        }

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            console.log('Admin account already exists.');
            return;
        }

        await User.create({
            name: 'Little Steps Admin',
            email,
            password,
            role: 'admin',
            isApproved: true
        });

        console.log('Admin account created successfully!');
    } catch (error) {
        console.error('Admin setup failed:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
