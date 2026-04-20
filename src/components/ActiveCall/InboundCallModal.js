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

export default function InboundCallModal({ onAccept, onDecline }) {
  const { inboundCall } = useCall();

  if (!inboundCall) return null;

  const displayName = inboundCall.contactName !== inboundCall.from
    ? inboundCall.contactName
    : inboundCall.from;

  return (
    <div className="inbound-call-modal">
      <div className="inbound-call-modal__label">📞 Incoming Call</div>

      <div className="inbound-call-modal__caller">
        <div
          className="avatar avatar--lg"
          style={{ background: getColor(displayName) }}
        >
          {getInitials(displayName)}
        </div>
        <div className="inbound-call-modal__caller-info">
          <div className="inbound-call-modal__caller-name">{displayName}</div>
          {inboundCall.contactName !== inboundCall.from && (
            <div className="inbound-call-modal__caller-number">{inboundCall.from}</div>
          )}
        </div>
      </div>

      <div className="inbound-call-modal__actions">
        <button className="inbound-call-modal__accept" onClick={onAccept}>
          📞 Accept
        </button>
        <button className="inbound-call-modal__decline" onClick={onDecline}>
          📵 Decline
        </button>
      </div>
    </div>
  );
}
