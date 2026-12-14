import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, QrCode, RotateCcw, Save, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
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
import { isBentoVariant } from '../../utils/uiVariant';
import SegmentedControl from '../../components/SegmentedControl';

export default function SettingsPage({ vendorSession = null }) {
  const isBentoAdmin = isBentoVariant();
  const [settingsTab, setSettingsTab] = useState('general');
  const {
    currentTenant,
    updateTenantSettings,
    registerVendorAccount,
    changeVendorAccountPassword,
    toggleVendorAccount,
    deleteVendorAccount,
    rotateOwnerAuthCode,
    resetDemoData,
  } = useStore();

  const [newAccName, setNewAccName] = useState('');
  const [newAccUser, setNewAccUser] = useState('');
  const [newAccPass, setNewAccPass] = useState('');
  const [newAccRole, setNewAccRole] = useState('admin');
  const [accError, setAccError] = useState('');

  // Inline password update per account
  const [editingPassId, setEditingPassId] = useState('');
  const [editingPassVal, setEditingPassVal] = useState('');
  const [showEditingPass, setShowEditingPass] = useState(false);

  // Rotate secret owner auth code
  const [rotateCurrentPass, setRotateCurrentPass] = useState('');
  const [rotateNewCode, setRotateNewCode] = useState('');
  const [showRotateCode, setShowRotateCode] = useState(false);
  const [rotateError, setRotateError] = useState('');

  const vendorAccounts = currentTenant.vendorAccounts || [];

  const [form, setForm] = useState({
    name: currentTenant.name,
    tagline: currentTenant.tagline,
    whatsappNumber: currentTenant.whatsappNumber || '',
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
      whatsappNumber: currentTenant.whatsappNumber || '',
      maxOrdersPerDay: currentTenant.maxOrdersPerDay,
      maxHoursPerDay: currentTenant.maxHoursPerDay,
      paymentDeadlineHours: currentTenant.paymentDeadlineHours,
      monthlyOverheadEstimate: currentTenant.monthlyOverheadEstimate,
      termsText: currentTenant.termsText,
      staticQrisString: currentTenant.staticQrisString,
      bankFallbackInfo: currentTenant.bankFallbackInfo,
    });
    setSavedNotice('');
  }, [currentTenant.id]);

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

  const handleAddVendorAccount = async (e) => {
    e.preventDefault();
    setAccError('');
    const res = await registerVendorAccount({
      tenantId: currentTenant.id,
      displayName: newAccName,
      username: newAccUser,
      password: newAccPass,
      role: newAccRole,
    });
    if (!res.ok) {
      setAccError(res.error);
      return;
    }
    setNewAccName('');
    setNewAccUser('');
    setNewAccPass('');
    setNewAccRole('admin');
    setSavedNotice(`Akun vendor "${res.account.displayName}" (${res.account.username}) berhasil dibuat.`);
  };

  const handleSaveAccountPassword = async (acc) => {
    setAccError('');
    const res = await changeVendorAccountPassword({
      accountId: acc.id,
      newPassword: editingPassVal,
    });
    if (!res.ok) {
      setAccError(res.error);
      return;
    }
    setEditingPassId('');
    setEditingPassVal('');
    setShowEditingPass(false);
    setSavedNotice(`Kata sandi akun "${acc.displayName}" (${acc.username}) berhasil diperbarui.`);
  };

  const handleRotateAuthCode = async (e) => {
    e.preventDefault();
    setRotateError('');
    const res = await rotateOwnerAuthCode({
      currentPassword: rotateCurrentPass,
      newAuthCode: rotateNewCode,
    });
    if (!res.ok) {
      setRotateError(res.error);
      return;
    }
    setRotateCurrentPass('');
    setRotateNewCode('');
    setShowRotateCode(false);
    setSavedNotice('Kode Otorisasi Rahasia Pemilik berhasil diperbarui dan dienkripsi SHA-256.');
  };

  return (
    <div className={`stack-md ${isBentoAdmin ? 'cb-admin-page' : ''}`.trim()}>
      <PageHeader
        title={isBentoAdmin ? 'Pengaturan' : 'Pengaturan Toko & QRIS Dinamis'}
        subtitle={
          isBentoAdmin
            ? 'Profil dapur, kuota harian, dan QRIS dinamis'
            : 'Atur profil toko, kapasitas slot harian, ketentuan usaha, dan payload QRIS Statis.'
        }
        actions={
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              if (window.confirm('Kembalikan seluruh data toko ke kondisi awal?')) {
                resetDemoData();
              }
            }}
          >
            <RotateCcw size={14} /> {isBentoAdmin ? 'Reset Data Awal' : 'Muat Ulang Data Awal'}
          </Button>
        }
      />

      {savedNotice && <AlertBanner tone="success" title="Tersimpan!" description={savedNotice} />}

      <div className={isBentoAdmin ? 'cb-admin-grid' : 'grid-2'}>
        {/* Form Pengaturan Profil & Kapasitas */}
        <Card
          className={isBentoAdmin ? 'cb-admin-span-7' : ''}
          title={isBentoAdmin ? 'Konfigurasi Toko' : 'Profil, Kapasitas Slot & Ketentuan Usaha'}
          subtitle={isBentoAdmin ? currentTenant.name : `Berlaku khusus untuk Tenant ID: ${currentTenant.id}`}
          action={
            isBentoAdmin ? (
              <SegmentedControl
                ariaLabel="Bagian pengaturan"
                value={settingsTab}
                onChange={setSettingsTab}
                options={[
                  { id: 'general', label: 'Profil' },
                  { id: 'payment', label: 'QRIS' },
                  { id: 'accounts', label: `Akun (${vendorAccounts.length})` },
                ]}
              />
            ) : undefined
          }
        >
          {(!isBentoAdmin || settingsTab !== 'accounts') && (
          <form className="stack-md" onSubmit={handleSave}>
            {(!isBentoAdmin || settingsTab === 'general') && (
              <div key="set-general" className={isBentoAdmin ? 'cb-tab-panel stack-md' : 'stack-md'}>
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
                  <label htmlFor="store-tagline">Tagline</label>
                  <input
                    id="store-tagline"
                    className="input"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label htmlFor="store-whatsapp">Nomor WhatsApp Admin (format 628...)</label>
                  <input
                    id="store-whatsapp"
                    className="input"
                    placeholder="Contoh: 6281234567890"
                    value={form.whatsappNumber}
                    onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                  />
                  {!isBentoAdmin && (
                    <span className="field-hint">
                      Digunakan sebagai tujuan otomatis tombol konfirmasi pesanan, ubah jadwal H-1, dan komplain WhatsApp pelanggan.
                    </span>
                  )}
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
                    {!isBentoAdmin && (
                      <span className="field-hint">Standar kapasitas Cakevelys: 5 sampai 6 pesanan per hari.</span>
                    )}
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
                    {!isBentoAdmin && (
                      <span className="field-hint">Cake ±3,5–6 jam; Cookies/Mentai ±1–2 jam.</span>
                    )}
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
                    <label htmlFor="overhead">Overhead / Bulan (Rp)</label>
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
              </div>
            )}

            {(!isBentoAdmin || settingsTab === 'payment') && (
              <div key="set-payment" className={isBentoAdmin ? 'cb-tab-panel stack-md' : 'stack-md'}>
                <div className="field">
                  <label htmlFor="terms-text">Ketentuan Usaha untuk Pelanggan</label>
                  <textarea
                    id="terms-text"
                    className="textarea"
                    rows={isBentoAdmin ? 4 : 5}
                    value={form.termsText}
                    onChange={(e) => setForm({ ...form, termsText: e.target.value })}
                  />
                  {!isBentoAdmin && (
                    <span className="field-hint">
                      Tampil di halaman pemesanan pelanggan agar aturan no-cancel, reschedule H-1, &amp; 100% homemade jelas sejak awal.
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="qris-string">Payload QRIS Statis (EMVCo)</label>
                  <textarea
                    id="qris-string"
                    className="textarea"
                    rows="3"
                    value={form.staticQrisString}
                    onChange={(e) => setForm({ ...form, staticQrisString: e.target.value })}
                  />
                  <div className="row-between">
                    <span className="field-hint">String EMVCo QRIS resmi merchant Cakevelys (NMID: ID1021117240601).</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setForm({ ...form, staticQrisString: DEMO_STATIC_QRIS })}
                    >
                      Muat QRIS Resmi Cakevelys
                    </Button>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="bank-fallback">Rekening Cadangan (Opsional)</label>
                  <input
                    id="bank-fallback"
                    className="input"
                    value={form.bankFallbackInfo}
                    onChange={(e) => setForm({ ...form, bankFallbackInfo: e.target.value })}
                  />
                </div>
              </div>
            )}

            <Button type="submit" variant="primary">
              <Save size={16} /> Simpan Pengaturan
            </Button>
          </form>
          )}

          {(!isBentoAdmin || settingsTab === 'accounts') && (
            <div
              key="set-accounts"
              className={`stack-md ${isBentoAdmin ? 'cb-tab-panel' : ''}`.trim()}
              style={!isBentoAdmin ? { marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-soft)' } : undefined}
            >
              {!isBentoAdmin && (
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700 }}>Akun Login Portal Vendor ({vendorAccounts.length})</h3>
                  <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    Hanya akun terdaftar di bawah ini yang dapat masuk ke Portal Vendor {currentTenant.name}.
                  </p>
                </div>
              )}

              <div className="stack-sm">
                {vendorAccounts.map((acc) => {
                  const isSelf = vendorSession?.accountId === acc.id;
                  const isActive = acc.active !== false;
                  const isEditingPass = editingPassId === acc.id;
                  return (
                    <div key={acc.id} className="cb-voucher-admin-card" style={{ padding: '12px 14px' }}>
                      <div className="row-between" style={{ gap: 10, flexWrap: 'wrap' }}>
                        <div>
                          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 13.5 }}>{acc.displayName}</strong>
                            <Badge tone={acc.role === 'owner' ? 'info' : 'neutral'}>
                              {acc.role === 'owner' ? 'Pemilik' : 'Admin Operasional'}
                            </Badge>
                            {isSelf && <Badge tone="success">Sedang Login</Badge>}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                            {acc.username}
                          </div>
                        </div>

                        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              if (isEditingPass) {
                                setEditingPassId('');
                                setEditingPassVal('');
                              } else {
                                setEditingPassId(acc.id);
                                setEditingPassVal('');
                                setAccError('');
                              }
                            }}
                          >
                            <KeyRound size={12} aria-hidden="true" />
                            <span>{isEditingPass ? 'Tutup' : 'Ubah Sandi'}</span>
                          </Button>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isActive}
                            aria-label={`Aktifkan akun ${acc.displayName}`}
                            disabled={isSelf}
                            className={`cb-switch ${isActive ? 'is-on' : ''}`.trim()}
                            onClick={() => toggleVendorAccount(acc.id)}
                          >
                            <span className="cb-switch-thumb" />
                          </button>
                          {!isSelf && vendorAccounts.length > 1 && (
                            <Button
                              size="sm"
                              variant="ghost"
                              style={{ color: 'var(--danger-text)' }}
                              onClick={() => deleteVendorAccount(acc.id)}
                            >
                              <Trash2 size={13} aria-hidden="true" />
                            </Button>
                          )}
                        </div>
                      </div>

                      {isEditingPass && (
                        <div className="cb-inline-pass-box">
                          <div className="cb-pass-input-wrap" style={{ flex: 1, minWidth: 180 }}>
                            <input
                              type={showEditingPass ? 'text' : 'password'}
                              className="input"
                              placeholder={`Kata sandi baru ${acc.displayName} (min. 6)`}
                              value={editingPassVal}
                              onChange={(e) => setEditingPassVal(e.target.value)}
                              autoComplete="new-password"
                            />
                            <button
                              type="button"
                              className="cb-pass-eye-btn"
                              aria-label={showEditingPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                              onClick={() => setShowEditingPass((v) => !v)}
                            >
                              {showEditingPass ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                            </button>
                          </div>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleSaveAccountPassword(acc)}
                          >
                            Simpan Sandi
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <form className="stack-sm" onSubmit={handleAddVendorAccount} style={{ paddingTop: 10, borderTop: '1px solid var(--border-soft)' }}>
                <strong style={{ fontSize: 13 }}>Tambah Akun Vendor Baru</strong>
                {accError && <AlertBanner tone="danger" title="Gagal" description={accError} />}
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="settings-acc-name">Nama Vendor</label>
                    <input
                      id="settings-acc-name"
                      className="input"
                      placeholder="Contoh: Admin Kasir"
                      value={newAccName}
                      onChange={(e) => setNewAccName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="settings-acc-role">Peran</label>
                    <select
                      id="settings-acc-role"
                      className="select"
                      value={newAccRole}
                      onChange={(e) => setNewAccRole(e.target.value)}
                    >
                      <option value="admin">Admin Operasional</option>
                      <option value="owner">Pemilik (Akses Penuh)</option>
                    </select>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="settings-acc-user">Username / Email</label>
                    <input
                      id="settings-acc-user"
                      className="input"
                      placeholder="Contoh: kasir@cakevelys.id"
                      value={newAccUser}
                      onChange={(e) => setNewAccUser(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="settings-acc-pass">Kata Sandi (min. 6)</label>
                    <input
                      id="settings-acc-pass"
                      type="password"
                      className="input"
                      placeholder="Minimal 6 karakter"
                      value={newAccPass}
                      onChange={(e) => setNewAccPass(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" variant="secondary" size="sm" style={{ alignSelf: 'flex-start' }}>
                  <UserPlus size={14} aria-hidden="true" />
                  <span>Buat Akun Vendor</span>
                </Button>
              </form>

              <form className="cb-security-box stack-sm" onSubmit={handleRotateAuthCode}>
                <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <div className="row-gap">
                    <Lock size={14} color="var(--primary)" aria-hidden="true" />
                    <strong style={{ fontSize: 13 }}>Kode Otorisasi Rahasia Pemilik</strong>
                  </div>
                  <Badge tone="success">Terenkripsi SHA-256</Badge>
                </div>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  Kode otorisasi dipakai untuk validasi fitur <strong>Lupa Sandi</strong> dan pendaftaran akun vendor baru. Tidak pernah ditampilkan di halaman publik.
                </p>
                {rotateError && <AlertBanner tone="danger" title="Gagal" description={rotateError} />}
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="settings-rotate-curpass">Kata Sandi Pemilik Saat Ini *</label>
                    <input
                      id="settings-rotate-curpass"
                      type="password"
                      className="input"
                      placeholder="Verifikasi sandi Anda"
                      value={rotateCurrentPass}
                      onChange={(e) => setRotateCurrentPass(e.target.value)}
                      autoComplete="current-password"
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="settings-rotate-newcode">Kode Otorisasi Baru (min. 6) *</label>
                    <div className="cb-pass-input-wrap">
                      <input
                        id="settings-rotate-newcode"
                        type={showRotateCode ? 'text' : 'password'}
                        className="input"
                        placeholder="Contoh: CV-RAHASIA-2026"
                        value={rotateNewCode}
                        onChange={(e) => setRotateNewCode(e.target.value.toUpperCase())}
                        autoComplete="off"
                        required
                      />
                      <button
                        type="button"
                        className="cb-pass-eye-btn"
                        aria-label={showRotateCode ? 'Sembunyikan kode baru' : 'Lihat kode baru'}
                        onClick={() => setShowRotateCode((v) => !v)}
                      >
                        {showRotateCode ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                      </button>
                    </div>
                  </div>
                </div>
                <Button type="submit" variant="secondary" size="sm" style={{ alignSelf: 'flex-start' }}>
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>Perbarui Kode Otorisasi</span>
                </Button>
              </form>
            </div>
          )}
        </Card>

        {/* Live Tester Opsi 2: QRIS Dinamis Nominal Pas */}
        <div className={`stack-md ${isBentoAdmin ? 'cb-admin-span-5' : ''}`.trim()}>
          <Card
            title={isBentoAdmin ? 'Pratinjau QRIS Dinamis' : 'Pratinjau QRIS Dinamis Nominal Pas'}
            subtitle={
              isBentoAdmin
                ? 'Uji konversi nominal pas (CRC-16)'
                : 'Mengubah QRIS statis menjadi QRIS dinamis dengan nominal rupiah terkunci otomatis (CRC-16 EMVCo).'
            }
            action={<QrCode size={18} color="var(--primary)" />}
          >
            <div className="stack-md">
              <div className="field">
                <label htmlFor="test-amount">Uji Nominal (Rp)</label>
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
                    <Badge tone="success">QRIS Valid</Badge>
                    <Badge tone="info">CRC-16: {qrisPreview.meta.crc}</Badge>
                  </div>
                  <img
                    src={qrisPreview.dataUrl}
                    alt="Pratinjau QRIS Dinamis Nominal Pas"
                    className="qris-img"
                  />
                  <div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {qrisPreview.meta.merchantName} {qrisPreview.meta.merchantCity ? `· ${qrisPreview.meta.merchantCity}` : ''}
                    </div>
                    {qrisPreview.meta.nmid && (
                      <div style={{ fontSize: 11.5, color: 'var(--cocoa-soft)', fontWeight: 600, marginTop: 2 }}>
                        NMID: {qrisPreview.meta.nmid}
                      </div>
                    )}
                    <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary)', fontVariantNumeric: 'tabular-nums' }}>
                      {formatRupiah(qrisPreview.meta.amount)}
                    </div>
                  </div>
                  {isBentoAdmin ? (
                    <details className="cb-minimal-details">
                      <summary>Lihat payload EMVCo</summary>
                      <div className="code-block" style={{ marginTop: 8 }}>{qrisPreview.meta.dynamicQris}</div>
                    </details>
                  ) : (
                    <div className="code-block">{qrisPreview.meta.dynamicQris}</div>
                  )}
                </div>
              ) : (
                <AlertBanner tone="danger" title="QRIS Tidak Valid" description={qrisPreview.error} />
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
