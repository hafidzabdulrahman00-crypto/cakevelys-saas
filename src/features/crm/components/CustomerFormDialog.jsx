import React, { useState } from 'react';
import { AlertBanner, Button } from '../../../components/ui';
import Modal from './Modal';

const EMPTY = {
  name: '',
  instagramHandle: '',
  phone: '',
  notes: '',
};

export default function CustomerFormDialog({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    onSubmit({
      name: form.name.trim(),
      instagramHandle: form.instagramHandle.trim() || '-',
      phone: form.phone.trim() || '-',
      notes: form.notes.trim(),
    });
    setForm(EMPTY);
  };

  return (
    <Modal
      open={open}
      title="Tambah Pelanggan & Catatan"
      subtitle="Catatan preferensi dan alergi tersimpan bersama data pelanggan."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="customer-form" disabled={!form.name.trim()}>
            Simpan Pelanggan
          </Button>
        </>
      }
    >
      <form id="customer-form" onSubmit={handleSubmit} className="stack-md">
        <div className="grid-2">
          <div className="field">
            <label>Nama Pelanggan *</label>
            <input
              className="input"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              placeholder="Contoh: Sari Simulasi"
            />
          </div>
          <div className="field">
            <label>Instagram / Handle</label>
            <input
              className="input"
              value={form.instagramHandle}
              onChange={(event) => update('instagramHandle', event.target.value)}
              placeholder="@nama.pelanggan"
            />
          </div>
        </div>

        <div className="field">
          <label>Nomor Telepon / WhatsApp</label>
          <input
            className="input"
            value={form.phone}
            onChange={(event) => update('phone', event.target.value)}
            placeholder="08xx-xxxx-xxxx"
          />
        </div>

        <div className="field">
          <label>Preferensi & Alergi</label>
          <textarea
            className="textarea"
            value={form.notes}
            onChange={(event) => update('notes', event.target.value)}
            placeholder="Contoh: Alergi kacang, suka cokelat tidak terlalu manis."
          />
          <span className="field-hint">Gunakan bahasa yang jelas agar tim dapur mudah membacanya.</span>
        </div>

        <AlertBanner
          tone="info"
          title="Data fiktif untuk simulasi"
          description="Gunakan hanya nama dan catatan contoh. Dilarang memasukkan data pelanggan asli Cakevelys."
        />
      </form>
    </Modal>
  );
}
