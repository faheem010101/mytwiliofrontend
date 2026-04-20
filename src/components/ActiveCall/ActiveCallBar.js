import React from 'react';
import { useCall } from '../../context/CallContext';

const AVATAR_COLORS = ['#7c3aed', '#2563eb', '#059669', '#dc2626'];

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

export default function ActiveCallBar() {
  const { activeCall, callDuration, isMuted, isOnHold, endCall, mute, hold, formatDuration } = useCall();

  if (!activeCall) return null;

  const displayName = activeCall.contactName || activeCall.to || activeCall.from || 'Unknown';

  return (
    <div className="active-call-bar">
      <div className="active-call-bar__info">
        <div
          className="avatar avatar--sm"
          style={{ background: getColor(displayName) }}
        >
          {getInitials(displayName)}
        </div>
        <div>
          <div className="active-call-bar__name">{displayName}</div>
          {activeCall.to && displayName !== activeCall.to && (
            <div className="active-call-bar__number">{activeCall.to}</div>
          )}
        </div>
      </div>

      <div className="active-call-bar__timer">{formatDuration(callDuration)}</div>

      <div className="active-call-bar__controls">
        <button
          className={`active-call-bar__btn ${isMuted ? 'active-call-bar__btn--active' : ''}`}
          onClick={mute}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? '🔇' : '🎤'} {isMuted ? 'Unmute' : 'Mute'}
        </button>

        <button
          className={`active-call-bar__btn ${isOnHold ? 'active-call-bar__btn--active' : ''}`}
          onClick={hold}
          title={isOnHold ? 'Resume' : 'Hold'}
        >
          ⏸ {isOnHold ? 'Resume' : 'Hold'}
        </button>

        <button
          className="active-call-bar__btn active-call-bar__btn--end"
          onClick={endCall}
          title="End call"
        >
          📵 End
        </button>
      </div>
    </div>
  );
}
