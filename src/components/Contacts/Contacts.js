import React, { useState, useEffect, useCallback } from 'react';
import { fetchContacts, createContact, updateContact, deleteContact } from '../../api/contacts';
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

function ContactModal({ contact, onSave, onClose }) {
  const [form, setForm] = useState({
    name: contact?.name || '',
    phone: contact?.phone || '',
    email: contact?.email || '',
    company: contact?.company || '',
    notes: contact?.notes || '',
  });
  const [saving, setSaving] = useState(false);
  const { addToast } = useApp();

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    if (!form.name.trim() || !form.phone.trim()) {
      addToast('Name and phone are required', 'error');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal">
      <div className="modal__overlay" onClick={onClose} />
      <div className="modal__dialog">
        <div className="modal__header">
          <h2 className="modal__title">{contact ? 'Edit Contact' : 'Add Contact'}</h2>
          <button className="modal__close" onClick={onClose}>×</button>
        </div>

        <div className="modal__field">
          <label>Name *</label>
          <input className="modal__input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Full name" />
        </div>
        <div className="modal__field">
          <label>Phone *</label>
          <input className="modal__input" type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+1 (555) 000-0000" />
        </div>
        <div className="modal__field">
          <label>Email</label>
          <input className="modal__input" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="email@example.com" />
        </div>
        <div className="modal__field">
          <label>Company</label>
          <input className="modal__input" value={form.company} onChange={(e) => set('company', e.target.value)} placeholder="Company name" />
        </div>
        <div className="modal__field">
          <label>Notes</label>
          <textarea className="modal__textarea" value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Notes..." />
        </div>

        <div className="modal__actions">
          <button className="btn btn--secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : 'Save Contact'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ContactProfile({ contact, onCall, onMessage, onEdit, onDelete }) {
  return (
    <div className="contacts__profile">
      <div className="contacts__profile-header">
        <div
          className="avatar avatar--xl"
          style={{ background: getColor(contact.name) }}
        >
          {getInitials(contact.name)}
        </div>
        <div className="contacts__profile-name">{contact.name}</div>
        {contact.company && (
          <div className="contacts__profile-phone text-muted">{contact.company}</div>
        )}
        <div className="contacts__profile-phone">{contact.phone}</div>

        <div className="contacts__profile-actions">
          <button
            className="contacts__profile-action contacts__profile-action--ghost"
            onClick={() => onCall(contact.phone, contact.name)}
            title="Call"
          >
            📞 Call
          </button>
          <button
            className="contacts__profile-action contacts__profile-action--ghost"
            onClick={() => onMessage(contact.phone)}
            title="Message"
          >
            💬 Message
          </button>
          <button
            className="contacts__profile-action contacts__profile-action--primary"
            onClick={onEdit}
          >
            Edit contact
          </button>
          <button
            className="contacts__profile-action contacts__profile-action--danger"
            onClick={() => {
              if (window.confirm(`Delete ${contact.name}?`)) onDelete(contact.id);
            }}
          >
            Block / Delete
          </button>
        </div>
      </div>

      <div className="contacts__profile-section">
        <div className="contacts__profile-section-title">Contact Details</div>
        {contact.phone && (
          <div className="contacts__profile-field">
            <span className="contacts__profile-field-label">Phone</span>
            <span>{contact.phone}</span>
          </div>
        )}
        {contact.email && (
          <div className="contacts__profile-field">
            <span className="contacts__profile-field-label">Email</span>
            <span>{contact.email}</span>
          </div>
        )}
        {contact.company && (
          <div className="contacts__profile-field">
            <span className="contacts__profile-field-label">Company</span>
            <span>{contact.company}</span>
          </div>
        )}
      </div>

      {contact.notes && (
        <div className="contacts__profile-section">
          <div className="contacts__profile-section-title">Notes</div>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
            {contact.notes}
          </p>
        </div>
      )}

      <div className="contacts__profile-section">
        <div className="contacts__profile-section-title">Media</div>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>No media shared yet</p>
      </div>

      <div className="contacts__profile-section">
        <div className="contacts__profile-section-title">Links</div>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>No links shared yet</p>
      </div>
    </div>
  );
}

export default function Contacts({ onCall, onMessage }) {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editContact, setEditContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useApp();

  const load = useCallback(async () => {
    try {
      const { contacts: data } = await fetchContacts(search);
      setContacts(data);
    } catch (err) {
      addToast('Failed to load contacts', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, addToast]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  async function handleSave(form) {
    if (editContact) {
      const { contact } = await updateContact(editContact.id, form);
      setContacts((prev) => prev.map((c) => c.id === contact.id ? contact : c));
      if (selected?.id === contact.id) setSelected(contact);
      addToast('Contact updated', 'success');
    } else {
      const { contact } = await createContact(form);
      setContacts((prev) => [contact, ...prev]);
      addToast('Contact created', 'success');
    }
  }

  async function handleDelete(id) {
    try {
      await deleteContact(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
      if (selected?.id === id) setSelected(null);
      addToast('Contact deleted', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  function openAdd() {
    setEditContact(null);
    setShowModal(true);
  }

  function openEdit() {
    setEditContact(selected);
    setShowModal(true);
  }

  return (
    <div className="contacts">
      <div className="contacts__list-panel">
        <div className="contacts__list-header">
          <div className="contacts__search">
            <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>🔍</span>
            <input
              placeholder="Search contacts"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="contacts__add-btn" onClick={openAdd} title="Add contact">+</button>
        </div>

        <div className="contacts__list">
          {loading ? (
            <div className="loading"><div className="loading__spinner" /></div>
          ) : contacts.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
              {search ? 'No contacts found' : 'No contacts yet'}
            </div>
          ) : (
            contacts.map((c) => (
              <div
                key={c.id}
                className={`contacts__item ${selected?.id === c.id ? 'contacts__item--active' : ''}`}
                onClick={() => setSelected(c)}
              >
                <div
                  className="avatar avatar--md"
                  style={{ background: c.avatar_color || getColor(c.name) }}
                >
                  {getInitials(c.name)}
                </div>
                <div className="contacts__item-info">
                  <div className="contacts__item-name">{c.name}</div>
                  <div className="contacts__item-phone">{c.phone}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {selected ? (
        <ContactProfile
          contact={selected}
          onCall={onCall}
          onMessage={onMessage}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      ) : (
        <div className="contacts__empty">
          <div style={{ fontSize: 48, opacity: 0.3 }}>👥</div>
          <div>Select a contact to view details</div>
        </div>
      )}

      {showModal && (
        <ContactModal
          contact={editContact}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditContact(null); }}
        />
      )}
    </div>
  );
}
