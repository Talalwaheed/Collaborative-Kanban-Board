const mongoose = require('mongoose');

// We must define Subtasks so Mongoose knows how to save them inside a Card
const SubtaskSchema = new mongoose.Schema({
    id: { type: String },
    title: { type: String },
    isCompleted: { type: Boolean, default: false },
    priority: { type: String },
    dueDate: { type: Date },
    assignee: { type: String }
});

const CardSchema = new mongoose.Schema({
    title: { type: String },
    name: { type: String }, 
    text: { type: String },
    description: { type: String, default: "" }, // Now descriptions will save!
    listId: { type: String }, 
    columnId: { type: String },
    status: { type: String },
    boardId: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true },
    position: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
    priority: { type: String, default: null },
    dueDate: { type: Date, default: null },
    assignee: { type: Number, default: null },
    subtasks: [SubtaskSchema] // Now subtasks will save!
}, { timestamps: true });

module.exports = mongoose.model('Card', CardSchema);