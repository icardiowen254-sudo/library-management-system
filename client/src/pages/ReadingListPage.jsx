import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();
  const navigate = useNavigate();

  async function requestBorrowing() {
    const token = localStorage.getItem('openshelf_token');
    if (!token) {
      navigate('/login', { state: { from: { pathname: '/reading-list' } } });
      return;
    }
    try {
      const response = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ bookIds: books.map((book) => book.id) }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Borrow request could not be submitted. The borrowing API may not be available yet.');
      window.alert('Your borrowing request has been submitted.');
      clearList();
    } catch (error) {
      window.alert(error.message || 'Could not submit your borrowing request.');
    }
  }

  return (
    <div className="page-container detail-page">
      <p className="eyebrow">YOUR PERSONAL SHELF</p>
      <div className="section-heading"><div><h2>Reading list<span>.</span></h2><p className="form-intro">{books.length} saved title{books.length === 1 ? '' : 's'}</p></div>{books.length > 0 && <button className="text-button" onClick={clearList}>Clear list</button>}</div>
      {books.length === 0 ? <div className="state-panel"><span className="state-icon">＋</span><h3>Your list is waiting</h3><p>Add books from the catalogue and they will appear here.</p><Link className="text-button" to="/">Explore the collection</Link></div> : (
        <>
          <div className="reading-list">
            {books.map((book) => <article className="reading-list-item" key={book.id}>
              <div className="reading-list-cover">{book.coverImage ? <img src={book.coverImage} alt="" /> : <span>{book.title}</span>}</div>
              <div className="reading-list-copy"><span className="book-genre">{book.genre?.name || 'Library pick'}</span><h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3><p className="book-author">by {book.author}</p></div>
              <button className="remove-button" onClick={() => removeBook(book.id)} aria-label={`Remove ${book.title}`}>Remove</button>
            </article>)}
          </div>
          <button className="primary-button borrow-button" onClick={requestBorrowing}>Request these books</button>
          {!localStorage.getItem('openshelf_token') && <p className="booking-footnote">You will be asked to sign in before submitting your request.</p>}
        </>
      )}
    </div>
  );
}
