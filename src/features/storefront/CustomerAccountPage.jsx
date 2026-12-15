import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Edit3,
  LogOut,
  MessageSquareWarning,
  Phone,
  QrCode,
  Search,
  ShoppingBag,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { parseOrderTimestamp } from '../../utils/date';
import {
  AlertBanner,
  Badge,
  Button,
  EmptyState,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatDateId,
  formatRupiah,
} from '../../components/ui';

function normalizeWaDigits(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) return `0${digits.slice(2)}`;
  return digits;
}

function validateWa(raw) {
  const cleaned = String(raw || '').trim();
  if (!cleaned) {
    return 'Tolong isi nomor WhatsApp aktif kamu terlebih dahulu.';
  }
  if (!/^\d+$/.test(cleaned)) {
    return 'Isi nomor WhatsApp dengan angka 0 sampai 9 saja, tanpa spasi atau tanda baca.';
  }
  if (cleaned.length < 9 || cleaned.length > 15) {
    return 'Nomor WhatsApp harus terdiri dari 9 sampai 15 digit (misal: 081234567890).';
  }
  return '';
}

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function CustomerAccountPage({
  account = null,
  onSaveAccount,
  onLogout,
  onBrowseCatalog,
  onTrackOrder,
  onPayOrder,
  onOpenComplaint,
}) {
  const { currentTenant, orders, getOrderPhone } = useStore();
  const [isEditing, setIsEditing] = useState(!account);
  const [nameInput, setNameInput] = useState(account?.name || '');
  const [phoneInput, setPhoneInput] = useState(account?.phone || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!account) {
      setIsEditing(true);
      setNameInput('');
      setPhoneInput('');
    } else {
      setNameInput(account.name || '');
      setPhoneInput(account.phone || '');
    }
  }, [account]);

  const myOrders = useMemo(() => {
    if (!account?.phone) return [];
    const targetNorm = normalizeWaDigits(account.phone);
    if (!targetNorm) return [];
    return orders
      .filter((o) => normalizeWaDigits(getOrderPhone(o)) === targetNorm)
      .slice()
      .sort((a, b) => parseOrderTimestamp(b) - parseOrderTimestamp(a));
  }, [orders, account, getOrderPhone]);

  const totalSpent = useMemo(
    () => myOrders.reduce((sum, o) => sum + (Number(o.pricing?.total) || 0), 0),
    [myOrders]
  );

  const accountLast4 = useMemo(
    () => String(account?.phone || '').replace(/\D/g, '').slice(-4),
    [account]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setNotice('');
    const trimmedName = nameInput.trim();
    const cleanedPhone = phoneInput.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setErrorMsg('Tolong isi nama lengkap minimal 2 huruf.');
      return;
    }
    const phoneErr = validateWa(cleanedPhone);
    if (phoneErr) {
      setErrorMsg(phoneErr);
      return;
    }

    onSaveAccount?.({ name: trimmedName, phone: cleanedPhone });
    setIsEditing(false);
    setNotice('Akun kamu berhasil disimpan. Nama dan nomor WhatsApp akan terisi otomatis saat checkout dan pelacakan.');
  };

  const handleLogoutClick = () => {
    setNotice('');
    setErrorMsg('');
    onLogout?.();
  };

  return (
    <div className="stack-lg">
      <div className="cv-subpage-header">
        <span className="cv-section-kicker">AKUN PELANGGAN</span>
        <h1 className="cv-section-h2" style={{ marginTop: 6 }}>
          {account && !isEditing ? `Halo, ${account.name}` : 'Masuk cepat hanya dengan Nama & Nomor WA'}
        </h1>
        <p className="cv-section-sub" style={{ maxWidth: 660 }}>
          {account && !isEditing
            ? `Profil ringkas kamu di ${currentTenant.name} aktif. Semua pesanan yang memakai nomor WhatsApp ini otomatis tampil di bawah.`
            : 'Tanpa kata sandi dan tanpa ribet. Simpan nama serta nomor WhatsApp aktif agar checkout, pelacakan pesanan, dan komplain lebih cepat.'}
        </p>
      </div>

      {notice && (
        <AlertBanner
          tone="success"
          title="Akun Tersimpan"
          description={notice}
          action={
            <Button size="sm" variant="ghost" onClick={() => setNotice('')}>
              Tutup
            </Button>
          }
        />
      )}

      {!account || isEditing ? (
        <div className="cv-utility-grid" style={{ alignItems: 'start' }}>
          <form className="cv-utility-card" onSubmit={handleSubmit} noValidate>
            <div>
              <span className="cv-section-kicker">{account ? 'UBAH PROFIL' : 'DATA RINGKAS'}</span>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, marginTop: 4 }}>
                {account ? 'Perbarui Nama atau Nomor WhatsApp' : 'Isi Nama dan Nomor WhatsApp'}
              </h2>
            </div>

            {errorMsg && (
              <AlertBanner tone="danger" title="Periksa isian kamu" description={errorMsg} />
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="account-name">
                Nama Lengkap *
              </label>
              <input
                id="account-name"
                type="text"
                className="input"
                placeholder="Contoh: Nadia Kusuma"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="account-phone">
                Nomor WhatsApp Aktif *
              </label>
              <input
                id="account-phone"
                type="tel"
                inputMode="numeric"
                className="input"
                placeholder="Contoh: 081234567890"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
                autoComplete="tel"
                required
              />
              <span className="form-help">
                Gunakan angka saja (9 sampai 15 digit), misalnya 081234567890.
              </span>
            </div>

            <div className="row-gap" style={{ flexWrap: 'wrap', paddingTop: 4 }}>
              <button type="submit" className="btn btn-primary" style={{ minHeight: 44 }}>
                <UserCheck size={16} aria-hidden="true" />
                <span>{account ? 'Simpan Perubahan' : 'Simpan & Masuk Akun'}</span>
              </button>
              {account && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ minHeight: 44 }}
                  onClick={() => {
                    setNameInput(account.name || '');
                    setPhoneInput(account.phone || '');
                    setErrorMsg('');
                    setIsEditing(false);
                  }}
                >
                  Batal
                </button>
              )}
            </div>
          </form>

          <div className="cv-utility-card">
            <span className="cv-section-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={13} aria-hidden="true" /> MANFAAT AKUN RINGKAS
            </span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600 }}>
              Belanja kue custom lebih praktis tanpa password
            </h2>
            <ul className="cv-account-benefit-list">
              <li>
                <CheckCircle2 size={16} color="var(--primary)" aria-hidden="true" />
                <span>
                  <strong>Auto-fill Checkout:</strong> Nama dan nomor WhatsApp langsung terisi otomatis saat menyelesaikan keranjang.
                </span>
              </li>
              <li>
                <CheckCircle2 size={16} color="var(--primary)" aria-hidden="true" />
                <span>
                  <strong>Riwayat Pesanan Otomatis:</strong> Semua pesanan yang memakai nomor WhatsApp kamu langsung tampil rapi di halaman ini.
                </span>
              </li>
              <li>
                <CheckCircle2 size={16} color="var(--primary)" aria-hidden="true" />
                <span>
                  <strong>Lacak &amp; Komplain Lebih Cepat:</strong> 4 digit terakhir nomor WA langsung terisi saat membuka Lacak Pesanan atau Komplain.
                </span>
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="cv-account-grid">
          {/* Left: Profile Card */}
          <div className="cv-utility-card cv-account-profile-card">
            <div className="row-gap" style={{ alignItems: 'center' }}>
              <div className="cv-account-avatar" aria-hidden="true">
                {getInitials(account.name)}
              </div>
              <div style={{ minWidth: 0 }}>
                <span className="cv-account-status-pill">
                  <span aria-hidden="true" /> Akun Aktif
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 600, marginTop: 4 }}>
                  {account.name}
                </h2>
                <div className="row-gap" style={{ fontSize: 13, color: 'var(--cocoa-soft)', marginTop: 2 }}>
                  <Phone size={13} aria-hidden="true" />
                  <span>{account.phone}</span>
                </div>
              </div>
            </div>

            <div className="cv-account-stat-row">
              <div className="cv-account-stat-box">
                <span>Total Pesanan</span>
                <strong>{myOrders.length}</strong>
              </div>
              <div className="cv-account-stat-box">
                <span>Total Belanja</span>
                <strong>{formatRupiah(totalSpent)}</strong>
              </div>
            </div>

            <div className="stack-sm" style={{ paddingTop: 4 }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => {
                  setNotice('');
                  setErrorMsg('');
                  setIsEditing(true);
                }}
              >
                <Edit3 size={15} aria-hidden="true" />
                <span>Ubah Nama / No. WA</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ width: '100%', justifyContent: 'center', color: 'var(--danger-text)' }}
                onClick={handleLogoutClick}
              >
                <LogOut size={15} aria-hidden="true" />
                <span>Keluar Akun</span>
              </button>
            </div>
          </div>

          {/* Right: Live WA-matched Order History */}
          <div className="cv-utility-card">
            <div className="row-between" style={{ gap: 10, flexWrap: 'wrap' }}>
              <div>
                <span className="cv-section-kicker">RIWAYAT PESANAN SAYA</span>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, marginTop: 3 }}>
                  Pesanan terdaftar di nomor {account.phone}
                </h2>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={onBrowseCatalog}>
                <ShoppingBag size={14} aria-hidden="true" />
                <span>Pesan Lagi</span>
              </button>
            </div>

            {myOrders.length === 0 ? (
              <EmptyState
                title="Belum ada pesanan dengan nomor WA ini"
                description="Mulai pilih custom cake, giant cookie, atau mentai cake di katalog. Pesananmu nanti otomatis muncul di sini."
                action={
                  <button type="button" className="btn btn-primary" onClick={onBrowseCatalog}>
                    <span>Lihat Katalog &amp; Pesan</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                }
              />
            ) : (
              <div className="stack-sm">
                {myOrders.map((order) => {
                  const payMeta = PAYMENT_STATUS_META[order.paymentStatus] || PAYMENT_STATUS_META.pending_payment;
                  const ordMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.unprocessed;
                  const itemSummary = Array.isArray(order.items) && order.items.length > 0
                    ? order.items.map((it) => `${it.productName || it.name || 'Produk'} x${it.qty || 1}`).join(', ')
                    : order.productName || 'Pesanan Custom Cakevelys';
                  return (
                    <div key={order.id || order.orderCode} className="cv-account-order-row">
                      <div className="row-between" style={{ gap: 10, flexWrap: 'wrap' }}>
                        <div>
                          <strong style={{ fontSize: 15, color: 'var(--text-main)' }}>
                            {order.orderCode}
                          </strong>
                          <span style={{ fontSize: 12.5, color: 'var(--text-muted)', marginLeft: 8 }}>
                            {formatDateId(order.deliveryDate)} · {order.deliveryTime || '13:00'} WIB
                          </span>
                        </div>
                        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                          <Badge tone={payMeta.tone}>{payMeta.label}</Badge>
                          <Badge tone={ordMeta.tone}>{ordMeta.label}</Badge>
                        </div>
                      </div>

                      <div style={{ fontSize: 13.5, color: 'var(--cocoa-soft)' }}>
                        {itemSummary}
                      </div>

                      <div className="row-between" style={{ gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
                        <strong style={{ fontSize: 15, color: 'var(--primary)' }}>
                          {formatRupiah(order.pricing?.total || 0)}
                        </strong>
                        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                          {order.paymentStatus === 'pending_payment' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => onPayOrder?.(order)}
                            >
                              <QrCode size={14} aria-hidden="true" />
                              <span>Bayar QRIS</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onTrackOrder?.(order.orderCode, accountLast4)}
                          >
                            <Search size={14} aria-hidden="true" />
                            <span>Lacak</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onOpenComplaint?.(order.orderCode, accountLast4)}
                          >
                            <MessageSquareWarning size={14} aria-hidden="true" />
                            <span>Komplain</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
