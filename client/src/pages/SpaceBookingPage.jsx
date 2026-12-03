import { useEffect, useState } from 'react';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [spacesError, setSpacesError] = useState('');
  const [form, setForm] = useState({ spaceId: '', date: '', startTime: '', endTime: '' });
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  useEffect(() => {
    fetch(`${API_URL}/bookings/spaces`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load library spaces.');
        return response.json();
      })
      .then(setSpaces)
      .catch((error) => setSpacesError(error.message));
  }, []);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (form.endTime <= form.startTime) {
      setNotice({ type: 'error', text: 'End time must be later than start time.' });
      return;
    }
    setLoading(true);
    setNotice({ type: '', text: '' });
    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('openshelf_token')}` },
        body: JSON.stringify({ spaceId: Number(form.spaceId), date: form.date, startTime: form.startTime, endTime: form.endTime }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'The booking could not be submitted.');
      setNotice({ type: 'success', text: 'Your space booking request has been submitted and is awaiting confirmation.' });
      setForm({ spaceId: '', date: '', startTime: '', endTime: '' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'Could not connect to the booking service.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container form-page">
      <section className="form-card booking-card">
        <p className="eyebrow">MAKE SOME ROOM TO FOCUS</p>
        <h1>Reserve a <em>space.</em></h1>
        <p className="form-intro">Choose a library space and the time you would like to use it.</p>
        {notice.text && <p className={notice.type === 'error' ? 'form-error' : 'form-success'} role="status">{notice.text}</p>}
        {spacesError && <p className="form-error" role="alert">{spacesError}</p>}
        <form onSubmit={submit}>
          <label>Library space
            <select name="spaceId" value={form.spaceId} onChange={update} required>
              <option value="">Select a space</option>
              {spaces.map((space) => <option key={space.id} value={space.id}>{space.name} · capacity {space.capacity}</option>)}
            </select>
          </label>
          <label>Date<input name="date" type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={update} required /></label>
          <div className="time-fields">
            <label>Start time<input name="startTime" type="time" value={form.startTime} onChange={update} required /></label>
            <label>End time<input name="endTime" type="time" value={form.endTime} onChange={update} required /></label>
          </div>
          <button className="primary-button" type="submit" disabled={loading || spaces.length === 0}>{loading ? 'Submitting…' : 'Submit booking request'}</button>
        </form>
        <p className="booking-footnote">Requests are checked against existing reservations and require library confirmation.</p>
      </section>
    </div>
  );
}
