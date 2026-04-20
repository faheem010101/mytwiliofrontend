import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

function Toggle({ active, onChange }) {
  return (
    <div className={`toggle ${active ? 'toggle--active' : ''}`} onClick={onChange}>
      <div className="toggle__thumb" />
    </div>
  );
}

const TABS = ['Profile', 'Preferences', 'Devices'];

export default function UserProfile() {
  const { setShowUserProfile } = useApp();
  const [activeTab, setActiveTab] = useState('Profile');
  const [dnd, setDnd] = useState(false);
  const [workLocation, setWorkLocation] = useState('Office');

  const twilioNumber = process.env.REACT_APP_TWILIO_PHONE_NUMBER || '+1 (800) 000-0000';

  return (
    <aside className="user-profile">
      <div className="user-profile__header">
        <div className="user-profile__avatar-wrap">
          <div className="avatar avatar--lg" style={{ background: '#10b981' }}>
            U
          </div>
          <div className="user-profile__status-dot" />
        </div>
        <div className="user-profile__name">Dialpad User</div>
        <div className="user-profile__status">● Available</div>
      </div>

      <div className="user-profile__tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`user-profile__tab ${activeTab === tab ? 'user-profile__tab--active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="user-profile__body">
        {activeTab === 'Profile' && (
          <>
            <div>
              <div className="user-profile__section-title">Status</div>
              <div className="user-profile__row">
                <span>Do Not Disturb</span>
                <Toggle active={dnd} onChange={() => setDnd((v) => !v)} />
              </div>
            </div>

            <div>
              <div className="user-profile__section-title">Working Location</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['Office', 'Remote', 'Travel'].map((loc) => (
                  <button
                    key={loc}
                    onClick={() => setWorkLocation(loc)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 'var(--radius-full)',
                      border: '1px solid var(--color-border)',
                      fontSize: 12,
                      fontWeight: 500,
                      cursor: 'pointer',
                      background: workLocation === loc ? 'var(--color-accent-primary)' : 'transparent',
                      color: workLocation === loc ? 'white' : 'var(--color-text-secondary)',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="user-profile__section-title">Phone Numbers</div>
              <div className="user-profile__phone-number">{twilioNumber}</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
                Primary · Twilio
              </div>
            </div>
          </>
        )}

        {activeTab === 'Preferences' && (
          <>
            <div>
              <div className="user-profile__section-title">Notifications</div>
              <div className="user-profile__row">
                <span>Inbound calls</span>
                <Toggle active={true} onChange={() => {}} />
              </div>
              <div className="user-profile__row">
                <span>Voicemails</span>
                <Toggle active={true} onChange={() => {}} />
              </div>
              <div className="user-profile__row">
                <span>SMS messages</span>
                <Toggle active={true} onChange={() => {}} />
              </div>
            </div>
            <div>
              <div className="user-profile__section-title">Call Forwarding</div>
              <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Not configured</p>
            </div>
          </>
        )}

        {activeTab === 'Devices' && (
          <>
            <div>
              <div className="user-profile__section-title">Connected Devices</div>
              <div style={{
                padding: '10px 12px',
                background: 'var(--color-bg-hover)',
                borderRadius: 'var(--radius-sm)',
                fontSize: 13,
              }}>
                <div style={{ fontWeight: 500 }}>This Browser</div>
                <div style={{ color: 'var(--color-success)', fontSize: 12, marginTop: 2 }}>● Active</div>
              </div>
            </div>
            <button
              style={{
                width: '100%',
                padding: '9px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
                fontSize: 13,
                color: 'var(--color-text-secondary)',
                cursor: 'pointer',
              }}
            >
              Run System Test
            </button>
          </>
        )}
      </div>

      <div className="user-profile__footer">
        <button className="user-profile__footer-btn user-profile__footer-btn--danger">
          ⬡ Sign out
        </button>
      </div>
    </aside>
  );
}
