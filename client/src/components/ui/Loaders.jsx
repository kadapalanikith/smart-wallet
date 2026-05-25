import React from 'react';

export const Spinner = ({ size = 'sm', className = '' }) => (
  <div className={`spinner${size === 'lg' ? ' spinner-lg' : ''} ${className}`} role="status" aria-label="Loading" />
);

export const LoadingOverlay = ({ text = 'Loading…' }) => (
  <div className="loading-overlay flex-col gap-md">
    <Spinner size="lg" />
    <p className="text-muted text-sm">{text}</p>
  </div>
);

export const SkeletonBlock = ({ height = 20, width = '100%', className = '' }) => (
  <div
    className={`skeleton ${className}`}
    style={{ height, width }}
    role="presentation"
  />
);

export const SkeletonCard = () => (
  <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    <SkeletonBlock height={14} width="40%" />
    <SkeletonBlock height={32} width="60%" />
    <SkeletonBlock height={12} width="30%" />
  </div>
);
