const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Watchlist = require('../models/Watchlist');

// Get watchlist
router.get('/', auth, async (req, res) => {
  try {
    const items = await Watchlist.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Add to watchlist
router.post('/', auth, async (req, res) => {
  const { symbol, name } = req.body;
  try {
    let item = await Watchlist.findOne({ user: req.user.id, symbol });
    if (item) return res.status(400).json({ msg: 'Stock already in watchlist' });

    const newItem = new Watchlist({
      user: req.user.id,
      symbol,
      name
    });
    const savedItem = await newItem.save();
    res.json(savedItem);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Delete from watchlist
router.delete('/:id', auth, async (req, res) => {
  try {
    let item = await Watchlist.findById(req.params.id);
    if (!item) return res.status(404).json({ msg: 'Item not found' });
    if (item.user.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

    await Watchlist.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Removed from watchlist' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
