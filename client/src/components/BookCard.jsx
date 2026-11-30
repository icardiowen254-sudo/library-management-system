import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const cover = book.coverImage;
  const genreName = book.genre?.name || 'Library pick';

  return (
    <article className="book-card">
      <Link className="book-cover-link" to={`/books/${book.id}`} aria-label={`View ${book.title} by ${book.author}`}>
        <div className="book-cover">
          {cover ? (
            <img src={cover} alt={`Cover of ${book.title}`} loading="lazy" />
          ) : (
            <div className="cover-placeholder">
              <span className="cover-symbol">✳</span>
              <span className="cover-title">{book.title}</span>
              <span className="cover-author">{book.author}</span>
            </div>
          )}
        </div>
      </Link>
      <div className="book-card-info">
        <span className="book-genre">{genreName}</span>
        <h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>
        <p className="book-author">by {book.author}</p>
        <div className="book-card-bottom">
          <span className={book.availableCopies > 0 ? 'availability available' : 'availability unavailable'}>
            <span />{book.availableCopies > 0 ? 'Available' : 'Currently borrowed'}
          </span>
          <Link className="card-arrow" to={`/books/${book.id}`} aria-label={`Details for ${book.title}`}>↗</Link>
        </div>
      </div>
    </article>
  );
}