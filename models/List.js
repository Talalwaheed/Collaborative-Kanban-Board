const mongoose = require('mongoose');

const ListSchema = new mongoose.Schema({
  title: { type: String },
  name: { type: String }, // Universal adapter to prevent crashes
  boardId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Board',
    required: true 
  },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('List', ListSchema);