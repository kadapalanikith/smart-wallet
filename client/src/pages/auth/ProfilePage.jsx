import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile } from '../../store/slices/authSlice.js';
import { authAPI } from '../../api/services.js';
import { useToastContext } from '../../components/ui/ToastContext.jsx';
import { Spinner } from '../../components/ui/Loaders.jsx';
import { getInitials } from '../../utils/helpers.js';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const toast    = useToastContext();
  const { user, loading } = useSelector((s) => s.auth);

  const [profile, setProfile] = useState({ name: '', email: '' });
  const [pwd, setPwd]         = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [stats, setStats]     = useState(null);
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    if (user) setProfile({ name: user.name || '', email: user.email || '' });
  }, [user]);

  useEffect(() => {
    authAPI.getStats()
      .then(({ data }) => setStats(data.data))
      .catch(() => {});
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profile.name.trim() || !profile.email) {
      toast.error('Name and email are required');
      return;
    }
    const result = await dispatch(updateProfile(profile));
    if (updateProfile.fulfilled.match(result)) {
      toast.success('Profile updated ✅');
    } else {
      toast.error(result.payload || 'Update failed');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!pwd.currentPassword || !pwd.newPassword) {
      toast.error('Please fill in all password fields');
      return;
    }
    if (pwd.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (pwd.newPassword !== pwd.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    try {
      setPwdLoading(true);
      await authAPI.changePassword({ currentPassword: pwd.currentPassword, newPassword: pwd.newPassword });
      toast.success('Password changed successfully ✅');
      setPwd({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Account Settings</h1>
        <p className="page-subtitle">Manage your profile and security preferences</p>
      </div>

      <div className="grid-2">
        {/* Profile Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Avatar Section */}
          <div className="card card-body" style={{ textAlign: 'center' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%', background: 'var(--grad-accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px', fontSize: '2rem', fontWeight: 700,
              color: 'white', boxShadow: 'var(--shadow-accent)'
            }}>
              {getInitials(user?.name || 'U')}
            </div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{user?.name}</div>
            <div className="text-sm text-muted">{user?.email}</div>
          </div>

          {/* Account Stats */}
          {stats && (
            <div className="card card-body">
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>
                Account Overview
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'Total Transactions', value: stats.transactionCount, icon: '💳' },
                  { label: 'Total Income',        value: `₹${Math.round(stats.totalIncome).toLocaleString('en-IN')}`,  icon: '💰' },
                  { label: 'Total Expenses',      value: `₹${Math.round(stats.totalExpense).toLocaleString('en-IN')}`, icon: '💸' },
                  { label: 'Net Savings',         value: `₹${Math.round(stats.savings).toLocaleString('en-IN')}`,     icon: '🏦' }
                ].map((item) => (
                  <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                    <span className="text-sm text-muted">{item.icon} {item.label}</span>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Edit Profile */}
          <div className="card card-body">
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>
              Edit Profile
            </h3>
            <form onSubmit={handleProfileSave}>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  required
                  id="profile-name-input"
                />
              </div>
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={profile.email}
                  onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                  required
                  id="profile-email-input"
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-md"
                disabled={loading}
                id="save-profile-btn"
              >
                {loading ? <><Spinner /> Saving…</> : 'Save Changes'}
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="card card-body">
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>
              Change Password
            </h3>
            <form onSubmit={handlePasswordChange}>
              {[
                { key: 'currentPassword', label: 'Current Password', id: 'current-pwd-input' },
                { key: 'newPassword',     label: 'New Password',     id: 'new-pwd-input' },
                { key: 'confirm',         label: 'Confirm New Password', id: 'confirm-pwd-input' }
              ].map((field) => (
                <div key={field.key} className="form-group" style={{ marginBottom: 16 }}>
                  <label className="form-label">{field.label}</label>
                  <input
                    id={field.id}
                    type="password"
                    className="form-input"
                    placeholder="••••••••"
                    value={pwd[field.key]}
                    onChange={(e) => setPwd((p) => ({ ...p, [field.key]: e.target.value }))}
                    autoComplete="off"
                  />
                </div>
              ))}
              <button
                type="submit"
                className="btn btn-secondary btn-md"
                disabled={pwdLoading}
                id="change-pwd-btn"
              >
                {pwdLoading ? <><Spinner /> Changing…</> : '🔐 Change Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
