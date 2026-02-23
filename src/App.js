// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastContainer } from './components/Toast';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import './index.css';

function ProtectedRoute({ children, adminOnly }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.status !== 'admin') return <Navigate to="/dashboard" replace />;
  if (!adminOnly && user.status === 'admin') return <Navigate to="/admin" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={user
          ? <Navigate to={user.status === 'admin' ? '/admin' : '/dashboard'} replace />
          : <LoginPage />}
        />
        <Route path="/dashboard" element={
          <ProtectedRoute adminOnly={false}><UserDashboard /></ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to={user
          ? (user.status === 'admin' ? '/admin' : '/dashboard')
          : '/login'} replace />}
        />
      </Routes>
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={process.env.PUBLIC_URL}>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}