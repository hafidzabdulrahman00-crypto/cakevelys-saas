import React, { useState } from 'react';
import { AlertBanner, Button } from '../../../components/ui';
import Modal from './Modal';
import { normalizeLeadTime } from '../utils';

const EMPTY = {
  name: '',
  channel: 'offline',
  leadTimeDays: 0,
  isBackup: false,
  contact: '',
  notes: '',
};

export default function SupplierFormDialog({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleChannel = (channel) => {
    setForm((prev) => ({
      ...prev,
      channel,
      leadTimeDays: channel === 'online' && (!prev.leadTimeDays || Number(prev.leadTimeDays) === 0) ? 3 : prev.leadTimeDays,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    onSubmit({
      name: form.name.trim(),
      channel: form.channel,
      leadTimeDays: normalizeLeadTime(form.channel, form.leadTimeDays),
      isBackup: Boolean(form.isBackup),
      contact: form.contact.trim() || '-',
      notes: form.notes.trim(),
    });
    setForm(EMPTY);
  };

  return (
    <Modal
      open={open}
      title="Tambah Pemasok"
      subtitle="Bedakan kanal Online/Offline serta peran Utama/Cadangan."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="supplier-form" disabled={!form.name.trim()}>
            Simpan Pemasok
          </Button>
        </>
      }
    >
      <form id="supplier-form" onSubmit={handleSubmit} className="stack-md">
        <div className="field">
          <label>Nama Pemasok *</label>
          <input
            className="input"
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder="Contoh: Toko Bahan Kue Online Jaya"
          />
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Kanal Pemasok</label>
            <select className="select" value={form.channel} onChange={(event) => handleChannel(event.target.value)}>
              <option value="offline">Offline (beli langsung)</option>
              <option value="online">Online (kirim 3 sampai 4 hari)</option>
            </select>
          </div>
          <div className="field">
            <label>Estimasi Lead Time (hari)</label>
            <input
              className="input"
              type="number"
              min="0"
              value={form.leadTimeDays}
              onChange={(event) => update('leadTimeDays', event.target.value)}
            />
            <span className="field-hint">
              {form.channel === 'online' ? 'Umumnya 3–4 hari untuk pemasok online.' : 'Biasanya 0 hari (beli langsung).'}
            </span>
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
          <input
            type="checkbox"
            checked={form.isBackup}
            onChange={(event) => update('isBackup', event.target.checked)}
          />
          Tandai sebagai Pemasok Cadangan / Backup
        </label>

        <div className="field">
          <label>Kontak</label>
          <input
            className="input"
            value={form.contact}
            onChange={(event) => update('contact', event.target.value)}
            placeholder="Marketplace / WhatsApp / alamat toko"
          />
        </div>

        <div className="field">
          <label>Catatan</label>
          <textarea
            className="textarea"
            value={form.notes}
            onChange={(event) => update('notes', event.target.value)}
            placeholder="Contoh: pemasok utama whipped cream & topper."
          />
        </div>

        <AlertBanner
          tone="info"
          title="Catatan kontak pemasok"
          description="Simpan nama pemasok, kanal pengiriman, dan kontak yang diperlukan untuk pemesanan stok."
        />
      </form>
    </Modal>
  );
}
