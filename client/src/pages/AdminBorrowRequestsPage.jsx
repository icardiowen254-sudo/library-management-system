import { useCallback, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const NEXT_STATUSES = { REQUESTED: ['APPROVED', 'BORROWED', 'REJECTED'], APPROVED: ['BORROWED', 'REJECTED'], BORROWED: ['RETURNED'], RETURNED: [], REJECTED: [] };
export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [busyId, setBusyId] = useState(null);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await fetch(`${API_URL}/borrow-requests`, { headers: { Authorization: `Bearer ${localStorage.getItem('openshelf_token')}` } }); const payload = await response.json().catch(() => []); if (!response.ok) throw new Error(payload.message || 'Could not load borrowing requests.'); setRequests(Array.isArray(payload) ? payload : payload.data || []); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function changeStatus(id, status) {
    setBusyId(id); setError('');
    try { const response = await fetch(`${API_URL}/borrow-requests/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('openshelf_token')}` }, body: JSON.stringify({ status }) }); const payload = await response.json().catch(() => ({})); if (!response.ok) throw new Error(payload.message || 'Could not update this request.'); await load(); }
    catch (err) { setError(err.message); } finally { setBusyId(null); }
  }
  return <div className="page-container admin-page"><div className="admin-heading"><div><p className="eyebrow">LIBRARIAN WORKSPACE</p><h1>Borrow requests<span>.</span></h1><p>Review patron requests, issue books and record returns.</p></div><button className="text-button" onClick={load}>Refresh</button></div>
    <div className="admin-tabs"><NavLink to="/admin/borrow-requests">Borrow requests</NavLink><NavLink to="/admin/bookings">Space bookings</NavLink></div>{error && <p className="form-error" role="alert">{error}</p>}
    {loading ? <p className="admin-muted">Loading borrowing requests…</p> : requests.length === 0 ? <div className="state-panel"><h3>No requests yet</h3><p>New patron borrowing requests will appear here.</p></div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Patron</th><th>Books</th><th>Requested</th><th>Due date</th><th>Fine</th><th>Status / action</th></tr></thead><tbody>{requests.map((request) => <tr key={request.id}><td><strong>{request.user?.name || `Patron #${request.userId}`}</strong><small>{request.user?.email || ''}</small></td><td>{request.items?.map((item) => item.book?.title || `Book #${item.bookId}`).join(', ')}</td><td>{new Date(request.requestedAt || request.createdAt).toLocaleDateString()}</td><td>{new Date(request.dueDate).toLocaleDateString()}</td><td>KES {Number(request.fineAmount || 0).toFixed(2)}</td><td><div className="admin-action"><span className={`status-pill status-${String(request.status).toLowerCase()}`}>{request.status}</span><select aria-label={`Update request ${request.id} status`} value={request.status} disabled={busyId === request.id || ['RETURNED','REJECTED'].includes(request.status)} onChange={(event) => changeStatus(request.id, event.target.value)}><option value={request.status}>{request.status}</option>{(NEXT_STATUSES[request.status] || []).map((status) => <option key={status} value={status}>{status}</option>)}</select></div></td></tr>)}</tbody></table></div>}
  </div>;
}
