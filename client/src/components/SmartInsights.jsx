import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Lightbulb, Info, AlertTriangle, CheckCircle, Zap } from 'lucide-react';
import './SmartInsights.css';

const SmartInsights = ({ portfolio }) => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    try {
      const res = await api.get('/ai/smart-insights');
      setInsights(res.data.insights || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [portfolio]);

  if (loading) return <div className="insights-loader">Analyzing portfolio health...</div>;

  return (
    <div className="smart-insights-grid mb-4">
      {insights.map((insight, idx) => (
        <div key={idx} className={`insight-card glass-panel border-impact-${insight.impact.toLowerCase()}`}>
          <div className="insight-icon-wrapper">
             {insight.type === 'diversification' ? <Zap className="text-primary" /> : <Lightbulb className="text-warning" />}
          </div>
          <div className="insight-body">
            <div className="insight-header">
              <span className={`impact-badge impact-${insight.impact.toLowerCase()}`}>
                {insight.impact}
              </span>
              <span className="insight-tag">{insight.type}</span>
            </div>
            <p className="insight-text">{insight.text}</p>
          </div>
        </div>
      ))}
      {insights.length === 0 && !loading && (
         <div className="insight-card glass-panel empty-insight">
            <Info className="text-muted" />
            <p>Your portfolio looks good! No major issues detected.</p>
         </div>
      )}
    </div>
  );
};

export default SmartInsights;
