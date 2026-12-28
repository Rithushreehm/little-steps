require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());

// Authentication routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Child routes
const childRoutes = require('./routes/childRoutes');
app.use('/api/children', childRoutes);

// User routes
const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

// Provider routes
const providerRoutes = require('./routes/providerRoutes');
app.use('/api/providers', providerRoutes);

// Caregiver routes
const caregiverRoutes = require('./routes/caregiverRoutes');
app.use('/api/caregivers', caregiverRoutes);

// Availability routes
const availabilityRoutes = require('./routes/availabilityRoutes');
app.use('/api/availability', availabilityRoutes);

// Pricing routes
const pricingRoutes = require('./routes/pricingRoutes');
app.use('/api/pricing', pricingRoutes);

// Booking routes
const bookingRoutes = require('./routes/bookingRoutes');
app.use('/api/bookings', bookingRoutes);

// Subscription routes
const subscriptionRoutes = require('./routes/subscriptionRoutes');
app.use('/api/subscriptions', subscriptionRoutes);

// Admin routes
const adminRoutes = require('./routes/adminRoutes');
app.use('/api/admin', adminRoutes);

// Test routes
const testRoutes = require('./routes/testRoutes');
app.use('/api/test', testRoutes);

app.get('/', (req, res) => {
    res.send('Welcome to Little Steps API!');
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Little Steps server running on port ${PORT}`);
    });
};

startServer();