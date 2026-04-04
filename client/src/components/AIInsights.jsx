import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Brain, TrendingUp, TrendingDown, Newspaper, AlertTriangle, ShieldCheck } from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area, ReferenceLine 
} from 'recharts';
import NewsSentiment from './NewsSentiment';
import './AIInsights.css';
import toast from 'react-hot-toast';

const AIInsights = ({ symbol, portfolio }) => {
  const [prediction, setPrediction] = useState(null);
  const [risk, setRisk] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('prediction');

  const fetchPrediction = async () => {
    if (!symbol) return;
    setLoading(true);
    setPrediction(null);
    try {
      const res = await api.post('/ai/predict', { symbol });
      if (res.data.error) {
        setPrediction({ error: res.data.error });
      } else {
        setPrediction(res.data);
      }
    } catch (err) {
      console.error(err);
      setPrediction({ error: 'Failed to fetch predictions' });
    } finally {
      setLoading(false);
    }
  };

  const fetchRiskAnalysis = async () => {
    setLoading(true);
    setRisk(null);
    try {
      const res = await api.post('/ai/risk-analysis');
      setRisk(res.data);
    } catch (err) {
      console.error(err);
      setRisk({ error: 'Risk analysis failed' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (symbol) {
      fetchPrediction();
    }
    fetchRiskAnalysis();
  }, [symbol]);

  const combinedData = prediction && !prediction.error ? [
    ...prediction.historical.map(d => ({ ...d, type: 'historical' })),
    ...prediction.forecast.map(d => ({ ...d, type: 'forecast' }))
  ] : [];

  const getSuggestionColor = (suggestion) => {
    switch (suggestion) {
      case 'Buy': return 'text-success';
      case 'Sell': return 'text-danger';
      default: return 'text-warning';
    }
  };

  const getRiskIcon = (level) => {
    if (level === 'High') return <AlertTriangle className="text-danger" />;
    return <ShieldCheck className="text-success" />;
  };

  return (
    <div className="ai-insights-container glass-panel mb-4">
      <div className="ai-header">
        <div className="ai-title">
          <Brain className="ai-brain-icon" />
          <h2>AI Insights</h2>
        </div>
        <div className="ai-tabs">
          <button 
            className={`ai-tab ${activeTab === 'prediction' ? 'active' : ''}`}
            onClick={() => setActiveTab('prediction')}
          >
            Trend Prediction
          </button>
          <button 
            className={`ai-tab ${activeTab === 'risk' ? 'active' : ''}`}
            onClick={() => setActiveTab('risk')}
          >
            Risk Analysis
          </button>
          <button 
            className={`ai-tab ${activeTab === 'news' ? 'active' : ''}`}
            onClick={() => setActiveTab('news')}
          >
            News Sentiment
          </button>
        </div>
      </div>

      <div className="ai-content">
        {activeTab === 'prediction' && (
          prediction && !prediction.error ? (
            <div className="prediction-content">
              <div className="prediction-summary">
                <div className="prediction-stat">
                  <span>Recommendation</span>
                  <h3 className={getSuggestionColor(prediction.suggestion)}>
                    {prediction.suggestion}
                  </h3>
                </div>
                <div className="prediction-stat">
                  <span>Predicted (30d)</span>
                  <h3>₹{prediction.predictedPrice30Days?.toLocaleString()}</h3>
                </div>
                <div className="prediction-stat">
                  <span>Current Trend</span>
                  <div className="trend-badge">
                    {prediction.trend === 'Upward' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {prediction.trend}
                  </div>
                </div>
              </div>

              <div className="prediction-chart">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={combinedData}>
                    <defs>
                      <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary-color)" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="var(--primary-color)" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorPred" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="var(--text-muted)" 
                      fontSize={10}
                      tick={{ fill: 'var(--text-muted)' }}
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      stroke="var(--text-muted)" 
                      fontSize={10} 
                      domain={['auto', 'auto']}
                      tick={{ fill: 'var(--text-muted)' }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px' }}
                      itemStyle={{ color: 'var(--text-light)' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="actual" 
                      stroke="var(--primary-color)" 
                      fillOpacity={1} 
                      fill="url(#colorActual)" 
                      strokeWidth={2}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="predicted" 
                      stroke="#10b981" 
                      strokeDasharray="5 5"
                      fillOpacity={1} 
                      fill="url(#colorPred)" 
                    />
                    {prediction.historical?.length > 0 && (
                      <ReferenceLine x={prediction.historical[prediction.historical.length-1].date} stroke="var(--text-muted)" label="Today" />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : prediction?.error ? (
              <div className="ai-error">
                <AlertTriangle className="text-danger mb-2" size={32} />
                <p>{prediction.error}</p>
              </div>
          ) : (
            <div className="ai-empty">Select a stock from the table to see predictions.</div>
          )
        )}

        {activeTab === 'risk' && (
          risk && !risk.error ? (
            <div className="risk-content">
              <div className="risk-main">
                <div className="risk-level-circle" style={{ borderColor: `var(--${risk.color})` }}>
                  {getRiskIcon(risk.riskLevel)}
                  <h3>{risk.riskLevel}</h3>
                  <p>Risk Profile</p>
                </div>
                <div className="risk-details">
                  <div className="risk-stat">
                    <span>Annualized Volatility</span>
                    <h3>{risk.volatility}%</h3>
                  </div>
                  <div className="risk-message">
                    {risk.riskLevel === 'High' 
                      ? 'Your portfolio is currently high-risk. Consider diversifying into defensive assets.'
                      : 'Your portfolio risk is well-balanced. Good job!'}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="ai-empty">Analyzing portfolio risk...</div>
          )
        )}

        {activeTab === 'news' && (
          <NewsSentiment symbol={symbol} />
        )}
      </div>
    </div>
  );
};

export default AIInsights;
