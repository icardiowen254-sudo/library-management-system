import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(Array.isArray(payload.message) ? payload.message.join(' ') : payload.message || 'Unable to create your account.');
      if (!payload.accessToken) throw new Error('The server did not return an access token.');
      localStorage.setItem('openshelf_token', payload.accessToken);
      if (payload.user) localStorage.setItem('openshelf_user', JSON.stringify(payload.user));
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not connect to the library server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container form-page">
      <section className="form-card">
        <p className="eyebrow">JOIN THE COMMUNITY</p>
        <h1>Create your <em>account.</em></h1>
        <p className="form-intro">A free account lets you request books and reserve study spaces.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form onSubmit={submit}>
          <label>Full name<input name="name" type="text" autoComplete="name" maxLength="100" value={form.name} onChange={update} required /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={update} required /></label>
          <label>Password<input name="password" type="password" autoComplete="new-password" minLength="8" value={form.password} onChange={update} required /></label>
          <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="form-switch">Already registered? <Link to="/login">Sign in</Link></p>
      </section>
    </div>
  );
}
