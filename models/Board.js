const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema({
    title: { type: String, required: true },
    // This links the board to the User who created it
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // This allows multiple users to view/edit the board
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('Board', boardSchema);