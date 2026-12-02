import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function BorrowRequestPage() {
  const { books, clearList } = useReadingList();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function submit() {
    if (!books.length) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('openshelf_token')}` },
        body: JSON.stringify({ bookIds: books.map((book) => book.id) }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Borrow request could not be submitted. The borrowing API may not be available yet.');
      clearList();
      navigate('/reading-list', { replace: true, state: { notice: 'Your borrowing request was submitted.' } });
    } catch (err) {
      setError(err.message || 'Could not submit your borrowing request.');
    } finally {
      setLoading(false);
    }
  }

  return <div className="page-container detail-page">
    <Link className="back-link" to="/reading-list">← Back to reading list</Link>
    <section className="form-card">
      <p className="eyebrow">BORROW FROM THE LIBRARY</p>
      <h1>Confirm your <em>request.</em></h1>
      <p className="form-intro">You are requesting {books.length} book{books.length === 1 ? '' : 's'}.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {books.length === 0 ? <div className="state-panel"><h3>No books selected</h3><p>Add books to your reading list before submitting a borrowing request.</p><Link className="text-button" to="/">Explore books</Link></div> : <>
        <ul className="borrow-summary">{books.map((book) => <li key={book.id}><strong>{book.title}</strong><span>by {book.author}</span></li>)}</ul>
        <button className="primary-button" onClick={submit} disabled={loading}>{loading ? 'Submitting…' : 'Submit borrowing request'}</button>
      </>}
    </section>
  </div>;
}
