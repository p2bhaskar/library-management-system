// src/components/SeatGrid.js
import React, { useState } from 'react';
import { Lock, Monitor, BookOpen, AlertTriangle } from 'lucide-react';

function SeatIcon({ type, booked }) {
  if (type === 'premium') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
        <Monitor size={18} strokeWidth={1.5} />
        <div style={{ width: 14, height: 8, borderRadius: '2px 2px 0 0', background: 'currentColor', opacity: 0.4, marginTop: 1 }} />
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
      <BookOpen size={16} strokeWidth={1.5} />
      <div style={{ width: 14, height: 6, borderRadius: '2px 2px 0 0', background: 'currentColor', opacity: 0.4, marginTop: 1 }} />
    </div>
  );
}

export default function SeatGrid({ seats, onSeatClick, isAdmin, currentUserPrn }) {
  const [hoveredSeat, setHoveredSeat] = useState(null);

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
      {seats.map(seat => {
        const isBooked = seat.status === 'booked';
        const isMyBooking = isBooked && seat.booked_by_prn === currentUserPrn;
        const isHovered = hoveredSeat === seat.seat_id;

        let borderColor = 'var(--border)';
        let bgColor = 'var(--bg-3)';
        let textColor = 'var(--text-muted)';
        let glowColor = 'none';

        if (isBooked) {
          borderColor = 'var(--red)';
          bgColor = 'var(--red-bg)';
          textColor = '#ff6b6b';
        } else {
          borderColor = isHovered ? 'var(--green)' : 'var(--green)';
          bgColor = isHovered ? 'rgba(46,160,67,0.15)' : 'rgba(46,160,67,0.06)';
          textColor = 'var(--green)';
          glowColor = isHovered ? '0 0 12px rgba(46,160,67,0.3)' : 'none';
        }

        if (isMyBooking) {
          borderColor = 'var(--accent)';
          bgColor = 'rgba(201,168,76,0.1)';
          textColor = 'var(--accent)';
        }

        return (
          <div
            key={seat.seat_id}
            onClick={() => onSeatClick && onSeatClick(seat)}
            onMouseEnter={() => setHoveredSeat(seat.seat_id)}
            onMouseLeave={() => setHoveredSeat(null)}
            title={isBooked
              ? `Seat ${seat.seat_number} — Occupied by ${seat.booked_by_name || seat.booked_by_prn}\nUntil: ${seat.locked_until || 'N/A'}`
              : `Seat ${seat.seat_number} — Available`}
            style={{
              width: 76,
              height: 86,
              border: `1.5px solid ${borderColor}`,
              borderRadius: 10,
              background: bgColor,
              color: textColor,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              cursor: isAdmin || !isBooked ? 'pointer' : 'default',
              transition: 'all 0.15s ease',
              boxShadow: glowColor,
              position: 'relative',
              userSelect: 'none',
              transform: isHovered && !isBooked ? 'translateY(-2px)' : 'none',
            }}
          >
            {/* Seat number */}
            <div style={{
              position: 'absolute', top: 5, left: 7,
              fontSize: 9, fontFamily: "'DM Mono', monospace",
              fontWeight: 500, color: textColor, opacity: 0.8
            }}>
              {seat.seat_number}
            </div>

            {/* Complaint flag */}
            {seat._flagged && (
              <div style={{ position: 'absolute', top: 3, right: 4 }}>
                <AlertTriangle size={10} color="var(--yellow)" />
              </div>
            )}

            {/* Main icon */}
            {isBooked
              ? <Lock size={20} strokeWidth={2} />
              : <SeatIcon type={seat.type} />
            }

            {/* PRN or status */}
            {isBooked ? (
              <div style={{ fontSize: 9, fontFamily: "'DM Mono', monospace", textAlign: 'center', lineHeight: 1.2, maxWidth: 68, wordBreak: 'break-all' }}>
                {seat.booked_by_prn}
              </div>
            ) : (
              <div style={{ fontSize: 9, fontWeight: 500, letterSpacing: '0.03em' }}>FREE</div>
            )}

            {/* My booking indicator */}
            {isMyBooking && (
              <div style={{
                position: 'absolute', bottom: 4,
                fontSize: 8, color: 'var(--accent)', fontWeight: 600,
                letterSpacing: '0.05em'
              }}>YOU</div>
            )}
          </div>
        );
      })}
    </div>
  );
}