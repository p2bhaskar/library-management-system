// src/pages/AdminDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import { toast } from '../components/Toast';
import SeatGrid from '../components/SeatGrid';
import {
  Users, Monitor, BookOpen, AlertTriangle, RefreshCw,
  CheckCircle, XCircle, Clock, Loader, Search, X,
  Lock, Unlock, Flag, Shield
} from 'lucide-react';

// ── Sub-panels ────────────────────────────────────────────────

function UsersPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await api.getUsers(filter);
      if (res.success) setUsers(res.users);
    } catch { toast.error('Failed to load users'); }
    setLoading(false);
  };

  useEffect(() => { fetch(); }, [filter]);

  const approve = async (prn, name) => {
    const res = await api.approveUser(prn);
    if (res.success) { toast.success(`${name} approved`); fetch(); }
    else toast.error(res.error);
  };

  const reject = async (prn, name) => {
    if (!window.confirm(`Reject ${name}?`)) return;
    const res = await api.rejectUser(prn);
    if (res.success) { toast.success(`${name} rejected`); fetch(); }
    else toast.error(res.error);
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.prn?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" placeholder="Search name or PRN..." style={{ paddingLeft: 32 }}
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="tabs" style={{ flexShrink: 0 }}>
          {['pending', 'approved', 'rejected'].map(s => (
            <button key={s} className={`tab-btn ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <button className="btn btn-ghost btn-sm" onClick={fetch}><RefreshCw size={13} /></button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}><Loader size={20} className="spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><Users size={32} /><p>No {filter} users</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map(u => (
            <div key={u.prn} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 16px', background: 'var(--bg-3)',
              border: '1px solid var(--border)', borderRadius: 8,
              flexWrap: 'wrap'
            }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: "'DM Mono', monospace" }}>
                  {u.prn} · {u.department} · {u.year}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{u.email}</div>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span className={`badge badge-${u.status}`}>{u.status}</span>
                {u.status === 'pending' && (
                  <>
                    <button className="btn btn-success btn-sm" onClick={() => approve(u.prn, u.name)}>
                      <CheckCircle size={12} /> Approve
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => reject(u.prn, u.name)}>
                      <XCircle size={12} /> Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ComplaintsPanel() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await api.getComplaints();
      if (res.success) setComplaints(res.complaints);
    } catch { toast.error('Failed to load complaints'); }
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const resolve = async (id) => {
    const res = await api.resolveComplaint(id);
    if (res.success) { toast.success('Marked as resolved'); fetch(); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '40px' }}><Loader size={20} className="spin" /></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {complaints.length === 0 ? (
        <div className="empty-state"><AlertTriangle size={32} /><p>No complaints filed</p></div>
      ) : complaints.map(c => (
        <div key={c.complaint_id} style={{
          padding: '14px 16px', background: 'var(--bg-3)',
          border: `1px solid ${c.status === 'open' ? 'var(--red)' : 'var(--border)'}`,
          borderRadius: 8
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Flag size={13} color={c.status === 'open' ? 'var(--red)' : 'var(--text-muted)'} />
                <span style={{ fontWeight: 500 }}>Seat {c.seat_number}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: "'DM Mono', monospace" }}>PRN: {c.prn}</span>
                <span className={`badge badge-${c.status}`}>{c.status}</span>
              </div>
              <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-muted)' }}>{c.note || 'No note added'}</div>
              <div style={{ marginTop: 4, fontSize: 11, color: 'var(--text-dim)' }}>
                Raised: {c.raised_at} · Booking: {c.booking_id}
              </div>
            </div>
            {c.status === 'open' && (
              <button className="btn btn-success btn-sm" onClick={() => resolve(c.complaint_id)}>
                <CheckCircle size={12} /> Resolve
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Seat Booking Modal ─────────────────────────────────────────

function BookSeatModal({ seat, users, onClose, onBooked }) {
  const { user: admin } = useAuth();
  const [form, setForm] = useState({ prn: '', duration: '2' });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const matchedUser = users.find(u => u.prn === form.prn && u.status === 'approved');
  const filteredUsers = users.filter(u =>
    u.status === 'approved' &&
    (u.name?.toLowerCase().includes(search.toLowerCase()) || u.prn?.toLowerCase().includes(search.toLowerCase()))
  );

  const handleBook = async () => {
    if (!matchedUser) return toast.error('Select an approved user');
    setLoading(true);
    const res = await api.bookSeat({
      seat_id: seat.seat_id,
      prn: matchedUser.prn,
      user_name: matchedUser.name,
      duration_hours: parseFloat(form.duration),
      allotted_by: admin?.prn
    });
    if (res.success) {
      toast.success(`Seat ${seat.seat_number} booked for ${matchedUser.name}`);
      onBooked();
    } else {
      toast.error(res.error);
    }
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: 16 }}>Allot Seat {seat.seat_number}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Search & Select User</label>
            <input
              className="form-input" placeholder="Search by name or PRN..."
              value={search}
              onChange={e => { setSearch(e.target.value); setForm(p => ({ ...p, prn: '' })); }}
            />
            {search && filteredUsers.length > 0 && (
              <div style={{
                background: 'var(--bg-3)', border: '1px solid var(--border)',
                borderRadius: 8, maxHeight: 160, overflowY: 'auto', marginTop: 4
              }}>
                {filteredUsers.slice(0, 8).map(u => (
                  <div key={u.prn}
                    onClick={() => { setForm(p => ({ ...p, prn: u.prn })); setSearch(`${u.name} (${u.prn})`); }}
                    style={{
                      padding: '8px 12px', cursor: 'pointer', fontSize: 13,
                      borderBottom: '1px solid var(--border-soft)',
                    }}
                    onMouseEnter={e => e.target.style.background = 'var(--bg-2)'}
                    onMouseLeave={e => e.target.style.background = 'transparent'}
                  >
                    <span style={{ fontWeight: 500 }}>{u.name}</span>
                    <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontFamily: "'DM Mono', monospace", fontSize: 11 }}>{u.prn}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Duration</label>
            <select className="form-select" value={form.duration} onChange={e => setForm(p => ({ ...p, duration: e.target.value }))}>
              {['0.5', '1', '1.5', '2', '3', '4', '5', '6', '8'].map(h => (
                <option key={h} value={h}>{h === '0.5' ? '30 minutes' : `${h} hour${parseFloat(h) > 1 ? 's' : ''}`}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleBook} disabled={loading || !matchedUser}>
              {loading ? <Loader size={13} className="spin" /> : <><Lock size={13} /> Allot Seat</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ComplaintModal({ seat, onClose, onDone }) {
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    const res = await api.raiseComplaint({
      seat_id: seat.seat_id,
      seat_number: seat.seat_number,
      prn: seat.booked_by_prn,
      user_name: seat.booked_by_name,
      booking_id: seat.booking_id,
      note
    });
    if (res.success) { toast.success(`Complaint filed for seat ${seat.seat_number}`); onDone(); }
    else toast.error(res.error);
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Flag size={16} color="var(--red)" /> Flag Complaint
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        </div>
        <div style={{ marginBottom: 16, padding: '10px 14px', background: 'var(--red-bg)', border: '1px solid var(--red)', borderRadius: 8, fontSize: 13 }}>
          Seat <strong>{seat.seat_number}</strong> · PRN <strong>{seat.booked_by_prn}</strong>
        </div>
        <div className="form-group" style={{ marginBottom: 16 }}>
          <label className="form-label">Note (internal — for CCTV reference)</label>
          <textarea
            className="form-input"
            placeholder="Describe the incident briefly..."
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={3}
            style={{ resize: 'vertical' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }} onClick={submit} disabled={loading}>
            {loading ? <Loader size={13} className="spin" /> : <><Flag size={13} /> File Complaint</>}
          </button>
        </div>
      </div>
    </div>
  );
}

function SeatActionModal({ seat, onClose, onDone }) {
  const [loading, setLoading] = useState(false);
  const [showComplaint, setShowComplaint] = useState(false);

  if (showComplaint) {
    return <ComplaintModal seat={seat} onClose={onClose} onDone={onDone} />;
  }

  const release = async () => {
    if (!window.confirm(`Release seat ${seat.seat_number}?`)) return;
    setLoading(true);
    const res = await api.releaseSeat(seat.seat_id, seat.booking_id);
    if (res.success) { toast.success(`Seat ${seat.seat_number} released`); onDone(); }
    else toast.error(res.error);
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: 16 }}>Seat {seat.seat_number}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        </div>
        <div style={{ marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { label: 'Occupant', value: seat.booked_by_name },
            { label: 'PRN', value: seat.booked_by_prn },
            { label: 'Booking ID', value: seat.booking_id },
            { label: 'Reserved Until', value: seat.locked_until },
          ].map(row => (
            <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{row.value || '—'}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={onClose}>Close</button>
          <button className="btn btn-danger btn-sm" style={{ flexShrink: 0 }} onClick={() => setShowComplaint(true)}>
            <Flag size={12} /> Flag
          </button>
          <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={release} disabled={loading}>
            {loading ? <Loader size={13} className="spin" /> : <><Unlock size={13} /> Release</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Admin Dashboard ──────────────────────────────────────

export default function AdminDashboard() {
  const [seats, setSeats] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('seats');
  const [seatTab, setSeatTab] = useState('premium');
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [bookingModalSeat, setBookingModalSeat] = useState(null);

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [seatsRes, usersRes] = await Promise.all([api.getSeats(), api.getUsers()]);
      if (seatsRes.success) setSeats(seatsRes.seats);
      if (usersRes.success) setUsers(usersRes.users);
    } catch { if (!silent) toast.error('Failed to load data'); }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(() => fetchAll(true), 30000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  const premiumSeats = seats.filter(s => s.type === 'premium');
  const generalSeats = seats.filter(s => s.type === 'general');
  const pendingCount = users.filter(u => u.status === 'pending').length;
  const bookedCount = seats.filter(s => s.status === 'booked').length;

  const handleSeatClick = (seat) => {
    if (seat.status === 'booked') setSelectedSeat(seat);
    else setBookingModalSeat(seat);
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={18} color="var(--accent)" />
            <h2 style={{ fontSize: 20, fontWeight: 600 }}>Admin Control Panel</h2>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>
            Manage seat allotments, user access, and incidents
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={fetchAll}>
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { icon: Monitor, label: 'Premium Seats', value: premiumSeats.length, color: 'var(--accent)' },
          { icon: BookOpen, label: 'General Seats', value: generalSeats.length, color: 'var(--blue)' },
          { icon: Lock, label: 'Occupied', value: bookedCount, color: 'var(--red)' },
          { icon: CheckCircle, label: 'Free', value: seats.length - bookedCount, color: 'var(--green)' },
          { icon: Users, label: 'Pending Approvals', value: pendingCount, color: 'var(--yellow)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px' }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: `${s.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <s.icon size={16} color={s.color} />
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 600 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Tabs */}
      <div className="tabs" style={{ marginBottom: 20, maxWidth: 500 }}>
        {[
          { id: 'seats', label: 'Seat Management', icon: Monitor },
          { id: 'users', label: `Users${pendingCount > 0 ? ` (${pendingCount})` : ''}`, icon: Users },
          { id: 'complaints', label: 'Complaints', icon: AlertTriangle },
        ].map(t => (
          <button key={t.id} className={`tab-btn ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
            <t.icon size={12} style={{ marginRight: 5 }} />
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'seats' && (
        <div className="card">
          <div style={{ marginBottom: 16 }}>
            <div className="tabs" style={{ maxWidth: 300 }}>
              <button className={`tab-btn ${seatTab === 'premium' ? 'active' : ''}`} onClick={() => setSeatTab('premium')}>
                <Monitor size={12} style={{ marginRight: 4 }} />Premium ({premiumSeats.length})
              </button>
              <button className={`tab-btn ${seatTab === 'general' ? 'active' : ''}`} onClick={() => setSeatTab('general')}>
                <BookOpen size={12} style={{ marginRight: 4 }} />General ({generalSeats.length})
              </button>
            </div>
          </div>
          <div style={{ marginBottom: 12, padding: '10px 12px', background: 'var(--bg-3)', borderRadius: 8, fontSize: 12, color: 'var(--text-muted)' }}>
            <span style={{ color: 'var(--green)', fontWeight: 500 }}>Click a free seat</span> to allot it · <span style={{ color: 'var(--red)', fontWeight: 500 }}>Click an occupied seat</span> to release or flag
          </div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px' }}><Loader size={24} className="spin" /></div>
          ) : (
            <SeatGrid
              seats={seatTab === 'premium' ? premiumSeats : generalSeats}
              onSeatClick={handleSeatClick}
              isAdmin={true}
            />
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card">
          <UsersPanel />
        </div>
      )}

      {activeTab === 'complaints' && (
        <div className="card">
          <ComplaintsPanel />
        </div>
      )}

      {/* Modals */}
      {bookingModalSeat && (
        <BookSeatModal
          seat={bookingModalSeat}
          users={users}
          onClose={() => setBookingModalSeat(null)}
          onBooked={() => { setBookingModalSeat(null); fetchAll(); }}
        />
      )}
      {selectedSeat && (
        <SeatActionModal
          seat={selectedSeat}
          onClose={() => setSelectedSeat(null)}
          onDone={() => { setSelectedSeat(null); fetchAll(); }}
        />
      )}
    </div>
  );
}