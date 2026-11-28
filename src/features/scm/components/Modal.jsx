import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '../../../components/ui';

export default function Modal({ open, title, subtitle, onClose, children, footer, width = 620 }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="app-modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(45, 34, 27, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="app-modal-panel"
        style={{
          width: '100%',
          maxWidth: width,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-soft)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div
          className="app-modal-header"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
            padding: '18px 20px',
            borderBottom: '1px solid var(--border-soft)',
          }}
        >
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 800 }}>{title}</h2>
            {subtitle && (
              <p style={{ marginTop: 4, fontSize: 13, color: 'var(--text-muted)' }}>{subtitle}</p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Tutup dialog">
            <X size={16} />
          </Button>
        </div>

        <div className="app-modal-body" style={{ padding: '18px 20px' }}>{children}</div>

        {footer && (
          <div
            className="app-modal-footer"
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 8,
              flexWrap: 'wrap',
              padding: '14px 20px',
              borderTop: '1px solid var(--border-soft)',
              background: 'var(--bg-canvas)',
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
