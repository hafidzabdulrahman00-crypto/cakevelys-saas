import React, { useState } from 'react';
import { Button } from '../../components/ui';

export default function CustomerFormModal({ isOpen, onClose, onAddCustomer }) {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Nama pelanggan wajib diisi.');
      return;
    }

    const formattedIg = instagramHandle.trim()
      ? instagramHandle.startsWith('@')
        ? instagramHandle.trim()
        : `@${instagramHandle.trim()}`
      : '-';

    onAddCustomer({
      name: name.trim(),
      instagramHandle: formattedIg,
      phone: phone.trim() || '-',
      notes: notes.trim(),
    });

    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(45, 34, 27, 0.65)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-md)',
          maxWidth: 480,
          width: '100%',
          overflow: 'hidden',
          border: '1px solid var(--border-soft)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-soft)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 18 }}>👤</span>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--cocoa)' }}>
              Tambah Pelanggan / Catatan Alergi
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 20,
              cursor: 'pointer',
              color: 'var(--cocoa-soft)',
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {errorMsg && (
            <div
              style={{
                background: 'var(--danger-bg)',
                border: '1px solid var(--danger-border)',
                color: 'var(--danger-text)',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: 12,
              }}
            >
              {errorMsg}
            </div>
          )}

          <div className="field">
            <label htmlFor="custName">Nama Lengkap Pelanggan *</label>
            <input
              id="custName"
              type="text"
              className="input"
              placeholder="Contoh: Rina Melati"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="custIg">Username Instagram</label>
              <input
                id="custIg"
                type="text"
                className="input"
                placeholder="@username.ig"
                value={instagramHandle}
                onChange={(e) => setInstagramHandle(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="custPhone">Nomor WhatsApp / HP</label>
              <input
                id="custPhone"
                type="text"
                className="input"
                placeholder="0812-xxxx-xxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="custNotes">Catatan Preferensi Rasa, Alergi & Karakteristik</label>
            <textarea
              id="custNotes"
              className="textarea"
              rows={3}
              placeholder="Contoh: Alergi kacang dan susu sapi (dairy-free), lebih suka rasa dark chocolate tidak terlalu manis..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="field-hint">
              Catatan ini akan otomatis muncul pada saat pembuatan atau pengecekan pesanan pelanggan terkait.
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 8,
              borderTop: '1px solid var(--border-soft)',
              paddingTop: 16,
            }}
          >
            <Button variant="secondary" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Simpan Pelanggan
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
