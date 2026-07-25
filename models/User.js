const mongoose = require('mongoose');

// This defines the exact structure of a user in our database [cite: 88-91]
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true }
});

module.exports = mongoose.model('User', userSchema);