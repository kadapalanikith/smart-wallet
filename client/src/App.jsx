import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './store/store.js';
import { ToastProvider } from './components/ui/ToastContext.jsx';
import PrivateRoute from './components/auth/PrivateRoute.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import { LoadingOverlay } from './components/ui/Loaders.jsx';

// Lazy load pages for code splitting
const LoginPage        = lazy(() => import('./pages/auth/LoginPage.jsx'));
const SignupPage       = lazy(() => import('./pages/auth/SignupPage.jsx'));
const DashboardPage    = lazy(() => import('./pages/DashboardPage.jsx'));
const TransactionsPage = lazy(() => import('./pages/TransactionsPage.jsx'));
const BudgetPage       = lazy(() => import('./pages/BudgetPage.jsx'));
const InsightsPage     = lazy(() => import('./pages/InsightsPage.jsx'));
const ReportsPage      = lazy(() => import('./pages/ReportsPage.jsx'));
const ProfilePage      = lazy(() => import('./pages/auth/ProfilePage.jsx'));

const PageLoader = () => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <LoadingOverlay text="Loading…" />
  </div>
);

const App = () => (
  <Provider store={store}>
    <ToastProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public routes */}
            <Route path="/login"  element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Protected routes */}
            <Route
              element={
                <PrivateRoute>
                  <AppLayout />
                </PrivateRoute>
              }
            >
              <Route index          element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard"    element={<DashboardPage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/budget"       element={<BudgetPage />} />
              <Route path="/insights"     element={<InsightsPage />} />
              <Route path="/reports"      element={<ReportsPage />} />
              <Route path="/profile"      element={<ProfilePage />} />
            </Route>

            {/* 404 fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  </Provider>
);

export default App;
