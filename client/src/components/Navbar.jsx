import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { count } = useReadingList();
  const navigate = useNavigate();
  const token = localStorage.getItem('openshelf_token');
  let currentUser = null;
  try { currentUser = JSON.parse(localStorage.getItem('openshelf_user') || 'null'); } catch { currentUser = null; }
  let user = null;
  try { user = JSON.parse(localStorage.getItem('openshelf_user') || 'null'); } catch { user = null; }

  function logout() {
    localStorage.removeItem('openshelf_token');
    localStorage.removeItem('openshelf_user');
    navigate('/');
    window.location.reload();
  }

  return (
    <header className="site-header">
      <nav className="header-inner" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="OpenShelf home"><span className="brand-mark">O</span><span>open<span className="brand-light">shelf</span></span></Link>
        <span className="header-note">YOUR NEXT CHAPTER STARTS HERE</span>
        <div className="nav-actions">
          <NavLink className="header-link" to="/">Explore</NavLink>
          <NavLink className="header-link" to="/reading-list">Reading list <span className="nav-count">{count}</span></NavLink>
          <NavLink className="header-link" to="/spaces/book">Book a space</NavLink>
          {user?.role === 'LIBRARIAN' && <NavLink className="header-link" to="/admin/borrow-requests">Librarian</NavLink>}
          {token ? <button className="nav-button" onClick={logout}>Log out</button> : <NavLink className="header-link" to="/login">Sign in</NavLink>}
        </div>
      </nav>
    </header>
  );
}
