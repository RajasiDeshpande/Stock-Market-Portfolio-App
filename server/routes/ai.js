const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Stock = require('../models/Stock');

// AI Service URL
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';

// Predict stock trend
router.post('/predict', auth, async (req, res) => {
  const { symbol } = req.body;
  
  if (!symbol) {
    return res.status(400).json({ error: 'Symbol is required' });
  }
  
  try {
    const response = await fetch(`${AI_SERVICE_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symbol })
    });
    
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json(data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to connect to AI service' });
  }
});

// Calculate portfolio risk
router.post('/risk-analysis', auth, async (req, res) => {
  try {
    const portfolio = await Stock.find({ user: req.user.id });
    if (!portfolio || portfolio.length === 0) {
      return res.json({ riskLevel: 'Low', volatility: 0, message: 'Empty portfolio' });
    }
    
    const formattedPortfolio = portfolio.map(stock => ({
      symbol: stock.symbol,
      quantity: stock.quantity
    }));
    
    const response = await fetch(`${AI_SERVICE_URL}/risk-analysis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portfolio: formattedPortfolio })
    });
    
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json(data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to connect to AI service' });
  }
});

// News and Sentiment
router.get('/news/:symbol', auth, async (req, res) => {
  try {
    const response = await fetch(`${AI_SERVICE_URL}/news/${req.params.symbol}`);
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json(data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'AI news service unreachable' });
  }
});

// Smart Insights
router.get('/smart-insights', auth, async (req, res) => {
  try {
    const portfolio = await Stock.find({ user: req.user.id });
    const formattedPortfolio = portfolio.map(s => ({ symbol: s.symbol, quantity: s.quantity }));
    
    const response = await fetch(`${AI_SERVICE_URL}/smart-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portfolio: formattedPortfolio })
    });
    
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json(data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'AI Insights service unreachable' });
  }
});

// AI Chatbot
router.post('/chat', auth, async (req, res) => {
    try {
      const portfolio = await Stock.find({ user: req.user.id });
      const formattedPortfolio = portfolio.map(s => ({ symbol: s.symbol, quantity: s.quantity }));
      
      const response = await fetch(`${AI_SERVICE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            message: req.body.message,
            portfolio: formattedPortfolio 
        })
      });
      
      const data = await response.json();
      if (!response.ok) return res.status(response.status).json(data);
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: 'AI Chat service unreachable' });
    }
});

module.exports = router;
