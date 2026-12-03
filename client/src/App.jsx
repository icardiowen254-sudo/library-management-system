import { Link, Route, Routes } from 'react-router-dom';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import BorrowRequestPage from './pages/BorrowRequestPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminBorrowRequestsPage from './pages/AdminBorrowRequestsPage.jsx';
import AdminBookingsPage from './pages/AdminBookingsPage.jsx';

export default function App() {
  return (
    <ReadingListProvider>
      <div className="app-shell">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/reading-list" element={<ReadingListPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/borrow" element={<ProtectedRoute><BorrowRequestPage /></ProtectedRoute>} />
            <Route path="/spaces/book" element={<ProtectedRoute><SpaceBookingPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute requiredRole="LIBRARIAN"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/borrow-requests" element={<ProtectedRoute requiredRole="LIBRARIAN"><AdminBorrowRequestsPage /></ProtectedRoute>} />
            <Route path="/admin/bookings" element={<ProtectedRoute requiredRole="LIBRARIAN"><AdminBookingsPage /></ProtectedRoute>} />
            <Route path="*" element={<div className="page-container detail-page"><h1>Page not found</h1><Link className="back-link" to="/">Return to the collection</Link></div>} />
          </Routes>
        </main>
        <footer className="site-footer"><span className="footer-brand">openshelf.</span><span>A little more knowledge, one page at a time.</span></footer>
      </div>
    </ReadingListProvider>
  );
}
