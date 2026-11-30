import { useEffect, useState } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

function BookSkeleton() {
  return (
    <div className="book-skeleton" aria-hidden="true">
      <div className="skeleton-cover shimmer" />
      <div className="skeleton-line shimmer" />
      <div className="skeleton-line short shimmer" />
      <div className="skeleton-line tiny shimmer" />
    </div>
  );
}

export default function BookGrid({ genreId = '', search = '' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function fetchBooks() {
      setLoading(true);
      setError('');
      const params = new URLSearchParams();
      if (genreId) params.set('genreId', genreId);
      if (search) params.set('search', search);

      try {
        const query = params.toString();
        const response = await fetch(`${API_URL}/books${query ? `?${query}` : ''}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Unable to load books (HTTP ${response.status}).`);
        const payload = await response.json();
        setBooks(Array.isArray(payload) ? payload : payload.data || []);
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Something went wrong while loading the books.');
          setBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [genreId, search]);

  if (loading) {
    return (
      <div className="book-grid" aria-label="Loading books" aria-busy="true">
        {Array.from({ length: 8 }, (_, index) => <BookSkeleton key={index} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-panel error-panel" role="alert">
        <span className="state-icon">!</span>
        <h3>We couldn't load the collection.</h3>
        <p>{error} Check that the library API is running, then try again.</p>
        <button className="text-button" onClick={() => window.location.reload()}>Try again ↗</button>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="state-panel empty-panel">
        <span className="state-icon">⌕</span>
        <h3>No books found.</h3>
        <p>Try another title, author, or genre. Your next read might be just around the corner.</p>
      </div>
    );
  }

  return (
    <>
      <div className="results-line"><span>{books.length} {books.length === 1 ? 'BOOK' : 'BOOKS'}</span><span>CURATED FOR THE CURIOUS</span></div>
      <div className="book-grid">
        {books.map((book) => <BookCard key={book.id} book={book} />)}
      </div>
    </>
  );
}