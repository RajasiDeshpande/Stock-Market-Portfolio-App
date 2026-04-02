import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, TrendingUp, DollarSign, Activity, Percent } from 'lucide-react';
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import StockModal from '../components/StockModal';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Dashboard = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [quotes, setQuotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStock, setEditingStock] = useState(null);

  const fetchPortfolio = async () => {
    try {
      const res = await api.get('/portfolio');
      const stocks = res.data;
      setPortfolio(stocks);
      
      if (stocks.length > 0) {
        const symbols = stocks.map(s => s.symbol).join(',');
        const quotesRes = await api.get(`/portfolio/quotes?symbols=${symbols}`);
        setQuotes(quotesRes.data);
        
        // Subtle alert for major price movers
        const randomStock = stocks[Math.floor(Math.random() * stocks.length)];
        const q = quotesRes.data[randomStock.symbol];
        if (q && q.regularMarketChangePercent) {
          const change = q.regularMarketChangePercent;
          if (Math.abs(change) > 3) {
             toast(
               `${randomStock.symbol} moved ${change > 0 ? '+' : ''}${change.toFixed(2)}% today!`,
               { icon: change > 0 ? '🚀' : '🔻' }
             );
          }
        }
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
    const interval = setInterval(fetchPortfolio, 60000); // 1 minute auto refresh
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
      console.error(err);
      toast.error('Failed to save stock');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/portfolio/${id}`);
      toast.success('Stock removed successfully');
      fetchPortfolio();
    } catch (err) {
      console.error(err);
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
    const profitPercent = cost > 0 ? (profit / cost) * 100 : 0;
    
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
      profitPercent,
      dayChangePercent: quote.regularMarketChangePercent || 0
    };
  });

  const totalProfit = totalValue - totalCost;
  const totalProfitPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

  // Chart Data Preparation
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

      {/* KPI Stats */}
      <div className="stats-grid mb-4">
        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper bg-primary-light">
            <DollarSign className="stat-icon text-primary" />
          </div>
          <div>
            <p className="stat-label">Total Current Value</p>
            <h3 className="stat-value">₹{totalValue.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h3>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper bg-success-light">
            <TrendingUp className="stat-icon text-success" />
          </div>
          <div>
            <p className="stat-label">All-time Profit/Loss</p>
            <h3 className={`stat-value ${totalProfit > 0 ? 'text-success' : totalProfit < 0 ? 'text-danger' : ''}`}>
              {totalProfit >= 0 ? '+' : ''}₹{totalProfit.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </h3>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper bg-danger-light">
            <Percent className="stat-icon text-danger" />
          </div>
          <div>
            <p className="stat-label">Performance ROI</p>
            <h3 className={`stat-value ${totalProfitPercent > 0 ? 'text-success' : totalProfitPercent < 0 ? 'text-danger' : ''}`}>
              {totalProfitPercent >= 0 ? '+' : ''}{totalProfitPercent.toFixed(2)}%
            </h3>
          </div>
        </div>
      </div>

      {/* Advanced Charts Grid */}
      <div className="chart-grid mb-4">
        <div className="chart-container glass-panel">
          <h3>Asset Allocation & Value</h3>
          <div style={{ height: '300px', marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" tickFormatter={(val) => `₹${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-light)' }} 
                  itemStyle={{color: 'var(--text-light)'}} 
                />
                <Legend />
                <Bar dataKey="Cost" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Value" fill="#6d28d9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-container glass-panel">
          <h3>Recent Performance Trend (Est)</h3>
          <div style={{ height: '300px', marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" domain={['auto', 'auto']} tickFormatter={(val) => `₹${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-light)' }} 
                />
                <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="portfolio-list glass-panel">
        <div className="portfolio-list-header">
          <h3>Your Current Holdings</h3>
        </div>
        <div className="table-responsive">
          <table className="portfolio-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Quantity</th>
                <th>Avg. Cost</th>
                <th>Current Price</th>
                <th>Today's Change</th>
                <th>Total Value</th>
                <th>Total Return</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {augmentedPortfolio.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center p-4 text-muted">No stocks tracking. Add one to see real-time data!</td>
                </tr>
              ) : (
                augmentedPortfolio.map(stock => (
                  <tr key={stock._id}>
                    <td className="font-bold text-primary">{stock.symbol}</td>
                    <td>{stock.quantity}</td>
                    <td>₹{stock.purchasePrice.toFixed(2)}</td>
                    <td className="font-bold">₹{stock.currentPrice.toFixed(2)}</td>
                    <td className={stock.dayChangePercent > 0 ? 'text-success' : stock.dayChangePercent < 0 ? 'text-danger' : ''}>
                      {stock.dayChangePercent > 0 ? '+' : ''}{stock.dayChangePercent.toFixed(2)}%
                    </td>
                    <td className="font-bold">₹{stock.value.toFixed(2)}</td>
                    <td className={stock.profit > 0 ? 'text-success' : stock.profit < 0 ? 'text-danger' : ''}>
                      {stock.profit > 0 ? '+' : ''}₹{stock.profit.toFixed(2)} <br/>
                      <span className="text-sm opacity-75">({stock.profitPercent > 0 ? '+' : ''}{stock.profitPercent.toFixed(2)}%)</span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-sm btn-outline" onClick={() => { setEditingStock(stock); setIsModalOpen(true); }}>Edit</button>
                        <button className="btn-sm btn-danger margin-l-2" onClick={() => handleDelete(stock._id)}>Sell</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <StockModal 
          stock={editingStock} 
          onClose={() => { setIsModalOpen(false); setEditingStock(null); }}
          onSave={handleSaveStock}
        />
      )}
    </div>
  );
};

export default Dashboard;
