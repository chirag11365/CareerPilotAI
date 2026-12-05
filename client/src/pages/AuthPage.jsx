import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { authApi } from '../api/queries.js';
import { useAuthStore } from '../store/authStore.js';

export function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);
  const token = useAuthStore((s) => s.token);
  const navigate = useNavigate();
  if (token) return <Navigate to="/" replace />;
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try { const result = await (isRegister ? authApi.register : authApi.login)(Object.fromEntries(form)); setSession(result); navigate('/'); }
    catch (e) { setError(e.response?.data?.message || 'Could not connect to CareerPilot API'); }
    finally { setBusy(false); }
  }
  return <main className="auth-wrap"><form className="card auth-card" onSubmit={submit}>
    <div className="eyebrow">CAREERPILOT AI</div><h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1><p className="muted">Your internship search, organized around your experience.</p>
    {isRegister && <label>Full name<input name="name" autoComplete="name" required /></label>}
    <label>Email<input name="email" type="email" autoComplete="email" required /></label>
    <label>Password<input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} minLength="8" required /></label>
    {error && <p className="error">{error}</p>}<button className="button" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</button>
    <p className="muted">{isRegister ? 'Already have an account?' : 'New to CareerPilot?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create account'}</Link></p>
  </form></main>;
}
