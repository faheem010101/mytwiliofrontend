import React, { useState, useEffect } from 'react';
import { fetchCallLogs } from '../../api/calls';

const KEYS = [
  { num: '1', alpha: '' },
  { num: '2', alpha: 'ABC' },
  { num: '3', alpha: 'DEF' },
  { num: '4', alpha: 'GHI' },
  { num: '5', alpha: 'JKL' },
  { num: '6', alpha: 'MNO' },
  { num: '7', alpha: 'PQRS' },
  { num: '8', alpha: 'TUV' },
  { num: '9', alpha: 'WXYZ' },
  { num: '*', alpha: '' },
  { num: '0', alpha: '+' },
  { num: '#', alpha: '' },
];

const AVATAR_COLORS = [
  '#7c3aed', '#2563eb', '#059669', '#dc2626',
  '#d97706', '#0891b2', '#be185d', '#9333ea',
];

function getColor(name) {
  if (!name) return AVATAR_COLORS[0];
  return AVATAR_COLORS[(name.charCodeAt(0) || 0) % AVATAR_COLORS.length];
}

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export default function Dialer({ onCall }) {
  const [number, setNumber] = useState('');
  const [recents, setRecents] = useState([]);

  useEffect(() => {
    async function loadRecents() {
      try {
        const { logs } = await fetchCallLogs('', 1, 8);
        const seen = new Set();
        const unique = [];
        for (const log of logs) {
          const key = log.direction === 'inbound' ? log.from_number : log.to_number;
          if (!seen.has(key)) {
            seen.add(key);
            unique.push({ number: key, name: log.contact_name || key });
          }
          if (unique.length >= 6) break;
        }
        setRecents(unique);
      } catch (_) {}
    }
    loadRecents();
  }, []);

  function handleKey(digit) {
    setNumber((prev) => prev + digit);
  }

  function handleBackspace() {
    setNumber((prev) => prev.slice(0, -1));
  }

  function handleCall() {
    if (number.trim()) {
      onCall(number.trim());
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleCall();
  }

  const twilioNumber = process.env.REACT_APP_TWILIO_PHONE_NUMBER || '+1 (800) 000-0000';

  return (
    <div className="dialer">
      <div className="dialer__input-wrap">
        <span className="dialer__input-icon">🔍</span>
        <input
          className="dialer__input"
          type="tel"
          placeholder="Search or enter number"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
        />
        {number && (
          <button className="dialer__backspace" onClick={handleBackspace} title="Backspace">
            ⌫
          </button>
        )}
      </div>

      <div className="dialer__caller-id">
        From: {twilioNumber} &nbsp;
        <span>Change</span>
      </div>

      {recents.length > 0 && (
        <div className="dialer__recents">
          {recents.map((r) => (
            <div
              key={r.number}
              className="dialer__recent-chip"
              onClick={() => setNumber(r.number)}
              title={r.number}
            >
              <div
                className="avatar avatar--sm"
                style={{ background: getColor(r.name) }}
              >
                {getInitials(r.name)}
              </div>
              <span className="dialer__recent-name">
                {r.name !== r.number ? r.name.split(' ')[0] : r.number.slice(-4)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="dialer__keypad">
        {KEYS.map((k) => (
          <button
            key={k.num}
            className="dialer__key"
            onClick={() => handleKey(k.num)}
          >
            <span className="dialer__key-num">{k.num}</span>
            {k.alpha && <span className="dialer__key-alpha">{k.alpha}</span>}
          </button>
        ))}
      </div>

      <button
        className="dialer__call-btn"
        onClick={handleCall}
        disabled={!number.trim()}
        title="Call"
      >
        📞
      </button>
    </div>
  );
}
