import { useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function loadGenres() {
      try {
        const response = await fetch(`${API_URL}/genres`, { signal: controller.signal });
        if (!response.ok) throw new Error('Could not load genres.');
        const payload = await response.json();
        setGenres(Array.isArray(payload) ? payload : payload.data || []);
      } catch (error) {
        if (error.name !== 'AbortError') setGenreError(error.message || 'Could not load genres.');
      }
    }
    loadGenres();
    return () => controller.abort();
  }, []);

  return (
    <div className="page-container">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> THE LIBRARY, REIMAGINED</p>
          <h1>Find your next<br /><em>great read.</em></h1>
          <p className="hero-description">Stories to get lost in. Ideas to grow with. Explore the collection and find the book that speaks to you.</p>
          <div className="hero-stats">
            <div><strong>01</strong><span>Explore</span></div>
            <div><strong>02</strong><span>Discover</span></div>
            <div><strong>03</strong><span>Read</span></div>
          </div>
        </div>
        <div className="hero-art" aria-label="Decorative illustration of books">
          <div className="sun-disc" />
          <div className="art-book art-book-one"><span>THE ART OF<br />KNOWING</span></div>
          <div className="art-book art-book-two"><span>WILD<br />THOUGHTS</span></div>
          <div className="art-book art-book-three"><span>THE<br />JOURNEY</span></div>
          <div className="art-caption">A WORLD<br />BETWEEN COVERS</div>
        </div>
      </section>

      <section className="catalog-section" aria-labelledby="catalog-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A WORLD OF STORIES</p>
            <h2 id="catalog-heading">The collection<span>.</span></h2>
          </div>
          <p className="section-aside">A good book is waiting<br />to find its way to you.</p>
        </div>

        <div className="catalog-tools">
          <SearchBar onSearch={setSearch} />
          <label className="genre-select-wrap">
            <span className="sr-only">Filter by genre</span>
            <select value={genreId} onChange={(event) => setGenreId(event.target.value)} aria-label="Filter by genre">
              <option value="">All genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>{genre.name}</option>
              ))}
            </select>
            <span className="select-chevron" aria-hidden="true">⌄</span>
          </label>
        </div>
        {genreError && <p className="inline-notice">Genre options could not be loaded. You can still browse all books.</p>}
        <BookGrid genreId={genreId} search={search} />
      </section>
    </div>
  );
}