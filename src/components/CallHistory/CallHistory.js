import React, { useState, useEffect, useCallback } from 'react';
import { fetchCallLogs, markCallRead } from '../../api/calls';
import { useApp } from '../../context/AppContext';

const TABS = [
  { id: '', label: 'All' },
  { id: 'calls', label: 'Calls' },
  { id: 'missed', label: 'Missed' },
  { id: 'voicemail', label: 'Voicemails' },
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

function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays === 0) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return d.toLocaleDateString([], { weekday: 'short' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function formatDuration(seconds) {
  if (!seconds) return '';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function getStatusInfo(log) {
  const isMissed = ['no-answer', 'busy', 'failed', 'missed'].includes(log.status);
  const isVoicemail = log.status === 'voicemail';
  const dir = log.direction === 'inbound' ? '↙' : '↗';

  if (isVoicemail) return { label: 'Voicemail', icon: '📨', isMissed: true };
  if (isMissed) return { label: `Missed call ${dir}`, icon: '📵', isMissed: true };
  if (log.status === 'completed') {
    return { label: `${log.direction === 'inbound' ? 'Incoming' : 'Outgoing'} call ${dir}`, icon: '📞', isMissed: false };
  }
  return { label: log.status, icon: '📞', isMissed: false };
}

export default function CallHistory({ onCall }) {
  const [activeTab, setActiveTab] = useState('');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { logs: data } = await fetchCallLogs(activeTab);
      setLogs(data);
    } catch (err) {
      addToast('Failed to load call history', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeTab, addToast]);

  useEffect(() => { load(); }, [load]);

  async function handleItemClick(log) {
    if (log.is_read === 0) {
      await markCallRead(log.id).catch(() => {});
      setLogs((prev) => prev.map((l) => l.id === log.id ? { ...l, is_read: 1 } : l));
    }
    const number = log.direction === 'inbound' ? log.from_number : log.to_number;
    onCall(number, log.contact_name);
  }

  return (
    <div className="call-history">
      <div className="call-history__tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`call-history__tab ${activeTab === tab.id ? 'call-history__tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">
          <div className="loading__spinner" />
          Loading...
        </div>
      ) : logs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">📞</div>
          <div className="empty-state__title">No calls yet</div>
          <div className="empty-state__text">Your call history will appear here.</div>
        </div>
      ) : (
        <div className="call-history__list">
          {logs.map((log) => {
            const { label, icon, isMissed } = getStatusInfo(log);
            const displayName = log.contact_name ||
              (log.direction === 'inbound' ? log.from_number : log.to_number);
            const isUnread = log.is_read === 0;

            return (
              <div
                key={log.id}
                className={`call-history__item ${isMissed ? 'call-history__item--missed' : ''} ${log.status === 'voicemail' ? 'call-history__item--voicemail' : ''}`}
                onClick={() => handleItemClick(log)}
              >
                <div
                  className="avatar avatar--md"
                  style={{ background: getColor(displayName) }}
                >
                  {getInitials(displayName)}
                </div>

                <div className="call-history__item-info">
                  <div className="call-history__item-name" style={{ fontWeight: isUnread ? 700 : 500 }}>
                    {displayName}
                  </div>
                  <div className={`call-history__item-status ${isMissed ? 'call-history__item-status--missed' : ''}`}>
                    <span>{icon}</span>
                    <span>{label}</span>
                    {log.duration > 0 && <span>· {formatDuration(log.duration)}</span>}
                  </div>
                </div>

                <div className="call-history__item-time">
                  {formatTime(log.started_at)}
                </div>

                <div className="call-history__item-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="call-history__action-btn"
                    title="Call back"
                    onClick={(e) => {
                      e.stopPropagation();
                      const number = log.direction === 'inbound' ? log.from_number : log.to_number;
                      onCall(number, log.contact_name);
                    }}
                  >
                    📞
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
