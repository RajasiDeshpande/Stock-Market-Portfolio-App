import React, { useContext } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { TrendingUp, Shield, BarChart3, Zap, ArrowRight, Activity, ChevronRight } from 'lucide-react';
import './Landing.css';

const Landing = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="loader fade-in" style={{ marginTop: '20vh' }}></div>;

  // If user is logged in, perhaps show a different hero or direct them to dashboard
  if (user) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <div className="landing-page fade-in">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="badge glass-panel">
            <Zap size={14} className="text-primary" />
            <span>Welcome to the future of investing</span>
          </div>
          <h1 className="hero-title">
            Master your <span className="text-gradient">Financial</span> Future
          </h1>
          <p className="hero-subtitle">
            The most elegant way to track your stock portfolio. Get real-time insights, manage your watchlists, and visualize your wealth in a stunning, modern interface.
          </p>
          <div className="hero-cta">
            <Link to="/signup" className="btn btn-primary btn-lg pulse-glow">
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn btn-outline btn-lg">
              Login to Account
            </Link>
          </div>
        </div>

        {/* Floating Mockups / Graphics */}
        <div className="hero-visuals">
          <div className="floating-card glass-panel card-1">
            <div className="card-header">
              <span className="text-muted text-sm">AAPL</span>
              <Activity className="text-success" size={16} />
            </div>
            <div className="card-body">
              <h3 className="card-price">₹1,250.25</h3>
              <span className="text-success text-sm">+2.4% Today</span>
            </div>
          </div>
          <div className="floating-card glass-panel card-2">
            <div className="card-header">
              <span className="text-muted text-sm">Portfolio Value</span>
              <TrendingUp className="text-primary" size={16} />
            </div>
            <div className="card-body">
              <h3 className="card-price">₹2,45,000.00</h3>
              <div className="mini-chart"></div>
            </div>
          </div>
          <div className="floating-card glass-panel card-3">
            <div className="card-header">
              <span className="text-muted text-sm">TSLA</span>
              <Activity className="text-danger" size={16} />
            </div>
            <div className="card-body">
              <h3 className="card-price">₹1,995.40</h3>
              <span className="text-danger text-sm">-1.2% Today</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="features-header text-center mb-4">
          <h2>Premium Features for Modern Investors</h2>
          <p className="text-muted">Everything you need to stay ahead of the market, beautifully packaged.</p>
        </div>
        <div className="features-grid">
          <div className="feature-card glass-panel interactive-hover">
            <div className="feature-icon-wrapper bg-primary-light">
              <BarChart3 className="text-primary" size={28} />
            </div>
            <h3>Advanced Analytics</h3>
            <p className="text-muted">Visualize your portfolio's performance over time with beautifully rendered interactive charts.</p>
            <Link to="/signup" className="feature-link">Learn more <ChevronRight size={16}/></Link>
          </div>
          <div className="feature-card glass-panel interactive-hover">
            <div className="feature-icon-wrapper bg-success-light">
              <TrendingUp className="text-success" size={28} />
            </div>
            <h3>Real-time Watchlists</h3>
            <p className="text-muted">Keep a close eye on your favorite companies. Add and remove stocks instantly to monitor price action.</p>
            <Link to="/signup" className="feature-link text-success">Learn more <ChevronRight size={16}/></Link>
          </div>
          <div className="feature-card glass-panel interactive-hover">
            <div className="feature-icon-wrapper bg-danger-light">
              <Shield className="text-danger" size={28} />
            </div>
            <h3>Secure Encrypted Data</h3>
            <p className="text-muted">Your financial data is protected uses industry-leading JWT authentication and bcrypt hashing.</p>
            <Link to="/signup" className="feature-link text-danger">Learn more <ChevronRight size={16}/></Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
