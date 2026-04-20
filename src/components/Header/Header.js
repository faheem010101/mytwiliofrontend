import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';

const VERSION = '1.0.0';

export default function Header() {
  const { setActiveView, setShowUserProfile } = useApp();
  const [showDropdown, setShowDropdown] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const menuItems = [
    { icon: '📋', label: 'Call history', action: () => setActiveView('calls') },
    { icon: '📊', label: 'Analytics', action: () => {} },
    { separator: true },
    { icon: '✨', label: "What's new", action: () => {} },
    { icon: '🚀', label: 'Quick Start Guide', action: () => {} },
    { icon: '💬', label: 'Give feedback', action: () => {} },
    { icon: '❓', label: 'Help', action: () => {} },
    { separator: true },
  ];

  return (
    <header className="header">
      <div className="header__search">
        <span className="header__search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search Dialpad"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="header__actions">
        <button
          className="header__icon-btn"
          title="New call"
          onClick={() => setActiveView('dialer')}
        >
          📞
        </button>
        <button
          className="header__icon-btn"
          title="New message"
          onClick={() => setActiveView('messages')}
        >
          ✉
        </button>
        <button className="header__icon-btn" title="Video (coming soon)">
          📹
        </button>

        <div className="dropdown" ref={dropdownRef}>
          <button
            className="header__icon-btn"
            title="Settings"
            onClick={() => setShowDropdown((v) => !v)}
          >
            ⚙
          </button>

          {showDropdown && (
            <div className="dropdown__menu">
              {menuItems.map((item, i) =>
                item.separator ? (
                  <div key={i} className="dropdown__separator" />
                ) : (
                  <div
                    key={item.label}
                    className="dropdown__item"
                    onClick={() => {
                      item.action();
                      setShowDropdown(false);
                    }}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                )
              )}
              <div className="dropdown__version">Version {VERSION}</div>
            </div>
          )}
        </div>

        <button
          className="header__avatar"
          onClick={() => setShowUserProfile((v) => !v)}
          title="User profile"
        >
          U
          <span className="header__avatar-dot" />
        </button>
      </div>
    </header>
  );
}
