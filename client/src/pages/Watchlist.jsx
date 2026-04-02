import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Trash2, Search, Plus } from 'lucide-react';
import './Watchlist.css';

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newSymbol, setNewSymbol] = useState('');
  const [newName, setNewName] = useState('');

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      const res = await api.get('/watchlist');
      setWatchlist(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newSymbol || !newName) return;
    try {
      await api.post('/watchlist', { symbol: newSymbol.toUpperCase(), name: newName });
      setNewSymbol('');
      setNewName('');
      fetchWatchlist();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemove = async (id) => {
    try {
      await api.delete(`/watchlist/${id}`);
      setWatchlist(watchlist.filter(item => item._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="loader fade-in" style={{ marginTop: '20vh' }}></div>;

  return (
    <div className="watchlist-page fade-in">
      <div className="watchlist-header mb-4">
        <h1>My Watchlist</h1>
        <p>Track your favorite stocks</p>
      </div>

      <div className="glass-panel p-4 mb-4">
        <form onSubmit={handleAdd} className="add-watchlist-form">
          <input 
            type="text" 
            placeholder="Symbol (e.g. TCS.NS)" 
            className="input-field"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            required
          />
          <input 
            type="text" 
            placeholder="Company Name" 
            className="input-field"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary whitespace-nowrap">
            <Plus size={18} /> Add
          </button>
        </form>
      </div>

      <div className="watchlist-grid">
        {watchlist.length === 0 ? (
          <div className="empty-state glass-panel">
            <Search size={48} className="text-muted mb-2" />
            <h3>No stocks in watchlist</h3>
            <p>Add some stocks to keep an eye on them.</p>
          </div>
        ) : (
          watchlist.map(item => (
            <div key={item._id} className="glass-panel watchlist-card">
              <div className="watchlist-card-header">
                <h3>{item.symbol}</h3>
                <button onClick={() => handleRemove(item._id)} className="btn-icon">
                  <Trash2 size={18} />
                </button>
              </div>
              <p className="company-name">{item.name}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Watchlist;
