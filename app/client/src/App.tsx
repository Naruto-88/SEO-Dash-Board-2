import { Route, Routes, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import AuthCallback from './pages/AuthCallback';
import NotConnected from './pages/NotConnected';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/not-connected" element={<NotConnected />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

