import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import VoterDashboard from './pages/VoterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ObserverDashboard from './pages/ObserverDashboard';
import './index.css';

function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/" element={user ? <Navigate to={`/${user.role.toLowerCase()}`} replace /> : <LoginPage />} />

        <Route path="/voter" element={
          <ProtectedRoute role="VOTER"><VoterDashboard /></ProtectedRoute>
        } />
        <Route path="/voter/vote" element={
          <ProtectedRoute role="VOTER"><VoterDashboard /></ProtectedRoute>
        } />

        <Route path="/admin" element={
          <ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/admin/create" element={
          <ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>
        } />

        <Route path="/observer" element={
          <ProtectedRoute role="OBSERVER"><ObserverDashboard /></ProtectedRoute>
        } />
        <Route path="/observer/audit" element={
          <ProtectedRoute role="OBSERVER"><ObserverDashboard /></ProtectedRoute>
        } />
        <Route path="/observer/blockchain" element={
          <ProtectedRoute role="OBSERVER"><ObserverDashboard /></ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
