import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import './StockModal.css';

const StockModal = ({ stock, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    symbol: '',
    name: '',
    quantity: '',
    purchasePrice: ''
  });

  useEffect(() => {
    if (stock) {
      setFormData({
        symbol: stock.symbol,
        name: stock.name,
        quantity: stock.quantity,
        purchasePrice: stock.purchasePrice
      });
    }
  }, [stock]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      symbol: formData.symbol.toUpperCase(),
      name: formData.name,
      quantity: Number(formData.quantity),
      purchasePrice: Number(formData.purchasePrice)
    });
  };

  return (
    <div className="modal-overlay fade-in">
      <div className="modal-content glass-panel">
        <div className="modal-header">
          <h2>{stock ? 'Edit Stock' : 'Add Stock'}</h2>
          <button className="btn-icon" onClick={onClose}><X size={24} /></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Ticker Symbol</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. RELIANCE.NS"
              value={formData.symbol}
              onChange={(e) => setFormData({...formData, symbol: e.target.value})}
              required
              disabled={!!stock} // Don't allow changing symbol if editing
            />
          </div>
          <div className="form-group">
            <label>Company Name</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. Reliance Industries"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Quantity</label>
              <input 
                type="number" 
                step="any"
                min="0"
                className="input-field" 
                placeholder="0"
                value={formData.quantity}
                onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Avg. Price (₹)</label>
              <input 
                type="number" 
                step="any"
                min="0"
                className="input-field" 
                placeholder="0.00"
                value={formData.purchasePrice}
                onChange={(e) => setFormData({...formData, purchasePrice: e.target.value})}
                required
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{stock ? 'Save Changes' : 'Add to Portfolio'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StockModal;
