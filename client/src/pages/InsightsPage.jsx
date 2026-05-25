import React, { useEffect, useState } from 'react';
import { aiAPI } from '../api/services.js';
import { LoadingOverlay } from '../components/ui/Loaders.jsx';
import { formatCurrency } from '../utils/helpers.js';

const InsightsPage = () => {
  const [data,    setData]    = useState(null);
  const [predict, setPredict] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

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

  if (loading) return <LoadingOverlay text="Generating AI insights…" />;

  if (error) {
    return (
      <div>
        <div className="page-header"><h1 className="page-title">AI Insights</h1></div>
        <div className="card card-body" style={{ textAlign: 'center', color: 'var(--red-light)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 12 }}>⚠️</div>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const insights = data?.insights || [];
  const provider = data?.provider || 'heuristic';

  return (
    <div>
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">AI Insights</h1>
          <p className="page-subtitle">
            Powered by {provider === 'openai' ? '🤖 OpenAI GPT' : '📊 Smart Heuristics'}
          </p>
        </div>
        <span className="badge badge-ai">
          {provider === 'openai' ? '✨ AI' : '📈 Analytics'}
        </span>
      </div>

      {/* Prediction Card */}
      {predict && (
        <div className="card card-body mb-lg" style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.1) 0%, rgba(79,70,229,0.08) 100%)',
          border: '1px solid rgba(124,58,237,0.25)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ fontSize: '2rem' }}>🔮</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                Predicted Expense Next Month
              </div>
              <div className="text-sm text-muted">Based on your spending history</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-light)' }}>
                {formatCurrency(predict.predictedExpense)}
              </div>
              <div className="text-sm text-muted">Predicted Spend</div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--green-light)' }}>
                {predict.confidence}%
              </div>
              <div className="text-sm text-muted">Confidence</div>
            </div>
            {predict.budgetRisk && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', background: 'var(--red-glow)', borderRadius: 'var(--r-md)', border: '1px solid rgba(239,68,68,0.3)' }}>
                <span>⚠️</span>
                <span style={{ color: 'var(--red-light)', fontWeight: 600, fontSize: '0.875rem' }}>
                  Predicted to exceed budget
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Insights Grid */}
      <div className="card card-body mb-lg">
        <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>
          💡 Personalised Insights
        </h2>
        {insights.length > 0 ? (
          <div className="insights-grid">
            {insights.map((insight, i) => (
              <div key={i} className="insight-item">
                <div className="insight-dot" />
                <span>{insight}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="table-empty">
            <div className="empty-icon">🤖</div>
            <p>Add more transactions to unlock personalized insights</p>
          </div>
        )}
      </div>

      {/* Recommendations */}
      {predict?.recommendations?.length > 0 && (
        <div className="card card-body">
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>
            🎯 Recommendations
          </h2>
          <div className="insights-grid">
            {predict.recommendations.map((rec, i) => (
              <div key={i} className="insight-item" style={{ background: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.2)' }}>
                <div className="insight-dot" style={{ background: 'var(--green-light)', boxShadow: '0 0 8px var(--green-glow)' }} />
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default InsightsPage;
