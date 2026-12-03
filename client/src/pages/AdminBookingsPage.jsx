import { useCallback, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const NEXT_STATUSES = { PENDING: ['APPROVED', 'REJECTED', 'CANCELLED'], APPROVED: ['CANCELLED'], REJECTED: [], CANCELLED: [] };
export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [busyId, setBusyId] = useState(null);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await fetch(`${API_URL}/bookings`, { headers: { Authorization: `Bearer ${localStorage.getItem('openshelf_token')}` } }); const payload = await response.json().catch(() => []); if (!response.ok) throw new Error(payload.message || 'Could not load bookings.'); setBookings(Array.isArray(payload) ? payload : payload.data || []); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function changeStatus(id, status) {
    setBusyId(id); setError('');
    try { const response = await fetch(`${API_URL}/bookings/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('openshelf_token')}` }, body: JSON.stringify({ status }) }); const payload = await response.json().catch(() => ({})); if (!response.ok) throw new Error(payload.message || 'Could not update this booking.'); await load(); }
    catch (err) { setError(err.message); } finally { setBusyId(null); }
  }
  return <div className="page-container admin-page"><div className="admin-heading"><div><p className="eyebrow">LIBRARIAN WORKSPACE</p><h1>Space bookings<span>.</span></h1><p>Review reservations and confirm library spaces.</p></div><button className="text-button" onClick={load}>Refresh</button></div>
    <div className="admin-tabs"><NavLink to="/admin/borrow-requests">Borrow requests</NavLink><NavLink to="/admin/bookings">Space bookings</NavLink></div>{error && <p className="form-error" role="alert">{error}</p>}
    {loading ? <p className="admin-muted">Loading bookings…</p> : bookings.length === 0 ? <div className="state-panel"><h3>No bookings yet</h3><p>Patron space booking requests will appear here.</p></div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Patron</th><th>Space</th><th>Date</th><th>Time</th><th>Status / action</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id}><td><strong>{booking.user?.name || `Patron #${booking.userId}`}</strong><small>{booking.user?.email || ''}</small></td><td>{booking.space?.name || `Space #${booking.spaceId}`}</td><td>{new Date(booking.startsAt).toLocaleDateString()}</td><td>{new Date(booking.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {new Date(booking.endsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td><td><div className="admin-action"><span className={`status-pill status-${String(booking.status).toLowerCase()}`}>{booking.status}</span><select aria-label={`Update booking ${booking.id} status`} value={booking.status} disabled={busyId === booking.id} onChange={(event) => changeStatus(booking.id, event.target.value)}>{[booking.status, ...(NEXT_STATUSES[booking.status] || [])].map((status) => <option key={status} value={status}>{status}</option>)}</select></div></td></tr>)}</tbody></table></div>}
  </div>;
}
