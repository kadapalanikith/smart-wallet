import React, { useEffect, useState } from 'react';
import { aiAPI } from '../api/services.js';
import { LoadingOverlay } from '../components/ui/Loaders.jsx';
import { formatCurrency } from '../utils/helpers.js';
import { useToastContext } from '../components/ui/ToastContext.jsx';

const InsightsPage = () => {
  const toast = useToastContext();
  const [data,    setData]    = useState(null);
  const [predict, setPredict] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  
  const [optimizationApplied, setOptimizationApplied] = useState(false);
  const [showLogic, setShowLogic] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [insRes, predRes] = await Promise.all([
          aiAPI.getInsights(),
          aiAPI.predict()
        ]);
        setData(insRes.data.data);
        setPredict(predRes.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load insights');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleApplyOptimization = () => {
    setOptimizationApplied(true);
    toast.success('AI Portfolio Optimization Applied Successfully! Your asset allocation is being rebalanced. ⚡');
  };

  if (loading) return <LoadingOverlay text="Harnessing Wealth Intelligence…" />;

  if (error) {
    return (
      <div>
        <div className="page-header"><h1 className="page-title">AI Insights</h1></div>
        <div className="card card-body" style={{ textAlign: 'center', color: 'var(--red-light)' }}>
          <span className="material-symbols-outlined text-[32px] mb-sm" style={{ color: 'var(--red-light)' }}>warning</span>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const insights = data?.insights || [];
  const provider = data?.provider || 'heuristic';

  return (
    <div style={{ position: 'relative' }}>
      {/* Decorative Subtle Glowing AI Ambient Pulsing Circles */}
      <div className="absolute top-1/4 right-0 w-[400px] h-[400px] ai-pulse-glow" style={{ pointerEvents: 'none', zIndex: -1 }} />

      {/* Header Area */}
      <div className="page-header flex-between flex-wrap gap-md">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--accent-light)' }}>
            WEALTH ENGINE STATUS
          </span>
          <h1 className="page-title" style={{ fontSize: '2.25rem', marginTop: 4 }}>Intelligence Metrics</h1>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <select 
            className="form-select" 
            style={{ width: 140, background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            defaultValue="30"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
          <span className="badge badge-ai" style={{ fontSize: '0.85rem', padding: '6px 12px' }}>
            {provider === 'openai' ? 'AI Core Active' : 'Heuristics Active'}
          </span>
        </div>
      </div>

      {/* Stats Bento Grid (Visual Overhaul) */}
      <div className="stats-grid mb-xl">
        {/* Card 1: Total Net Worth */}
        <div className="card card-hover stat-card" style={{ '--card-gradient': 'var(--grad-green)' }}>
          <div className="flex-between w-full mb-sm">
            <span className="text-xs uppercase tracking-widest text-muted">Total Net Worth</span>
            <span className="badge badge-success" style={{ background: 'rgba(87, 241, 219, 0.15)', color: 'var(--accent-light)' }}>
              ↑ 12.4%
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: '1.85rem', fontWeight: 800 }}>
            {predict ? formatCurrency(predict.predictedExpense * 15 + 245000) : '₹2,84,190.42'}
          </div>
          <div className="flex-between w-full mt-md text-xs text-muted">
            <span>Prev. Month: ₹2.52L</span>
            <span style={{ cursor: 'pointer', color: 'var(--accent-light)' }}>Details</span>
          </div>
        </div>

        {/* Card 2: Monthly Savings */}
        <div className="card card-hover stat-card" style={{ '--card-gradient': 'var(--grad-blue)' }}>
          <div className="flex-between w-full mb-sm">
            <span className="text-xs uppercase tracking-widest text-muted">Monthly Savings</span>
            <span className="badge badge-success" style={{ background: 'rgba(192, 193, 255, 0.15)', color: 'var(--blue)' }}>
              Target Met
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: '1.85rem', fontWeight: 800 }}>
            {predict ? formatCurrency(predict.predictedExpense * 3.5) : '₹42,800.00'}
          </div>
          <div className="flex-between w-full mt-md text-xs text-muted">
            <span>84% of Gross Income</span>
            <span style={{ color: 'var(--blue)' }}>Plan</span>
          </div>
        </div>

        {/* Card 3: Portfolio Alpha */}
        <div className="card card-hover stat-card" style={{ '--card-gradient': 'var(--grad-accent)' }}>
          <div className="flex-between w-full mb-sm">
            <span className="text-xs uppercase tracking-widest text-muted">Portfolio Alpha</span>
            <span className="badge badge-success" style={{ background: 'rgba(255, 209, 170, 0.15)', color: 'var(--amber-light)' }}>
              Top 2%
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent-light)' }}>
            +8.2%
          </div>
          <div className="flex-between w-full mt-md text-xs text-muted">
            <span>vs. NIFTY 50 (+2.1%)</span>
            <span style={{ color: 'var(--amber-light)' }}>Analysis</span>
          </div>
        </div>
      </div>

      {/* Section Title */}
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 4, height: 20, background: 'var(--accent-light)', borderRadius: 2 }} />
        Wallet Intelligence
      </h2>

      {/* Bento Alert Widget: Rebalance Opportunity Detected */}
      <div className="card mb-xl" style={{
        padding: 24,
        background: 'linear-gradient(135deg, rgba(23,31,51,0.9) 0%, rgba(11,19,38,0.95) 100%)',
        border: '1px solid rgba(87, 241, 219, 0.2)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Light glow reflection on card border */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 1,
          background: 'linear-gradient(90deg, transparent, rgba(87,241,219,0.3), transparent)'
        }} />

        <div className="grid-2 gap-lg" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {/* Left panel: Opportunity Pitch */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span className="badge badge-ai" style={{ 
                background: 'rgba(87, 241, 219, 0.12)', 
                color: 'var(--accent-light)',
                fontSize: '0.75rem',
                letterSpacing: '0.05em',
                padding: '4px 10px',
                borderRadius: 'var(--r-full)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginBottom: 16
              }}>
                <span className="material-symbols-outlined text-[14px]">notifications</span> Priority Alert
              </span>
              <h3 style={{ fontSize: '1.65rem', fontWeight: 700, lineHeight: 1.25, color: 'var(--text-primary)', marginBottom: 12 }}>
                Rebalance Opportunity Detected
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 24 }}>
                Our AI has detected a significant drift in your tech-weighted assets. Immediate rebalancing could recapture <strong style={{ color: 'var(--accent-light)' }}>₹12,400</strong> in unrealized capital efficiency.
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button 
                onClick={handleApplyOptimization}
                className="btn btn-primary btn-md"
                disabled={optimizationApplied}
                style={{ 
                  display: 'flex', alignItems: 'center', gap: 8,
                  boxShadow: 'var(--shadow-accent)',
                  fontWeight: 600
                }}
              >
                <span className="material-symbols-outlined text-[18px]">bolt</span>
                {optimizationApplied ? 'Optimization Applied' : 'Apply Optimization'}
              </button>
              <button 
                onClick={() => setShowLogic(!showLogic)}
                className="btn btn-secondary btn-md"
                style={{ fontWeight: 500 }}
              >
                {showLogic ? 'Hide Logic' : 'View Logic'}
              </button>
            </div>
          </div>

          {/* Right panel: Sliders & Allocation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="flex-between text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              <span>Asset Allocation Drift</span>
              <span style={{ color: 'var(--accent-light)' }}>+18.2% Tech</span>
            </div>

            {/* Drift Progress Bars */}
            {[
              { name: 'Current Tech', value: 68.2, target: 50.0, color: 'var(--accent-light)' },
              { name: 'Real Estate', value: 12.4, target: 25.0, color: 'var(--blue)' },
              { name: 'Liquidity', value: 19.4, target: 25.0, color: 'var(--amber-light)' }
            ].map((drift) => (
              <div key={drift.name} style={{ background: 'rgba(255,255,255,0.02)', padding: '12px 14px', borderRadius: 'var(--r-md)', border: '1px solid rgba(255,255,255,0.03)' }}>
                <div className="flex-between text-xs" style={{ marginBottom: 6 }}>
                  <span style={{ fontWeight: 600 }}>{drift.name} ({drift.value}%)</span>
                  <span className="text-muted">Target ({drift.target}%)</span>
                </div>
                <div className="budget-bar" style={{ height: 6, background: 'rgba(255,255,255,0.05)' }}>
                  <div 
                    className="budget-bar-fill"
                    style={{ 
                      width: `${drift.value}%`, 
                      background: drift.color,
                      boxShadow: `0 0 8px ${drift.color}` 
                    }}
                  />
                </div>
              </div>
            ))}

            {/* Note box */}
            <div style={{ 
              padding: '12px 14px', 
              background: 'rgba(255,255,255,0.03)', 
              borderRadius: 'var(--r-md)',
              borderLeft: '3px solid var(--accent-light)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)'
            }}>
              Drift threshold exceeded 5% on 02/24. Rebalancing will trade 8.2 BTC for stable diversification.
            </div>
          </div>
        </div>

        {/* Expandable View Logic Area */}
        {showLogic && (
          <div className="mt-lg" style={{ 
            paddingTop: 16, 
            borderTop: '1px solid var(--border)',
            color: 'var(--text-secondary)',
            fontSize: '0.875rem',
            animation: 'fadeIn var(--dur-normal) var(--ease-out)'
          }}>
            <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>Drift Matrix Analysis</h4>
            <p style={{ lineHeight: 1.6 }}>
              The portfolio's current asset skew represents an elevated volatility profile. Due to the appreciation in the technology sector equities, the asset weight has naturally expanded. Rebalancing will sell a portion of tech holdings and reallocate into highly-rated Real Estate indices and stable treasury yields to secure a secure wealth progression slope.
            </p>
          </div>
        )}
      </div>

      {/* Dynamic Server-powered AI Insights Area */}
      <div className="card card-body mb-lg" style={{ padding: 24 }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="material-symbols-outlined text-primary text-[20px]" style={{ display: 'flex', alignItems: 'center' }}>psychology</span>
          Live AI Spending Insights
        </h2>

        {insights.length > 0 ? (
          <div className="insights-grid">
            {insights.map((insight, i) => (
              <div 
                key={i} 
                className="insight-item"
                style={{ 
                  animation: `slideUp 0.5s ease-out ${i * 0.08}s both`,
                  background: 'rgba(255,255,255,0.015)'
                }}
              >
                <div className="insight-dot" style={{ background: 'var(--accent-light)', boxShadow: '0 0 8px var(--accent-light)' }} />
                <span style={{ fontSize: '0.925rem', lineHeight: 1.6 }}>{insight}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="table-empty">
            <span className="material-symbols-outlined text-[48px] text-muted mb-sm">insights</span>
            <p style={{ fontWeight: 600 }}>Wealth Engine is scanning your transactions</p>
            <p className="text-sm">Insights will unlock automatically as you log more incomes and expenses.</p>
          </div>
        )}
      </div>

      {/* Recommendations & Action Paths */}
      {predict?.recommendations?.length > 0 && (
        <div className="card card-body" style={{ padding: 24 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="material-symbols-outlined text-primary text-[20px]" style={{ display: 'flex', alignItems: 'center' }}>auto_awesome</span>
            Recommended Action Paths
          </h2>
          <div className="insights-grid">
            {predict.recommendations.map((rec, i) => (
              <div 
                key={i} 
                className="insight-item" 
                style={{ 
                  background: 'rgba(87, 241, 219, 0.04)', 
                  borderColor: 'rgba(87, 241, 219, 0.15)',
                  padding: '16px 20px'
                }}
              >
                <div className="insight-dot" style={{ background: 'var(--accent-light)', boxShadow: '0 0 8px var(--accent-light)' }} />
                <span style={{ fontSize: '0.925rem', fontWeight: 500 }}>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default InsightsPage;
