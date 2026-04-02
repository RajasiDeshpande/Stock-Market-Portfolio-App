const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Stock = require('../models/Stock');
const { default: YahooFinance } = require('yahoo-finance2');
const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

// Get real-time quotes for multiple symbols
router.get('/quotes', auth, async (req, res) => {
  console.log(`[${new Date().toISOString()}] /quotes hit with symbols:`, req.query.symbols);
  try {
    const symbolsQ = req.query.symbols;
    if (!symbolsQ) {
      console.log('No symbols provided, returning {}');
      return res.json({});
    }
    const symbols = symbolsQ.split(',');
    
    // Fetch individually using Promise.allSettled so one invalid symbol doesn't crash the entire request
    console.log(`Fetching quotes for:`, symbols);
    const quotePromises = symbols.map(sym => yahooFinance.quote(sym));
    const settled = await Promise.allSettled(quotePromises);
    
    const result = {};
    settled.forEach((promiseRes, i) => {
      if (promiseRes.status === 'fulfilled' && promiseRes.value) {
        result[promiseRes.value.symbol] = promiseRes.value;
      } else {
        console.error(`Quote failed for ${symbols[i]}:`, promiseRes.reason?.message);
      }
    });
    
    console.log(`Returning quotes for:`, Object.keys(result));
    res.json(result);
  } catch (err) {
    console.error('Fatal Error fetching quotes:', err.message);
    res.status(500).json({ error: 'Server error fetching quotes', details: err.message });
  }
});

// Get all stocks for user
router.get('/', auth, async (req, res) => {
  try {
    const stocks = await Stock.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(stocks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Add new stock
router.post('/', auth, async (req, res) => {
  const { name, symbol, quantity, purchasePrice } = req.body;
  try {
    const newStock = new Stock({
      user: req.user.id,
      name,
      symbol,
      quantity,
      purchasePrice
    });
    const stock = await newStock.save();
    res.json(stock);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Update stock
router.put('/:id', auth, async (req, res) => {
  const { quantity, purchasePrice } = req.body;
  try {
    let stock = await Stock.findById(req.params.id);
    if (!stock) return res.status(404).json({ msg: 'Stock not found' });
    if (stock.user.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

    stock = await Stock.findByIdAndUpdate(
      req.params.id,
      { $set: { quantity, purchasePrice } },
      { new: true }
    );
    res.json(stock);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Delete stock
router.delete('/:id', auth, async (req, res) => {
  try {
    let stock = await Stock.findById(req.params.id);
    if (!stock) return res.status(404).json({ msg: 'Stock not found' });
    if (stock.user.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

    await Stock.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Stock removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
