const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); 

const router = express.Router();

// Helper function to generate both tokens
const generateTokens = (userId) => {
    const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '15m' }); 
    const refreshToken = jwt.sign({ id: userId }, process.env.REFRESH_SECRET, { expiresIn: '7d' }); 
    return { accessToken, refreshToken };
};

// 1. REGISTER
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const newUser = new User({ name, email, passwordHash });
        await newUser.save();

        res.status(201).json({ message: "User created successfully! Please log in." });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// 2. LOGIN (With X-Ray Debugging)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log("1. Email React sent:", email);
        console.log("2. Password React sent:", password);
        
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Invalid credentials" });

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const { accessToken, refreshToken } = generateTokens(user._id);

        // Send Refresh Token in HttpOnly cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true, 
            secure: false, // Set to true in production with HTTPS
            sameSite: 'Lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 Days
        });

        // Send Access Token in response body
        res.json({
            token: accessToken,
            user: { id: user._id, name: user.name, email: user.email }
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// 3. REFRESH TOKEN
router.post('/refresh', (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token found. Please log in.' });

    try {
        const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
        const accessToken = jwt.sign({ id: decoded.id }, process.env.JWT_SECRET, { expiresIn: '15m' });
        res.json({ token: accessToken });
    } catch (err) {
        res.status(403).json({ message: 'Refresh token expired or invalid. Please log in again.' });
    }
});

// 4. LOGOUT
router.post('/logout', (req, res) => {
    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out successfully' });
});

// 5. CHECK EMAIL FOR INVITE (New Real-Time Checker Route)
router.post('/check-email', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ exists: false });

        const user = await User.findOne({ email });
        
        if (user) {
            res.json({ exists: true });
        } else {
            res.json({ exists: false });
        }
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;