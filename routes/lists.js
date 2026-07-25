const express = require('express');
const router = express.Router();
const List = require('../models/List');

// GET all lists for a specific board
router.get('/', async (req, res) => {
  try {
    const { boardId } = req.query;
    if (!boardId) return res.status(400).json({ message: "boardId is required" });
    
    const lists = await List.find({ boardId }).sort({ order: 1 });
    res.json(lists);
  } catch (err) {
    res.status(500).json({ message: 'Server Error loading lists' });
  }
});

// CREATE a new list (Group)
router.post('/', async (req, res) => {
  try {
    const { title, name, boardId } = req.body;
    
    const listTitle = title || name || 'New Group';

    const newList = new List({
      title: listTitle,
      name: listTitle,
      boardId: boardId
    });

    const savedList = await newList.save();
    res.status(201).json(savedList);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create list', error: err.message });
  }
});

// DELETE a list
router.delete('/:id', async (req, res) => {
  try {
    await List.findByIdAndDelete(req.params.id);
    res.json({ message: 'List deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete list' });
  }
});

module.exports = router;