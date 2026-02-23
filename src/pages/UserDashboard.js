// src/pages/UserDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import { toast } from '../components/Toast';
import SeatGrid from '../components/SeatGrid';
import { RefreshCw, Clock, Monitor, BookOpen, Users, CheckCircle, Loader } from 'lucide-react';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px' }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <Icon size={18} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--text)', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
      </div>
    </div>
  );
}

export default function UserDashboard() {
  const { user } = useAuth();
  const [seats, setSeats] = useState([]);
  const [activeTab, setActiveTab] = useState('premium');
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);

  const fetchSeats = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.getSeats();
      if (res.success) {
        setSeats(res.seats);
        setLastRefresh(new Date());
      }
    } catch {
      if (!silent) toast.error('Failed to load seats');
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    fetchSeats();
    const interval = setInterval(() => fetchSeats(true), 30000);
    return () => clearInterval(interval);
  }, [fetchSeats]);

  const premiumSeats = seats.filter(s => s.type === 'premium');
  const generalSeats = seats.filter(s => s.type === 'general');
  const myBooking = seats.find(s => s.booked_by_prn === user?.prn);

  const countAvailable = (arr) => arr.filter(s => s.status === 'available').length;
  const countBooked = (arr) => arr.filter(s => s.status === 'booked').length;

  const handleSeatClick = (seat) => {
    // Users can only view info, not book
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600 }}>Seat Availability</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>
            Live view of library occupancy · Auto-refreshes every 30s
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {lastRefresh && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: "'DM Mono', monospace" }}>
              <Clock size={10} style={{ marginRight: 4 }} />
              {lastRefresh.toLocaleTimeString()}
            </span>
          )}
          <button className="btn btn-ghost btn-sm" onClick={() => fetchSeats()}>
            <RefreshCw size={13} />
            Refresh
          </button>
        </div>
      </div>

      {/* My Booking Banner */}
      {myBooking && (
        <div style={{
          background: 'rgba(201,168,76,0.1)', border: '1px solid var(--accent)',
          borderRadius: 10, padding: '12px 16px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 12
        }}>
          <CheckCircle size={16} color="var(--accent)" />
          <div style={{ flex: 1 }}>
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Your Active Seat: </span>
            <span style={{ color: 'var(--text)' }}>
              {myBooking.seat_number} ({myBooking.type === 'premium' ? 'Premium' : 'General'})
            </span>
            {myBooking.locked_until && (
              <span style={{ color: 'var(--text-muted)', fontSize: 12, marginLeft: 8 }}>
                · Reserved until {new Date(myBooking.locked_until).toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
        <StatCard icon={Monitor} label="Premium Available" value={countAvailable(premiumSeats)} color="var(--accent)" />
        <StatCard icon={BookOpen} label="General Available" value={countAvailable(generalSeats)} color="var(--blue)" />
        <StatCard icon={Users} label="Total Occupied" value={countBooked(seats)} color="var(--red)" />
        <StatCard icon={CheckCircle} label="Total Free" value={countAvailable(seats)} color="var(--green)" />
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 20, marginBottom: 16, flexWrap: 'wrap' }}>
        {[
          { color: 'var(--green)', label: 'Available' },
          { color: 'var(--red)', label: 'Occupied (locked)' },
          { color: 'var(--accent)', label: 'Your seat' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
            {label}
          </div>
        ))}
      </div>

      {/* Tabs + Grid */}
      <div className="card">
        <div className="tabs" style={{ marginBottom: 20, maxWidth: 300 }}>
          <button className={`tab-btn ${activeTab === 'premium' ? 'active' : ''}`} onClick={() => setActiveTab('premium')}>
            <Monitor size={13} style={{ marginRight: 5 }} />
            Premium ({premiumSeats.length})
          </button>
          <button className={`tab-btn ${activeTab === 'general' ? 'active' : ''}`} onClick={() => setActiveTab('general')}>
            <BookOpen size={13} style={{ marginRight: 5 }} />
            General ({generalSeats.length})
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
            <Loader size={24} className="spin" />
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 10, fontSize: 12, color: 'var(--text-muted)' }}>
              {activeTab === 'premium'
                ? `Premium seats have a computer workstation — ideal for research & assignments`
                : `General reading seats — perfect for studying with your own material`}
            </div>
            <SeatGrid
              seats={activeTab === 'premium' ? premiumSeats : generalSeats}
              onSeatClick={handleSeatClick}
              isAdmin={false}
              currentUserPrn={user?.prn}
            />
          </>
        )}
      </div>
    </div>
  );
}