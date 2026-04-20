import React from 'react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';

const NAV_ITEMS = [
  { id: 'dialer', icon: '⌨', label: 'Dialer' },
  { id: 'calls', icon: '📞', label: 'Calls' },
  { id: 'messages', icon: '💬', label: 'Messages' },
  { id: 'contacts', icon: '👥', label: 'Contacts' },
  { id: 'voicemail', icon: '📨', label: 'Voicemail' },
  { id: 'settings', icon: '⚙', label: 'Settings' },
];

const BADGE_MAP = {
  calls: 'calls',
  messages: 'messages',
  voicemail: 'voicemails',
};

export default function Sidebar() {
  const { activeView, setActiveView, unreadCounts } = useApp();
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">D</div>

      <nav className="sidebar__nav">
        {NAV_ITEMS.map((item) => {
          const badgeKey = BADGE_MAP[item.id];
          const count = badgeKey ? unreadCounts[badgeKey] : 0;

          return (
            <button
              key={item.id}
              className={`sidebar__nav-item ${activeView === item.id ? 'sidebar__nav-item--active' : ''}`}
              onClick={() => setActiveView(item.id)}
              title={item.label}
            >
              {count > 0 && (
                <span className="sidebar__badge">
                  {count > 99 ? '99+' : count}
                </span>
              )}
              <span className="sidebar__nav-icon">{item.icon}</span>
              <span className="sidebar__nav-label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar__bottom">
        <button
          className="sidebar__theme-toggle"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? '☀' : '🌙'}
        </button>
      </div>
    </aside>
  );
}
