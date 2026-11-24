import React, { useEffect, useState } from 'react';
import { QrCode, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  PageHeader,
  formatRupiah,
} from '../../components/ui';
import {
  convertStaticToDynamicQris,
  DEMO_STATIC_QRIS,
  generateQrisDataUrl,
} from '../../utils/qris';

export default function SettingsPage() {
  const { currentTenant, updateTenantSettings, resetDemoData } = useStore();

  const [form, setForm] = useState({
    name: currentTenant.name,
    tagline: currentTenant.tagline,
    maxOrdersPerDay: currentTenant.maxOrdersPerDay,
    maxHoursPerDay: currentTenant.maxHoursPerDay,
    paymentDeadlineHours: currentTenant.paymentDeadlineHours,
    monthlyOverheadEstimate: currentTenant.monthlyOverheadEstimate,
    termsText: currentTenant.termsText,
    staticQrisString: currentTenant.staticQrisString,
    bankFallbackInfo: currentTenant.bankFallbackInfo,
  });

  const [savedNotice, setSavedNotice] = useState('');
  const [testAmount, setTestAmount] = useState(240000);
  const [qrisPreview, setQrisPreview] = useState({ ok: false, dataUrl: '', meta: null, error: '' });

  // Sinkronkan form saat user berpindah toko (multi-tenant)
  useEffect(() => {
    setForm({
      name: currentTenant.name,
      tagline: currentTenant.tagline,
      maxOrdersPerDay: currentTenant.maxOrdersPerDay,
      maxHoursPerDay: currentTenant.maxHoursPerDay,
      paymentDeadlineHours: currentTenant.paymentDeadlineHours,
      monthlyOverheadEstimate: currentTenant.monthlyOverheadEstimate,
      termsText: currentTenant.termsText,
      staticQrisString: currentTenant.staticQrisString,
      bankFallbackInfo: currentTenant.bankFallbackInfo,
    });
    setSavedNotice('');
  }, [currentTenant]);

  // Live konversi Opsi 2: QRIS Statis -> QRIS Dinamis "Nominal Pas"
  useEffect(() => {
    let active = true;
    const result = convertStaticToDynamicQris(form.staticQrisString, testAmount);
    if (!result.ok) {
      setQrisPreview({ ok: false, dataUrl: '', meta: null, error: result.error });
      return undefined;
    }
    generateQrisDataUrl(result.dynamicQris)
      .then((url) => {
        if (active) {
          setQrisPreview({ ok: true, dataUrl: url, meta: result, error: '' });
        }
      })
      .catch(() => {
        if (active) {
          setQrisPreview({ ok: false, dataUrl: '', meta: null, error: 'Gagal merender gambar QRIS.' });
        }
      });
    return () => {
      active = false;
    };
  }, [form.staticQrisString, testAmount]);

  const handleSave = (e) => {
    e.preventDefault();
    updateTenantSettings({
      ...form,
      maxOrdersPerDay: Math.max(1, Number(form.maxOrdersPerDay) || 5),
      maxHoursPerDay: Math.max(1, Number(form.maxHoursPerDay) || 9),
      paymentDeadlineHours: Math.max(1, Number(form.paymentDeadlineHours) || 6),
      monthlyOverheadEstimate: Math.max(0, Number(form.monthlyOverheadEstimate) || 0),
    });
    setSavedNotice('Pengaturan toko berhasil disimpan untuk bisnis aktif ini.');
  };

  return (
    <div className="stack-md">
      <PageHeader
        title="Pengaturan Toko SaaS & QRIS Dinamis"
        subtitle="Setiap toko (tenant) di platform SaaS mengatur profil, kapasitas slot, ketentuan usaha, dan QRIS Statisnya sendiri."
        module="SaaS Multi-Tenant"
        actions={
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              if (window.confirm('Kembalikan seluruh data simulasi ke kondisi awal?')) {
                resetDemoData();
              }
            }}
          >
            <RotateCcw size={14} /> Reset Data Simulasi
          </Button>
        }
      />

      {savedNotice && <AlertBanner tone="success" title="Tersimpan!" description={savedNotice} />}

      <div className="grid-2">
        {/* Form Pengaturan Profil & Kapasitas */}
        <Card
          title="Profil, Kapasitas Slot & Ketentuan Usaha"
          subtitle={`Berlaku khusus untuk Tenant ID: ${currentTenant.id}`}
        >
          <form className="stack-md" onSubmit={handleSave}>
            <div className="field">
              <label htmlFor="store-name">Nama Toko</label>
              <input
                id="store-name"
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="store-tagline">Tagline / Deskripsi Singkat</label>
              <input
                id="store-tagline"
                className="input"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="max-orders">Kuota Pesanan / Hari</label>
                <input
                  id="max-orders"
                  type="number"
                  min="1"
                  max="50"
                  className="input"
                  value={form.maxOrdersPerDay}
                  onChange={(e) => setForm({ ...form, maxOrdersPerDay: e.target.value })}
                />
                <span className="field-hint">Notulen Cakevelys: 5–6 order/hari.</span>
              </div>

              <div className="field">
                <label htmlFor="max-hours">Batas Jam Kerja / Hari</label>
                <input
                  id="max-hours"
                  type="number"
                  min="1"
                  max="24"
                  className="input"
                  value={form.maxHoursPerDay}
                  onChange={(e) => setForm({ ...form, maxHoursPerDay: e.target.value })}
                />
                <span className="field-hint">Cake ±3,5–6 jam; Cookies/Mentai ±1–2 jam.</span>
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="deadline-hours">Batas Waktu Bayar (Jam)</label>
                <input
                  id="deadline-hours"
                  type="number"
                  min="1"
                  max="72"
                  className="input"
                  value={form.paymentDeadlineHours}
                  onChange={(e) => setForm({ ...form, paymentDeadlineHours: e.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="overhead">Estimasi Listrik & Air / Bulan (Rp)</label>
                <input
                  id="overhead"
                  type="number"
                  min="0"
                  step="10000"
                  className="input"
                  value={form.monthlyOverheadEstimate}
                  onChange={(e) => setForm({ ...form, monthlyOverheadEstimate: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="terms-text">Ketentuan Usaha (*Notes / Disclaimer* untuk Pelanggan)</label>
              <textarea
                id="terms-text"
                className="textarea"
                rows="5"
                value={form.termsText}
                onChange={(e) => setForm({ ...form, termsText: e.target.value })}
              />
              <span className="field-hint">
                Tampil di halaman pemesanan pelanggan agar aturan no-cancel, reschedule H-1, & 100% homemade jelas sejak awal.
              </span>
            </div>

            <div className="field">
              <label htmlFor="qris-string">String Payload QRIS Statis Toko (EMVCo)</label>
              <textarea
                id="qris-string"
                className="textarea"
                rows="3"
                value={form.staticQrisString}
                onChange={(e) => setForm({ ...form, staticQrisString: e.target.value })}
              />
              <div className="row-between">
                <span className="field-hint">Gunakan string demo fiktif untuk tugas kuliah & presentasi.</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setForm({ ...form, staticQrisString: DEMO_STATIC_QRIS })}
                >
                  Pakai QRIS Demo Fiktif
                </Button>
              </div>
            </div>

            <div className="field">
              <label htmlFor="bank-fallback">Info Rekening Cadangan (Opsional)</label>
              <input
                id="bank-fallback"
                className="input"
                value={form.bankFallbackInfo}
                onChange={(e) => setForm({ ...form, bankFallbackInfo: e.target.value })}
              />
            </div>

            <Button type="submit" variant="primary">
              <Save size={16} /> Simpan Pengaturan Toko
            </Button>
          </form>
        </Card>

        {/* Live Tester Opsi 2: QRIS Dinamis Nominal Pas */}
        <div className="stack-md">
          <Card
            title="Simulator Langsung — QRIS Dinamis 'Nominal Pas' (Opsi 2)"
            subtitle="Mengubah QRIS statis menjadi QRIS dinamis dengan nominal rupiah terkunci otomatis (CRC-16 EMVCo, Rp0 biaya payment gateway)."
            action={<QrCode size={18} color="var(--primary)" />}
          >
            <div className="stack-md">
              <div className="field">
                <label htmlFor="test-amount">Coba Masukkan Nominal Tagihan (Rp)</label>
                <input
                  id="test-amount"
                  type="number"
                  min="1000"
                  step="5000"
                  className="input"
                  value={testAmount}
                  onChange={(e) => setTestAmount(e.target.value)}
                />
                <div className="row-gap" style={{ marginTop: 4 }}>
                  {[135000, 185000, 240000].map((preset) => (
                    <Button key={preset} variant="secondary" size="sm" onClick={() => setTestAmount(preset)}>
                      {formatRupiah(preset)}
                    </Button>
                  ))}
                </div>
              </div>

              {qrisPreview.ok ? (
                <div className="qris-box">
                  <div className="row-gap">
                    <Badge tone="success">QRIS Dinamis Valid (Tag 01=12)</Badge>
                    <Badge tone="info">CRC-16: {qrisPreview.meta.crc}</Badge>
                  </div>
                  <img
                    src={qrisPreview.dataUrl}
                    alt="Pratinjau QRIS Dinamis Nominal Pas"
                    className="qris-img"
                  />
                  <div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {qrisPreview.meta.merchantName} {qrisPreview.meta.merchantCity ? `• ${qrisPreview.meta.merchantCity}` : ''}
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>
                      {formatRupiah(qrisPreview.meta.amount)}
                    </div>
                  </div>
                  {qrisPreview.meta.isDemo && (
                    <AlertBanner
                      tone="warning"
                      title="QRIS Simulasi Fiktif"
                      description="Ini adalah payload QRIS dummy untuk demonstrasi tugas kuliah (tidak terhubung ke rekening nyata)."
                    />
                  )}
                  <div className="code-block">{qrisPreview.meta.dynamicQris}</div>
                </div>
              ) : (
                <AlertBanner tone="danger" title="QRIS Tidak Valid" description={qrisPreview.error} />
              )}
            </div>
          </Card>

          <Card
            title="Keamanan Multi-Bisnis SaaS (Cloudflare Workers + D1)"
            subtitle="Bagaimana arsitektur All-in-One Cloudflare menjamin Toko A tidak pernah melihat data Toko B."
            action={<ShieldCheck size={18} color="var(--success-text)" />}
          >
            <ul className="checklist-list" style={{ marginTop: 0 }}>
              <li>
                <strong>Browser tidak pernah menyentuh database D1 secara langsung:</strong> seluruh akses data lewat API server di <code>worker/index.js</code>.
              </li>
              <li>
                Setiap tabel bisnis menyimpan <code>business_id</code> (aktif: <code>{currentTenant.id}</code>) dan semua query SQL memakai <em>parameterized binding</em> <code>WHERE business_id = ?</code>.
              </li>
              <li>
                Konverter QRIS Dinamis Opsi 2 tidak menyimpan <em>API Key</em> rahasia apa pun di browser sehingga 100% aman di repositori GitHub dan Cloudflare Workers.
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
