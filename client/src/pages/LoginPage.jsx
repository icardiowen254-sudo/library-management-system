import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Unable to sign in. Check your details and try again.');
      if (!payload.accessToken) throw new Error('The server did not return an access token.');
      localStorage.setItem('openshelf_token', payload.accessToken);
      if (payload.user) localStorage.setItem('openshelf_user', JSON.stringify(payload.user));
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not connect to the library server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container form-page">
      <section className="form-card">
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in to <em>OpenShelf.</em></h1>
        <p className="form-intro">Sign in to send borrowing requests and reserve a library space.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form onSubmit={submit}>
          <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={update} required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" minLength="8" value={form.password} onChange={update} required /></label>
          <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="form-switch">New to OpenShelf? <Link to="/register">Create an account</Link></p>
      </section>
    </div>
  );
}
