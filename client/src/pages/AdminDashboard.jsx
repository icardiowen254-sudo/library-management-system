import { useCallback, useEffect, useState } from 'react';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const tokenHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('openshelf_token')}`, 'Content-Type': 'application/json' });

export default function AdminDashboard() {
  const [tab, setTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [requestResponse, bookingResponse] = await Promise.all([
        fetch(`${API_URL}/borrow-requests`, { headers: tokenHeaders() }),
        fetch(`${API_URL}/bookings`, { headers: tokenHeaders() }),
      ]);
      const [requestData, bookingData] = await Promise.all([
        requestResponse.json().catch(() => ({})),
        bookingResponse.json().catch(() => ({})),
      ]);
      if (!requestResponse.ok || !bookingResponse.ok) {
        const message = requestData.message || bookingData.message || 'You need librarian permissions to view this dashboard.';
        throw new Error(Array.isArray(message) ? message.join(', ') : message);
      }
      setRequests(requestData);
      setBookings(bookingData);
    } catch (err) {
      setError(err.message || 'Unable to load the admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function updateRequest(id, status) {
    setUpdating(`request-${id}`);
    setError('');
    try {
      const response = await fetch(`${API_URL}/borrow-requests/${id}/status`, {
        method: 'PATCH', headers: tokenHeaders(), body: JSON.stringify({ status }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Could not update this request.');
      await load();
    } catch (err) { setError(err.message); }
    finally { setUpdating(''); }
  }

  async function updateBooking(id, status) {
    setUpdating(`booking-${id}`);
    setError('');
    try {
      const response = await fetch(`${API_URL}/bookings/${id}/status`, {
        method: 'PATCH', headers: tokenHeaders(), body: JSON.stringify({ status }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Could not update this booking.');
      await load();
    } catch (err) { setError(err.message); }
    finally { setUpdating(''); }
  }

  const dateTime = (value) => new Date(value).toLocaleString();

  return (
    <div className="page-container admin-page">
      <p className="eyebrow">LIBRARY OPERATIONS</p>
      <div className="section-heading"><div><h2>Admin <span>dashboard.</span></h2><p className="form-intro">Review borrowing requests and manage space reservations.</p></div><button className="text-button" onClick={load}>Refresh</button></div>
      <div className="admin-tabs">
        <button className={tab === 'requests' ? 'active' : ''} onClick={() => setTab('requests')}>Borrow requests ({requests.length})</button>
        <button className={tab === 'bookings' ? 'active' : ''} onClick={() => setTab('bookings')}>Space bookings ({bookings.length})</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="admin-empty">Loading library records…</p> : tab === 'requests' ? (
        requests.length === 0 ? <p className="admin-empty">There are no borrowing requests yet.</p> :
        <div className="admin-records">{requests.map((request) => <article className="admin-record" key={request.id}>
          <div className="admin-record-main">
            <div><span className="book-genre">REQUEST #{request.id} · {request.status}</span><h3>{request.user?.name || 'Library patron'}</h3><p>{request.user?.email}</p></div>
            <div className="admin-record-meta"><span>Due: {dateTime(request.dueDate)}</span><span>Fine: KES {Number(request.fineAmount || 0).toFixed(2)}</span></div>
          </div>
          <ul className="admin-book-list">{request.items?.map((item) => <li key={item.id}>{item.book?.title || `Book #${item.bookId}`}</li>)}</ul>
          <div className="admin-actions">
            {request.status === 'REQUESTED' && <><button className="admin-action" disabled={updating === `request-${request.id}`} onClick={() => updateRequest(request.id, 'APPROVED')}>Approve</button><button className="admin-action danger" disabled={updating === `request-${request.id}`} onClick={() => updateRequest(request.id, 'REJECTED')}>Reject</button></>}
            {(request.status === 'REQUESTED' || request.status === 'APPROVED') && <button className="admin-action" disabled={updating === `request-${request.id}`} onClick={() => updateRequest(request.id, 'BORROWED')}>Mark borrowed</button>}
            {request.status === 'BORROWED' && <button className="admin-action" disabled={updating === `request-${request.id}`} onClick={() => updateRequest(request.id, 'RETURNED')}>Mark returned</button>}
          </div>
        </article>)}</div>
      ) : bookings.length === 0 ? <p className="admin-empty">There are no space bookings yet.</p> :
        <div className="admin-records">{bookings.map((booking) => <article className="admin-record" key={booking.id}>
          <div className="admin-record-main">
            <div><span className="book-genre">BOOKING #{booking.id} · {booking.status}</span><h3>{booking.space?.name || 'Library space'}</h3><p>{booking.user?.name} · {booking.user?.email}</p></div>
            <div className="admin-record-meta"><span>{dateTime(booking.startsAt)}</span><span>Until {dateTime(booking.endsAt)}</span></div>
          </div>
          <div className="admin-actions">
            {booking.status === 'PENDING' && <><button className="admin-action" disabled={updating === `booking-${booking.id}`} onClick={() => updateBooking(booking.id, 'APPROVED')}>Confirm booking</button><button className="admin-action danger" disabled={updating === `booking-${booking.id}`} onClick={() => updateBooking(booking.id, 'REJECTED')}>Reject</button></>}
            {booking.status !== 'CANCELLED' && booking.status !== 'REJECTED' && <button className="admin-action danger" disabled={updating === `booking-${booking.id}`} onClick={() => updateBooking(booking.id, 'CANCELLED')}>Cancel</button>}
          </div>
        </article>)}</div>}
    </div>
  );
}
