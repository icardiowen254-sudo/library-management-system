import { useEffect, useState } from 'react';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [spacesLoading, setSpacesLoading] = useState(true);
  const [form, setForm] = useState({ spaceId: '', date: '', startTime: '', endTime: '' });
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/bookings/spaces`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load library spaces.');
        setSpaces(await response.json());
      })
      .catch((error) => { if (error.name !== 'AbortError') setNotice({ type: 'error', text: error.message }); })
      .finally(() => { if (!controller.signal.aborted) setSpacesLoading(false); });
    return () => controller.abort();
  }, []);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setNotice({ type: '', text: '' });
    if (form.endTime <= form.startTime) {
      setNotice({ type: 'error', text: 'End time must be later than start time.' });
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('openshelf_token')}` },
        body: JSON.stringify({ ...form, spaceId: Number(form.spaceId) }),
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
        <form onSubmit={submit}>
          <label>Library space
            <select name="spaceId" value={form.spaceId} onChange={update} required disabled={spacesLoading || spaces.length === 0}>
              <option value="">{spacesLoading ? 'Loading spaces…' : 'Select a space'}</option>
              {spaces.map((space) => <option key={space.id} value={space.id}>{space.name}{space.location ? ` — ${space.location}` : ''}</option>)}
            </select>
          </label>
          {!spacesLoading && spaces.length === 0 && <p className="booking-footnote">No active spaces are available right now. Please contact the library.</p>}
          <label>Date<input name="date" type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={update} required /></label>
          <div className="time-fields">
            <label>Start time<input name="startTime" type="time" value={form.startTime} onChange={update} required /></label>
            <label>End time<input name="endTime" type="time" value={form.endTime} onChange={update} required /></label>
          </div>
          <button className="primary-button" type="submit" disabled={loading || spaces.length === 0}>{loading ? 'Submitting…' : 'Submit booking request'}</button>
        </form>
        <p className="booking-footnote">Your request is subject to library availability and confirmation.</p>
      </section>
    </div>
  );
}
