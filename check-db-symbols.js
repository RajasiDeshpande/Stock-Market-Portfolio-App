const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'server', '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/stock-portfolio';

const StockSchema = new mongoose.Schema({
  symbol: String,
});
const Stock = mongoose.model('Stock', StockSchema);

async function checkSymbols() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    const stocks = await Stock.find({}, 'symbol');
    console.log('Current symbols in DB:', stocks.map(s => s.symbol));
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

checkSymbols();
