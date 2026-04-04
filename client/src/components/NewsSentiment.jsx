import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Newspaper, ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import './NewsSentiment.css';

const NewsSentiment = ({ symbol }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchNews = async () => {
    if (!symbol) return;
    setLoading(true);
    try {
      const res = await api.get(`/ai/news/${symbol}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [symbol]);

  if (!symbol) return null;
  if (loading) return <div className="news-loader">Analyzing market news...</div>;

  return (
    <div className="news-sentiment-container glass-panel">
      <div className="news-header">
        <div className="news-title">
          <Newspaper size={20} className="text-primary" />
          <h3>News & Sentiment: {symbol}</h3>
        </div>
        {data?.overallSentiment && (
          <div className={`sentiment-badge sentiment-${data.overallSentiment.toLowerCase()}`}>
            {data.overallSentiment === 'Positive' ? <TrendingUp size={14} /> : 
             data.overallSentiment === 'Negative' ? <TrendingDown size={14} /> : <Minus size={14} />}
            {data.overallSentiment}
          </div>
        )}
      </div>

      <div className="news-list">
        {data?.items?.map((news, idx) => (
          <a key={idx} href={news.link} target="_blank" rel="noopener noreferrer" className="news-item">
            <div className="news-item-content">
               <span className={`news-sentiment-dot dot-${news.sentiment.toLowerCase()}`}></span>
               <p className="news-headline">{news.title}</p>
            </div>
            <div className="news-meta">
               <span className="news-publisher">{news.publisher}</span>
               <ExternalLink size={12} className="news-external" />
            </div>
          </a>
        ))}
        {(!data?.items || data.items.length === 0) && (
           <p className="no-news">No recent news headlines available for this ticker.</p>
        )}
      </div>
    </div>
  );
};

export default NewsSentiment;
