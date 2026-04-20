import React, { useState, useEffect, useRef, useCallback } from 'react';
import { fetchConversations, fetchThread, sendMessage } from '../../api/messages';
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
  const now = new Date();
  const diffDays = Math.floor((now - d) / 86400000);
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function NewMessageCompose({ onSend, onCancel }) {
  const [to, setTo] = useState('');
  const [body, setBody] = useState('');
  const { addToast } = useApp();

  async function handleSend() {
    if (!to.trim() || !body.trim()) return;
    try {
      await onSend(to.trim(), body.trim());
      onCancel();
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  return (
    <div className="messages__new-compose">
      <div className="messages__thread-header">
        <button onClick={onCancel} style={{ fontSize: 20 }}>←</button>
        <span className="messages__thread-name">New Message</span>
      </div>
      <div className="messages__field">
        <span className="messages__field-label">From</span>
        <span className="messages__field-input" style={{ color: 'var(--color-text-muted)' }}>
          {process.env.REACT_APP_TWILIO_PHONE_NUMBER || 'Your Twilio Number'}
        </span>
      </div>
      <div className="messages__field">
        <span className="messages__field-label">To</span>
        <input
          className="messages__field-input"
          type="tel"
          placeholder="Enter phone number"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          autoFocus
        />
      </div>
      <div style={{ flex: 1, padding: '16px' }}>
        <textarea
          className="messages__compose-input"
          style={{ width: '100%', minHeight: 120 }}
          placeholder="Type a message..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </div>
      <div className="messages__compose" style={{ borderTop: '1px solid var(--color-border)' }}>
        <button
          className="messages__send-btn"
          onClick={handleSend}
          disabled={!to.trim() || !body.trim()}
        >
          ➤
        </button>
      </div>
    </div>
  );
}

function ChatThread({ conversation, onSend, newMessages }) {
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const { addToast } = useApp();

  useEffect(() => {
    async function load() {
      if (!conversation) return;
      try {
        const { messages: msgs } = await fetchThread(conversation.counterpart);
        setMessages(msgs);
      } catch (err) {
        addToast('Failed to load messages', 'error');
      }
    }
    load();
  }, [conversation?.counterpart]);

  useEffect(() => {
    if (newMessages.length > 0) {
      const latest = newMessages[newMessages.length - 1];
      if (
        conversation &&
        (latest.from === conversation.counterpart || latest.to === conversation.counterpart)
      ) {
        setMessages((prev) => {
          const exists = prev.find((m) => m.id === latest.id);
          if (exists) return prev;
          return [...prev, {
            id: latest.id,
            direction: latest.direction,
            from_number: latest.from,
            to_number: latest.to,
            body: latest.body,
            created_at: latest.timestamp,
          }];
        });
      }
    }
  }, [newMessages, conversation]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend() {
    if (!body.trim() || sending) return;
    setSending(true);
    try {
      const result = await onSend(conversation.counterpart, body.trim());
      setMessages((prev) => [...prev, {
        id: result.id,
        direction: 'outbound',
        from_number: process.env.REACT_APP_TWILIO_PHONE_NUMBER || '',
        to_number: conversation.counterpart,
        body: body.trim(),
        created_at: new Date().toISOString(),
      }]);
      setBody('');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const displayName = conversation?.contact_name || conversation?.counterpart || '';

  return (
    <>
      <div className="messages__thread-header">
        <div className="avatar avatar--sm" style={{ background: getColor(displayName) }}>
          {getInitials(displayName)}
        </div>
        <div>
          <div className="messages__thread-name">{displayName}</div>
          {conversation?.contact_name && (
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
              {conversation.counterpart}
            </div>
          )}
        </div>
        <div className="messages__thread-actions">
          <button className="header__icon-btn" title="Call">📞</button>
        </div>
      </div>

      <div className="messages__bubbles">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`messages__bubble-wrap ${msg.direction === 'outbound' ? 'messages__bubble-wrap--outbound' : ''}`}
          >
            {msg.direction === 'inbound' && (
              <div className="avatar avatar--xs" style={{ background: getColor(displayName) }}>
                {getInitials(displayName)}
              </div>
            )}
            <div>
              <div className={`messages__bubble messages__bubble--${msg.direction}`}>
                {msg.body}
              </div>
              <div className="messages__bubble-time">{formatTime(msg.created_at)}</div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="messages__compose">
        <textarea
          className="messages__compose-input"
          rows={1}
          placeholder="Type a message..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          className="messages__send-btn"
          onClick={handleSend}
          disabled={!body.trim() || sending}
        >
          ➤
        </button>
      </div>
    </>
  );
}

export default function Messages({ newMessages }) {
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [composing, setComposing] = useState(false);
  const { addToast } = useApp();

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (newMessages.length > 0) {
      loadConversations();
    }
  }, [newMessages]);

  async function loadConversations() {
    try {
      const { conversations: data } = await fetchConversations();
      setConversations(data);
    } catch (err) {
      addToast('Failed to load conversations', 'error');
    }
  }

  async function handleSend(to, body) {
    const result = await sendMessage(to, body);
    await loadConversations();
    return result;
  }

  async function handleNewSend(to, body) {
    await sendMessage(to, body);
    await loadConversations();
    const found = conversations.find((c) => c.counterpart === to);
    if (found) setSelected(found);
  }

  return (
    <div className="messages">
      <div className="messages__list-panel">
        <div className="messages__list-header">
          <span className="messages__list-title">Messages</span>
          <button
            className="messages__new-btn"
            onClick={() => { setComposing(true); setSelected(null); }}
            title="New message"
          >
            +
          </button>
        </div>

        <div className="messages__list">
          {conversations.length === 0 ? (
            <div className="loading" style={{ padding: '24px' }}>No conversations yet</div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.counterpart}
                className={`messages__conv-item ${selected?.counterpart === conv.counterpart ? 'messages__conv-item--active' : ''}`}
                onClick={() => { setSelected(conv); setComposing(false); }}
              >
                <div
                  className="avatar avatar--md"
                  style={{ background: getColor(conv.contact_name || conv.counterpart) }}
                >
                  {getInitials(conv.contact_name || conv.counterpart)}
                </div>
                <div className="messages__conv-info">
                  <div className="messages__conv-name">
                    {conv.contact_name || conv.counterpart}
                  </div>
                  <div className="messages__conv-preview">{conv.last_body}</div>
                </div>
                <div className="messages__conv-meta">
                  <div className="messages__conv-time">{formatTime(conv.last_message_at)}</div>
                  {conv.unread_count > 0 && (
                    <div className="messages__unread-dot" />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="messages__thread">
        {composing ? (
          <NewMessageCompose onSend={handleNewSend} onCancel={() => setComposing(false)} />
        ) : selected ? (
          <ChatThread conversation={selected} onSend={handleSend} newMessages={newMessages} />
        ) : (
          <div className="messages__empty">
            <div className="messages__empty-icon">💬</div>
            <div>Select a conversation or start a new one</div>
          </div>
        )}
      </div>
    </div>
  );
}
