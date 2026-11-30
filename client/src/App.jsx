import { Link, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="OpenShelf home">
            <span className="brand-mark">O</span>
            <span>open<span className="brand-light">shelf</span></span>
          </Link>
          <span className="header-note">YOUR NEXT CHAPTER STARTS HERE</span>
          <Link className="header-link" to="/">Explore books <span aria-hidden="true">↗</span></Link>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <span className="footer-brand">openshelf.</span>
        <span>A little more knowledge, one page at a time.</span>
      </footer>
    </div>
  );
}