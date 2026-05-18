import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login          from './pages/auth/Login';
import Register       from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

import DriverDashboard    from './pages/driver/DriverDashboard';
import NewAccident        from './pages/driver/NewAccident';
import AccidentDetail     from './pages/driver/AccidentDetail';
import PoliceDashboard    from './pages/police/PoliceDashboard';
import AssessorDashboard  from './pages/assessor/AssessorDashboard';
import InsuranceDashboard from './pages/insurance/InsuranceDashboard';
import AdminDashboard     from './pages/admin/AdminDashboard';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ textAlign: 'center', padding: '40px' }}>Ачааллаж байна...</div>;
  if (!user)   return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" />;
  return children;
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/"                element={<Navigate to="/login" />} />
          <Route path="/login"           element={<Login />} />
          <Route path="/register"        element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="/driver" element={
            <PrivateRoute roles={['driver']}><DriverDashboard /></PrivateRoute>
          } />
          <Route path="/driver/accident/new" element={
            <PrivateRoute roles={['driver']}><NewAccident /></PrivateRoute>
          } />
          <Route path="/driver/accident/:id" element={
            <PrivateRoute roles={['driver']}><AccidentDetail /></PrivateRoute>
          } />

          <Route path="/police" element={
            <PrivateRoute roles={['police']}><PoliceDashboard /></PrivateRoute>
          } />

          <Route path="/assessor" element={
            <PrivateRoute roles={['assessor']}><AssessorDashboard /></PrivateRoute>
          } />

          <Route path="/insurance" element={
            <PrivateRoute roles={['insurance']}><InsuranceDashboard /></PrivateRoute>
          } />

          <Route path="/admin" element={
            <PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;