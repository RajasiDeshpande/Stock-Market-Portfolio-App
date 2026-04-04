import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, TrendingUp, DollarSign, Activity, Percent } from 'lucide-react';
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import StockModal from '../components/StockModal';
import AIInsights from '../components/AIInsights';
import SmartInsights from '../components/SmartInsights';
import AIChatbot from '../components/AIChatbot';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Dashboard = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [quotes, setQuotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [selectedSymbol, setSelectedSymbol] = useState(null);

  const fetchPortfolio = async () => {
    try {
      const res = await api.get('/portfolio');
      const stocks = res.data;
      setPortfolio(stocks);
      
      if (stocks.length > 0) {
        // Auto-select the first stock for trend prediction if none selected
        setSelectedSymbol(prev => prev || stocks[0].symbol);
        
        const symbols = stocks.map(s => s.symbol).join(',');
        const quotesRes = await api.get(`/portfolio/quotes?symbols=${symbols}`);
        setQuotes(quotesRes.data);
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load real-time portfolio data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
    const interval = setInterval(fetchPortfolio, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleSaveStock = async (stockData) => {
    try {
      if (editingStock) {
        await api.put(`/portfolio/${editingStock._id}`, stockData);
        toast.success(`Updated ${stockData.symbol}`);
      } else {
        await api.post('/portfolio', stockData);
        toast.success(`Added ${stockData.symbol}`);
      }
      setIsModalOpen(false);
      setEditingStock(null);
      fetchPortfolio();
    } catch (err) {
      toast.error('Failed to save stock');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/portfolio/${id}`);
      toast.success('Stock removed successfully');
      fetchPortfolio();
    } catch (err) {
      toast.error('Failed to delete stock');
    }
  };

  let totalCost = 0;
  let totalValue = 0;
  let dayChangeTotal = 0;

  const augmentedPortfolio = portfolio.map(stock => {
    const quote = quotes[stock.symbol] || {};
    const currentPrice = quote.regularMarketPrice || stock.purchasePrice;
    const value = currentPrice * stock.quantity;
    const cost = stock.purchasePrice * stock.quantity;
    const profit = value - cost;
    totalCost += cost;
    totalValue += value;
    if (quote.regularMarketChange) {
      dayChangeTotal += quote.regularMarketChange * stock.quantity;
    }

    return {
      ...stock,
      currentPrice,
      value,
      profit,
      profitPercent: cost > 0 ? (profit / cost) * 100 : 0,
      dayChangePercent: quote.regularMarketChangePercent || 0
    };
  });

  const totalProfit = totalValue - totalCost;
  const totalProfitPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

  const barData = augmentedPortfolio.map(s => ({
    name: s.symbol,
    Value: s.value,
    Cost: s.quantity * s.purchasePrice
  }));

  const historyData = [
    { name: '1M Ago', value: totalCost * 0.95 },
    { name: '2W Ago', value: totalCost * 0.98 },
    { name: '1W Ago', value: totalCost + (totalProfit * 0.4) },
    { name: 'Yesterday', value: totalValue - dayChangeTotal },
    { name: 'Today', value: totalValue },
  ];

  if (loading) return <div className="loader fade-in" style={{ marginTop: '20vh' }}></div>;

  return (
    <div className="dashboard-page fade-in">
      <div className="dashboard-header mb-4">
        <div>
          <h1>Portfolio Analytics</h1>
          <p>Real-time quotes provided by Yahoo Finance</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditingStock(null); setIsModalOpen(true); }}>
          <Plus size={18} /> Add Stock
        </button>
      </div>

      {/* AI Smart Insights Panel */}
      {portfolio.length > 0 && <SmartInsights portfolio={portfolio} />}

      {/* KPI Stats */}
      <div className="stats-grid mb-4">
        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper bg-primary-light">
            <DollarSign className="stat-icon text-primary" />
          </div>
          <div>
            <p className="stat-label">Total Portfolio Value</p>
            <h3 className="stat-value">₹{totalValue.toLocaleString('en-IN', {minimumFractionDigits: 2})}</h3>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper bg-success-light">
            <TrendingUp className="stat-icon text-success" />
          </div>
          <div>
            <p className="stat-label">All-time Profit/Loss</p>
            <h3 className={`stat-value ${totalProfit >= 0 ? 'text-success' : 'text-danger'}`}>
              {totalProfit >= 0 ? '+' : ''}₹{totalProfit.toLocaleString('en-IN', {minimumFractionDigits: 2})}
            </h3>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper bg-danger-light">
            <Percent className="stat-icon text-danger" />
          </div>
          <div>
            <p className="stat-label">Portfolio ROI</p>
            <h3 className={`stat-value ${totalProfitPercent >= 0 ? 'text-success' : 'text-danger'}`}>
              {totalProfitPercent >= 0 ? '+' : ''}{totalProfitPercent.toFixed(2)}%
            </h3>
          </div>
        </div>
      </div>

      {/* AI Insights Section (Trend, Risk, News) */}
      <AIInsights symbol={selectedSymbol} portfolio={portfolio} />

      {/* Chart Grid */}
      <div className="chart-grid mb-4">
        <div className="chart-container glass-panel">
          <h3>Asset Allocation</h3>
          <div style={{ height: '300px', marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="Cost" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Value" fill="#6d28d9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="chart-container glass-panel">
          <h3>Estimated Growth</h3>
          <div style={{ height: '300px', marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="value" stroke="#10b981" fillOpacity={0.2} fill="#10b981" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Portfolio Table */}
      <div className="portfolio-list glass-panel">
        <div className="portfolio-list-header">
           <h3>Your Current Holdings</h3>
           <p className="text-sm text-muted">Click any row to analyze specific stock AI insights.</p>
        </div>
        <div className="table-responsive">
          <table className="portfolio-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Qty</th>
                <th>Cost</th>
                <th>Price</th>
                <th>Day %</th>
                <th>Value</th>
                <th>Return</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {augmentedPortfolio.map(stock => (
                <tr key={stock._id} className={selectedSymbol === stock.symbol ? 'selected-row' : ''} onClick={() => setSelectedSymbol(stock.symbol)}>
                  <td className="font-bold text-primary">{stock.symbol}</td>
                  <td>{stock.quantity}</td>
                  <td>₹{stock.purchasePrice.toFixed(2)}</td>
                  <td>₹{stock.currentPrice.toFixed(2)}</td>
                  <td className={stock.dayChangePercent >= 0 ? 'text-success' : 'text-danger'}>{stock.dayChangePercent.toFixed(2)}%</td>
                  <td>₹{stock.value.toFixed(2)}</td>
                  <td className={stock.profit >= 0 ? 'text-success' : 'text-danger'}>
                    ₹{stock.profit.toFixed(2)} ({stock.profitPercent.toFixed(2)}%)
                  </td>
                  <td>
                    <button className="btn-sm btn-outline" onClick={(e) => { e.stopPropagation(); setEditingStock(stock); setIsModalOpen(true); }}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <StockModal stock={editingStock} onClose={() => setIsModalOpen(false)} onSave={handleSaveStock} />
      )}

      {/* Floating AI Assistant */}
      <AIChatbot portfolio={portfolio} />
    </div>
  );
};

export default Dashboard;
