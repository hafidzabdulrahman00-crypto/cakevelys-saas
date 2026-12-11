import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AlertBanner, Button } from '../../components/ui';
import SegmentedControl from '../../components/SegmentedControl';
import { CAKEVELYS_LIVE_INFO } from '../../data/cakevelysContent';

export default function VendorAuthGate({ onAuthenticated, onBackToStore }) {
  const {
    tenants,
    currentTenant,
    switchTenant,
    authenticateVendor,
    registerVendorWithAuthCode,
    resetVendorPasswordWithAuthCode,
  } = useStore();

  const [mode, setMode] = useState('login'); // 'login' | 'reset' | 'register'
  const [selectedTenantId, setSelectedTenantId] = useState(currentTenant.id);

  // Login form state
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Reset password form state (existing account in-place)
  const [resetUser, setResetUser] = useState('');
  const [resetAuthCode, setResetAuthCode] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [showResetCode, setShowResetCode] = useState(false);
  const [showResetPass, setShowResetPass] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regRole, setRegRole] = useState('admin');
  const [regPass, setRegPass] = useState('');
  const [regAuthCode, setRegAuthCode] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegCode, setShowRegCode] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [lockCountdown, setLockCountdown] = useState(0);

  const selectedTenant = tenants.find((t) => t.id === selectedTenantId) || currentTenant;

  useEffect(() => {
    if (lockCountdown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setLockCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockCountdown]);

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    if (nextMode !== 'login') setSuccessMsg('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (submitting || lockCountdown > 0) return;
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const result = await authenticateVendor({
        tenantId: selectedTenant.id,
        identifier: loginUser,
        password: loginPass,
      });
      if (!result.ok) {
        if (result.retryAfterSec > 0) {
          setLockCountdown(result.retryAfterSec);
        }
        setErrorMsg(result.error);
        return;
      }
      switchTenant(selectedTenant.id);
      onAuthenticated?.(result.session);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (submitting || lockCountdown > 0) return;
    setErrorMsg('');
    setSuccessMsg('');

    if (String(resetNewPass || '').length < 6) {
      setErrorMsg('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (resetNewPass !== resetConfirmPass) {
      setErrorMsg('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await resetVendorPasswordWithAuthCode({
        tenantId: selectedTenant.id,
        identifier: resetUser,
        newPassword: resetNewPass,
        authCode: resetAuthCode,
      });
      if (!result.ok) {
        if (result.retryAfterSec > 0) {
          setLockCountdown(result.retryAfterSec);
        }
        setErrorMsg(result.error);
        return;
      }
      const nextUsername = result.username || resetUser.trim();
      setLoginUser(nextUsername);
      setLoginPass('');
      setResetAuthCode('');
      setResetNewPass('');
      setResetConfirmPass('');
      setMode('login');
      setSuccessMsg(
        `Kata sandi akun ${nextUsername} berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (submitting || lockCountdown > 0) return;
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await registerVendorWithAuthCode({
        tenantId: selectedTenant.id,
        displayName: regName,
        username: regUser,
        password: regPass,
        role: regRole,
        authCode: regAuthCode,
      });
      if (!res.ok) {
        if (res.retryAfterSec > 0) {
          setLockCountdown(res.retryAfterSec);
        }
        setErrorMsg(res.error);
        return;
      }
      switchTenant(selectedTenant.id);
      onAuthenticated?.(res.session);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cb-vendor-auth-shell">
      <div className="cb-vendor-auth-top">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBackToStore}>
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Kembali ke Toko Pelanggan</span>
        </button>
      </div>

      <div className="cb-vendor-auth-card">
        <div className="cb-vendor-auth-brand">
          <span className="cv-logo-frame">
            <img
              src={CAKEVELYS_LIVE_INFO.logoUrl}
              alt={`Logo ${selectedTenant.name}`}
              className="cv-logo-img"
              width="42"
              height="42"
            />
          </span>
          <div>
            <span className="cb-vendor-lock-badge">
              <Lock size={11} aria-hidden="true" /> KHUSUS VENDOR TERDAFTAR
            </span>
            <h1>Portal Vendor {selectedTenant.name}</h1>
          </div>
        </div>

        <p className="cb-vendor-auth-sub">
          Halaman pengelolaan pesanan, voucher, stok, dan keuangan hanya dapat diakses oleh akun vendor resmi dengan verifikasi server terenkripsi.
        </p>

        <div className="cb-segmented-wrap">
          <SegmentedControl
            ariaLabel="Pilih mode akses vendor"
            value={mode}
            onChange={handleModeSwitch}
            options={[
              { id: 'login', label: 'Masuk' },
              { id: 'reset', label: 'Lupa Sandi' },
              { id: 'register', label: 'Daftar Vendor' },
            ]}
          />
        </div>

        {successMsg && (
          <AlertBanner tone="success" title="Berhasil diperbarui" description={successMsg} />
        )}

        {lockCountdown > 0 && (
          <AlertBanner
            tone="warning"
            title="Proteksi Keamanan Aktif"
            description={`Terlalu banyak percobaan gagal. Silakan tunggu ${lockCountdown} detik sebelum mencoba kembali.`}
          />
        )}

        {errorMsg && lockCountdown === 0 && (
          <AlertBanner tone="danger" title="Akses ditolak" description={errorMsg} />
        )}

        {mode === 'login' && (
          <form key="auth-login" className="stack-md cb-tab-panel" onSubmit={handleLoginSubmit} noValidate>
            {tenants.length > 1 && (
              <div className="field">
                <label htmlFor="vendor-login-tenant">Toko Vendor</label>
                <select
                  id="vendor-login-tenant"
                  className="select"
                  value={selectedTenantId}
                  onChange={(e) => {
                    setSelectedTenantId(e.target.value);
                    setErrorMsg('');
                  }}
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="field">
              <label htmlFor="vendor-login-user">Username / Email Vendor *</label>
              <input
                id="vendor-login-user"
                type="text"
                className="input"
                placeholder="Contoh: admin@cakevelys.id"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="field">
              <div className="row-between">
                <label htmlFor="vendor-login-pass">Kata Sandi Vendor *</label>
                <button
                  type="button"
                  className="cb-auth-inline-link"
                  onClick={() => {
                    setResetUser(loginUser);
                    handleModeSwitch('reset');
                  }}
                >
                  Lupa kata sandi?
                </button>
              </div>
              <div className="cb-pass-input-wrap">
                <input
                  id="vendor-login-pass"
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  placeholder="Masukkan kata sandi vendor"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="cb-pass-eye-btn"
                  aria-label={showPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  onClick={() => setShowPass((v) => !v)}
                >
                  {showPass ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={submitting || lockCountdown > 0}
              style={{ width: '100%', minHeight: 44 }}
            >
              <ShieldCheck size={16} aria-hidden="true" />
              <span>
                {lockCountdown > 0
                  ? `Tunggu ${lockCountdown} detik`
                  : submitting
                    ? 'Memverifikasi...'
                    : 'Masuk ke Portal Vendor'}
              </span>
            </Button>
          </form>
        )}

        {mode === 'reset' && (
          <form key="auth-reset" className="stack-md cb-tab-panel" onSubmit={handleResetSubmit} noValidate>
            <p className="field-hint" style={{ marginTop: 0 }}>
              Reset kata sandi akun vendor yang sudah terdaftar menggunakan Kode Otorisasi Pemilik Toko tanpa membuat akun baru.
            </p>

            <div className="field">
              <label htmlFor="vendor-reset-user">Username / Email Terdaftar *</label>
              <input
                id="vendor-reset-user"
                type="text"
                className="input"
                placeholder="Masukkan username atau email akun Anda"
                value={resetUser}
                onChange={(e) => setResetUser(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="vendor-reset-authcode">
                <KeyRound size={12} style={{ verticalAlign: -2, marginRight: 4 }} aria-hidden="true" />
                Kode Otorisasi Pemilik Toko *
              </label>
              <div className="cb-pass-input-wrap">
                <input
                  id="vendor-reset-authcode"
                  type={showResetCode ? 'text' : 'password'}
                  className="input"
                  placeholder="Masukkan kode otorisasi rahasia toko"
                  value={resetAuthCode}
                  onChange={(e) => setResetAuthCode(e.target.value.toUpperCase())}
                  autoComplete="off"
                  required
                />
                <button
                  type="button"
                  className="cb-pass-eye-btn"
                  aria-label={showResetCode ? 'Sembunyikan kode otorisasi' : 'Lihat kode otorisasi'}
                  onClick={() => setShowResetCode((v) => !v)}
                >
                  {showResetCode ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                </button>
              </div>
              <span className="field-hint">
                Kode rahasia ini hanya diketahui oleh pemilik toko Cakevelys.
              </span>
            </div>

            <div className="field">
              <label htmlFor="vendor-reset-pass">Kata Sandi Baru (min. 6 karakter) *</label>
              <div className="cb-pass-input-wrap">
                <input
                  id="vendor-reset-pass"
                  type={showResetPass ? 'text' : 'password'}
                  className="input"
                  placeholder="Masukkan kata sandi baru"
                  value={resetNewPass}
                  onChange={(e) => setResetNewPass(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="cb-pass-eye-btn"
                  aria-label={showResetPass ? 'Sembunyikan kata sandi baru' : 'Lihat kata sandi baru'}
                  onClick={() => setShowResetPass((v) => !v)}
                >
                  {showResetPass ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div className="field">
              <label htmlFor="vendor-reset-confirm">Konfirmasi Kata Sandi Baru *</label>
              <input
                id="vendor-reset-confirm"
                type={showResetPass ? 'text' : 'password'}
                className="input"
                placeholder="Ulangi kata sandi baru"
                value={resetConfirmPass}
                onChange={(e) => setResetConfirmPass(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={submitting || lockCountdown > 0}
              style={{ width: '100%', minHeight: 44 }}
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>
                {lockCountdown > 0
                  ? `Tunggu ${lockCountdown} detik`
                  : submitting
                    ? 'Menyimpan...'
                    : 'Simpan Kata Sandi Baru'}
              </span>
            </Button>
          </form>
        )}

        {mode === 'register' && (
          <form key="auth-register" className="stack-md cb-tab-panel" onSubmit={handleRegisterSubmit} noValidate>
            {tenants.length > 1 && (
              <div className="field">
                <label htmlFor="vendor-reg-tenant">Toko Vendor</label>
                <select
                  id="vendor-reg-tenant"
                  className="select"
                  value={selectedTenantId}
                  onChange={(e) => setSelectedTenantId(e.target.value)}
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid-2">
              <div className="field">
                <label htmlFor="vendor-reg-name">Nama Vendor *</label>
                <input
                  id="vendor-reg-name"
                  className="input"
                  placeholder="Contoh: Staf Kasir"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="vendor-reg-role">Peran Akses</label>
                <select
                  id="vendor-reg-role"
                  className="select"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value)}
                >
                  <option value="admin">Admin Operasional</option>
                  <option value="owner">Pemilik (Akses Penuh)</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="vendor-reg-user">Username / Email Vendor *</label>
              <input
                id="vendor-reg-user"
                className="input"
                placeholder="Contoh: kasir@cakevelys.id"
                value={regUser}
                onChange={(e) => setRegUser(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="vendor-reg-pass">Kata Sandi Baru (min. 6 karakter) *</label>
              <div className="cb-pass-input-wrap">
                <input
                  id="vendor-reg-pass"
                  type={showRegPass ? 'text' : 'password'}
                  className="input"
                  placeholder="Buat kata sandi vendor"
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="cb-pass-eye-btn"
                  aria-label={showRegPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  onClick={() => setShowRegPass((v) => !v)}
                >
                  {showRegPass ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div className="field">
              <label htmlFor="vendor-reg-authcode">
                <KeyRound size={12} style={{ verticalAlign: -2, marginRight: 4 }} aria-hidden="true" />
                Kode Otorisasi Pemilik Toko *
              </label>
              <div className="cb-pass-input-wrap">
                <input
                  id="vendor-reg-authcode"
                  type={showRegCode ? 'text' : 'password'}
                  className="input"
                  placeholder="Masukkan kode otorisasi rahasia toko"
                  value={regAuthCode}
                  onChange={(e) => setRegAuthCode(e.target.value.toUpperCase())}
                  autoComplete="off"
                  required
                />
                <button
                  type="button"
                  className="cb-pass-eye-btn"
                  aria-label={showRegCode ? 'Sembunyikan kode otorisasi' : 'Lihat kode otorisasi'}
                  onClick={() => setShowRegCode((v) => !v)}
                >
                  {showRegCode ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                </button>
              </div>
              <span className="field-hint">
                Masukkan kode otorisasi rahasia dari pemilik Cakevelys untuk mendaftarkan akun staf/vendor baru.
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={submitting || lockCountdown > 0}
              style={{ width: '100%', minHeight: 44 }}
            >
              <UserPlus size={16} aria-hidden="true" />
              <span>
                {lockCountdown > 0
                  ? `Tunggu ${lockCountdown} detik`
                  : submitting
                    ? 'Mendaftarkan...'
                    : 'Buat Akun & Masuk Portal Vendor'}
              </span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
