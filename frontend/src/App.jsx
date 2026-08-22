import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import { getAuthStatus } from './services/api';
import './index.css';

function AppRoutes() {
  const [auth, setAuth] = useState({ loading: true, authenticated: false });

  async function checkAuth() {
    try { const data = await getAuthStatus(); setAuth({ loading: false, authenticated: data.authenticated }); }
    catch { setAuth({ loading: false, authenticated: false }); }
  }

  useEffect(() => { checkAuth(); }, []);
  if (auth.loading) return <div className="app-loading"><div className="spinner" />Checking Salesforce session…</div>;

  return (
    <Routes>
      <Route path="/" element={auth.authenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/login" element={auth.authenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/dashboard" element={auth.authenticated ? <Dashboard onLoggedOut={() => setAuth({ loading: false, authenticated: false })} /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to={auth.authenticated ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}

export default function App() { return <BrowserRouter><AppRoutes /></BrowserRouter>; }
