import React, { useState, useEffect, useCallback } from 'react';
import { fetchVoicemails, markVoicemailRead, deleteVoicemail } from '../../api/voicemail';
import { useApp } from '../../context/AppContext';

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
  return d.toLocaleString([], {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function formatDuration(seconds) {
  if (!seconds) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function Voicemail({ onCall, newVoicemails }) {
  const [voicemails, setVoicemails] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast, updateUnreadCount } = useApp();

  const load = useCallback(async () => {
    try {
      const { voicemails: data } = await fetchVoicemails();
      setVoicemails(data);
      const unread = data.filter((v) => !v.is_read).length;
      updateUnreadCount('voicemails', unread);
    } catch (err) {
      addToast('Failed to load voicemails', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast, updateUnreadCount]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (newVoicemails.length > 0) load();
  }, [newVoicemails, load]);

  async function handleOpen(vm) {
    if (!vm.is_read) {
      await markVoicemailRead(vm.id).catch(() => {});
      setVoicemails((prev) =>
        prev.map((v) => v.id === vm.id ? { ...v, is_read: 1 } : v)
      );
      updateUnreadCount('voicemails', voicemails.filter((v) => !v.is_read && v.id !== vm.id).length);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteVoicemail(id);
      setVoicemails((prev) => prev.filter((v) => v.id !== id));
      addToast('Voicemail deleted', 'info');
    } catch (err) {
      addToast('Failed to delete voicemail', 'error');
    }
  }

  return (
    <div className="voicemail">
      <div className="view-header">
        <h1 className="view-header__title">Voicemail</h1>
      </div>

      {loading ? (
        <div className="loading">
          <div className="loading__spinner" />
          Loading voicemails...
        </div>
      ) : voicemails.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">📨</div>
          <div className="empty-state__title">No voicemails</div>
          <div className="empty-state__text">Voicemails from callers will appear here.</div>
        </div>
      ) : (
        <div className="voicemail__list">
          {voicemails.map((vm) => {
            const displayName = vm.contact_name || vm.from_number;
            const isUnread = !vm.is_read;

            return (
              <div
                key={vm.id}
                className={`voicemail__item ${isUnread ? 'voicemail__item--unread' : ''}`}
                onClick={() => handleOpen(vm)}
              >
                <div className="voicemail__item-header">
                  <div
                    className="avatar avatar--md"
                    style={{ background: getColor(displayName) }}
                  >
                    {getInitials(displayName)}
                  </div>
                  <div className="voicemail__item-info">
                    <div className={`voicemail__item-name ${isUnread ? 'voicemail__item-name--unread' : ''}`}>
                      {displayName}
                    </div>
                    <div className="voicemail__item-time">{formatTime(vm.created_at)}</div>
                  </div>
                  <div className="voicemail__item-duration">{formatDuration(vm.duration)}</div>
                  <button
                    className="call-history__action-btn"
                    title="Call back"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCall(vm.from_number, vm.contact_name);
                    }}
                  >
                    📞
                  </button>
                  <button
                    className="call-history__action-btn"
                    title="Delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(vm.id);
                    }}
                  >
                    🗑
                  </button>
                </div>

                {vm.recording_url && (
                  <audio
                    className="voicemail__player"
                    controls
                    src={vm.recording_url}
                    onClick={(e) => e.stopPropagation()}
                  />
                )}

                {vm.transcription && (
                  <div className="voicemail__transcription">
                    "{vm.transcription}"
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
