import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function BookDetail() {
  const { id } = useParams();
  const { addBook, removeBook, hasBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function fetchBook() {
      setLoading(true); setError('');
      try {
        const response = await fetch(`${API_URL}/books/${encodeURIComponent(id)}`, { signal: controller.signal });
        if (!response.ok) {
          if (response.status === 404) throw new Error('This book could not be found in the catalogue.');
          throw new Error(`Unable to load this book (HTTP ${response.status}).`);
        }
        setBook(await response.json());
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') setError(fetchError.message || 'Something went wrong.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    fetchBook();
    return () => controller.abort();
  }, [id]);

  if (loading) return <div className="detail-state"><div className="detail-loading-cover shimmer" /><p>Finding the book...</p></div>;
  if (error) return <div className="detail-state"><span className="state-icon">!</span><h2>Book unavailable</h2><p>{error}</p><Link className="back-link" to="/">← Back to the collection</Link></div>;
  if (!book) return null;

  const saved = hasBook(book.id);
  const published = book.publishedAt ? new Date(book.publishedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'Not listed';
  return (
    <div className="page-container detail-page">
      <Link className="back-link" to="/">← Back to the collection</Link>
      <section className="detail-layout">
        <div className="detail-cover-wrap">
          {book.coverImage ? <img className="detail-cover" src={book.coverImage} alt={`Cover of ${book.title}`} /> : <div className="detail-cover cover-placeholder"><span className="cover-symbol">✳</span><span className="cover-title">{book.title}</span><span className="cover-author">{book.author}</span></div>}
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{book.genre?.name || 'FROM THE COLLECTION'}</p>
          <h1>{book.title}</h1>
          <p className="detail-author">Written by <strong>{book.author}</strong></p>
          <div className="detail-rule" />
          <p className="detail-description">{book.description || 'There is no description available for this title yet. Explore the details below and discover it for yourself.'}</p>
          <dl className="book-metadata">
            <div><dt>ISBN</dt><dd>{book.isbn || 'Not listed'}</dd></div><div><dt>Published</dt><dd>{published}</dd></div><div><dt>Genre</dt><dd>{book.genre?.name || 'Not listed'}</dd></div><div><dt>Total copies</dt><dd>{book.totalCopies ?? 'Not listed'}</dd></div>
          </dl>
          <div className="detail-availability"><span className={book.availableCopies > 0 ? 'availability available' : 'availability unavailable'}><span />{book.availableCopies > 0 ? `${book.availableCopies} copy/copies available` : 'No copies currently available'}</span></div>
          <button className="primary-button detail-save" onClick={() => saved ? removeBook(book.id) : addBook(book)}>{saved ? 'Remove from reading list' : 'Add to reading list'}</button>
        </div>
      </section>
    </div>
  );
}
