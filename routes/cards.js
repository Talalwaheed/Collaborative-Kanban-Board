const express = require('express');
const router = express.Router();
const Card = require('../models/Card');

// GET all cards for a specific board
router.get('/', async (req, res) => {
  try {
    const { boardId } = req.query;
    if (!boardId) return res.status(400).json({ message: "boardId is required" });

    const cards = await Card.find({ boardId }).sort({ position: 1, order: 1 });
    res.json(cards);
  } catch (err) {
    res.status(500).json({ message: 'Server Error loading cards' });
  }
});

// CREATE a new card
router.post('/', async (req, res) => {
  try {
    const { title, name, text, listId, columnId, status, boardId, position, order } = req.body;
    
    const cardTitle = title || name || text || 'New Task';
    const cardListId = listId || columnId || status;

    const newCard = new Card({
      title: cardTitle,
      name: cardTitle,
      text: cardTitle,
      listId: cardListId,
      columnId: cardListId,
      status: cardListId,
      boardId: boardId,
      position: position || order || 0,
      order: order || position || 0,
      subtasks: []
    });

    const savedCard = await newCard.save();
    res.status(201).json(savedCard);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create task', error: err.message });
  }
});

// UPDATE a card (Auto-saves drag & drop, descriptions, subtasks, etc.)
router.put('/:id', async (req, res) => {
  try {
    // { new: true } is critical. It tells Mongoose to return the UPDATED document, not the old one.
    const updatedCard = await Card.findByIdAndUpdate(
      req.params.id,
      { $set: req.body }, 
      { new: true }
    );
    
    if (!updatedCard) return res.status(404).json({ message: 'Card not found' });
    res.json(updatedCard);
  } catch (err) {
    console.error("🔥 Error updating card:", err.message);
    res.status(500).json({ message: 'Failed to update task', error: err.message });
  }
});

// DELETE a card
router.delete('/:id', async (req, res) => {
  try {
    await Card.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete task' });
  }
});

module.exports = router;