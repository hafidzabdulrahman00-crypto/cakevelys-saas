import React, { useMemo, useState } from 'react';
import { Minus, Plus, RotateCcw, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  StatCard,
} from '../../components/ui';
import { isBentoVariant } from '../../utils/uiVariant';

export default function VouchersAdminPage() {
  const isBentoAdmin = isBentoVariant();
  const {
    currentTenant,
    addPromoVoucher,
    togglePromoVoucher,
    updatePromoVoucher,
    deletePromoVoucher,
  } = useStore();

  const vouchers = currentTenant.vouchers || [];
  const [codeInput, setCodeInput] = useState('');
  const [percentInput, setPercentInput] = useState(10);
  const [quotaInput, setQuotaInput] = useState(20);
  const [labelInput, setLabelInput] = useState('');
  const [notice, setNotice] = useState(null);

  const stats = useMemo(() => {
    let activeCount = 0;
    let remainingTotal = 0;
    let usedTotal = 0;
    vouchers.forEach((v) => {
      const used = Number(v.usedCount) || 0;
      const maxQ = Number(v.maxQuota) || 0;
      const rem = Math.max(0, maxQ - used);
      usedTotal += used;
      if (v.active && rem > 0) {
        activeCount += 1;
        remainingTotal += rem;
      }
    });
    return {
      total: vouchers.length,
      activeCount,
      remainingTotal,
      usedTotal,
    };
  }, [vouchers]);

  const handleAddVoucher = (e) => {
    e.preventDefault();
    const res = addPromoVoucher({
      code: codeInput,
      percent: percentInput,
      maxQuota: quotaInput,
      label: labelInput,
    });
    if (!res.ok) {
      setNotice({ tone: 'danger', title: 'Gagal menambahkan voucher', description: res.error });
      return;
    }
    setCodeInput('');
    setPercentInput(10);
    setQuotaInput(20);
    setLabelInput('');
    setNotice({
      tone: 'success',
      title: 'Voucher aktif ditambahkan',
      description: `Kode ${res.voucher.code} (-${res.voucher.percent}%, kuota ${res.voucher.maxQuota}) langsung bisa dipakai pelanggan di keranjang.`,
    });
  };

  return (
    <div className={`stack-md ${isBentoAdmin ? 'cb-admin-page' : ''}`.trim()}>
      <PageHeader
        title={isBentoAdmin ? 'Voucher Promo' : 'Manajemen Kode Voucher & Kuota Promo'}
        subtitle={
          isBentoAdmin
            ? 'Aktifkan (On/Off), tambah kode baru, dan atur kuota pemakaian'
            : `Kelola kode promo ${currentTenant.name} yang langsung tersinkron ke halaman keranjang dan beranda pelanggan.`
        }
      />

      {notice && (
        <AlertBanner
          tone={notice.tone}
          title={notice.title}
          description={notice.description}
          action={
            <Button size="sm" variant="ghost" onClick={() => setNotice(null)}>
              Tutup
            </Button>
          }
        />
      )}

      {/* 4 KPI Tiles */}
      <div className={isBentoAdmin ? 'cb-admin-grid' : 'grid-4'}>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard label="Total Voucher" value={stats.total} hint={isBentoAdmin ? undefined : 'Kode terdaftar'} />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard label="Voucher Aktif" value={stats.activeCount} hint={isBentoAdmin ? undefined : 'Status On & berkuota'} />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard label="Sisa Kuota" value={stats.remainingTotal} hint={isBentoAdmin ? undefined : 'Siap dipakai pelanggan'} />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard label="Total Terpakai" value={stats.usedTotal} hint={isBentoAdmin ? undefined : 'Checkout berhasil'} />
        </div>
      </div>

      {/* Bento Workspace: Left Add Form + Right Voucher List */}
      <div className={isBentoAdmin ? 'cb-admin-grid' : 'grid-2'} style={{ alignItems: 'start' }}>
        <Card
          className={isBentoAdmin ? 'cb-admin-span-5' : ''}
          title="Buat Kode Voucher"
          subtitle="Langsung aktif dan tampil di katalog & keranjang"
          action={<Tag size={17} color="var(--primary)" aria-hidden="true" />}
        >
          <form className="stack-md" onSubmit={handleAddVoucher}>
            <div className="field">
              <label htmlFor="voucher-code-input">Kode Voucher *</label>
              <input
                id="voucher-code-input"
                className="input"
                placeholder="Contoh: ULTAH20 atau BENTO15"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                required
              />
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="voucher-percent-input">Diskon (%)</label>
                <input
                  id="voucher-percent-input"
                  type="number"
                  min="1"
                  max="90"
                  className="input"
                  value={percentInput}
                  onChange={(e) => setPercentInput(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="voucher-quota-input">Kuota Pemakaian</label>
                <input
                  id="voucher-quota-input"
                  type="number"
                  min="1"
                  max="1000"
                  className="input"
                  value={quotaInput}
                  onChange={(e) => setQuotaInput(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="voucher-label-input">Catatan Singkat (Opsional)</label>
              <input
                id="voucher-label-input"
                className="input"
                placeholder="Contoh: Promo ulang tahun pelanggan"
                value={labelInput}
                onChange={(e) => setLabelInput(e.target.value)}
              />
            </div>

            <Button type="submit" variant="primary">
              <Plus size={15} aria-hidden="true" />
              <span>Tambah &amp; Aktifkan Voucher</span>
            </Button>
          </form>
        </Card>

        <Card
          className={isBentoAdmin ? 'cb-admin-span-7' : ''}
          title="Daftar Voucher Toko"
          subtitle="Gunakan sakelar On/Off untuk mengaktifkan atau menonaktifkan kode"
        >
          {vouchers.length === 0 ? (
            <EmptyState
              title="Belum ada kode voucher"
              description="Buat kode voucher pertama di sebelah kiri untuk memberikan diskon pada pelanggan."
            />
          ) : (
            <div className="stack-sm">
              {vouchers.map((v) => {
                const used = Number(v.usedCount) || 0;
                const maxQ = Math.max(1, Number(v.maxQuota) || 1);
                const remaining = Math.max(0, maxQ - used);
                const pctUsed = Math.min(100, Math.round((used / maxQ) * 100));
                const isExhausted = remaining === 0;
                const statusTone = !v.active ? 'neutral' : isExhausted ? 'danger' : 'success';
                const statusLabel = !v.active ? 'Nonaktif' : isExhausted ? 'Kuota Habis' : 'Aktif';

                return (
                  <div
                    key={v.id}
                    className={`cb-voucher-admin-card ${!v.active ? 'is-off' : ''}`.trim()}
                  >
                    <div className="row-between" style={{ gap: 10, flexWrap: 'wrap' }}>
                      <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                        <strong className="cb-voucher-code-pill">{v.code}</strong>
                        <Badge tone="info">Diskon {v.percent}%</Badge>
                        <Badge tone={statusTone}>{statusLabel}</Badge>
                      </div>

                      <div className="row-gap">
                        <span style={{ fontSize: 12, fontWeight: 600, color: v.active ? 'var(--success-text)' : 'var(--text-muted)' }}>
                          {v.active ? 'ON' : 'OFF'}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(v.active)}
                          aria-label={`Status voucher ${v.code}`}
                          className={`cb-switch ${v.active ? 'is-on' : ''}`.trim()}
                          onClick={() => {
                            togglePromoVoucher(v.id);
                            setNotice({
                              tone: 'info',
                              title: `Voucher ${v.code} diperbarui`,
                              description: v.active
                                ? `Kode ${v.code} dinonaktifkan dan tidak bisa digunakan pelanggan.`
                                : `Kode ${v.code} diaktifkan kembali untuk pelanggan.`,
                            });
                          }}
                        >
                          <span className="cb-switch-thumb" />
                        </button>
                      </div>
                    </div>

                    {v.label && (
                      <div style={{ fontSize: 12.5, color: 'var(--cocoa-soft)' }}>{v.label}</div>
                    )}

                    <div>
                      <div className="row-between" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        <span>
                          Terpakai <strong style={{ color: 'var(--text-main)' }}>{used} / {maxQ}</strong>
                        </span>
                        <span>
                          Sisa kuota <strong style={{ color: isExhausted ? 'var(--danger-text)' : 'var(--primary)' }}>{remaining}</strong>
                        </span>
                      </div>
                      <div className="cb-slim-track" aria-hidden="true">
                        <div className="cb-slim-fill" style={{ width: `${pctUsed}%` }} />
                      </div>
                    </div>

                    <div className="row-between" style={{ gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
                      <div className="cb-quota-stepper">
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)', marginRight: 4 }}>Atur kuota:</span>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          aria-label={`Kurangi kuota ${v.code}`}
                          disabled={maxQ <= Math.max(1, used)}
                          onClick={() => updatePromoVoucher(v.id, { maxQuota: Math.max(1, maxQ - 1) })}
                        >
                          <Minus size={12} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          aria-label={`Tambah 1 kuota ${v.code}`}
                          onClick={() => updatePromoVoucher(v.id, { maxQuota: maxQ + 1 })}
                        >
                          <Plus size={12} aria-hidden="true" /> 1
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          aria-label={`Tambah 5 kuota ${v.code}`}
                          onClick={() => updatePromoVoucher(v.id, { maxQuota: maxQ + 5 })}
                        >
                          +5
                        </button>
                      </div>

                      <div className="row-gap">
                        {used > 0 && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => updatePromoVoucher(v.id, { usedCount: 0 })}
                          >
                            <RotateCcw size={13} aria-hidden="true" /> Reset
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          style={{ color: 'var(--danger-text)' }}
                          onClick={() => {
                            deletePromoVoucher(v.id);
                            setNotice({
                              tone: 'warning',
                              title: `Voucher ${v.code} dihapus`,
                              description: 'Kode voucher tidak lagi tersedia bagi pelanggan.',
                            });
                          }}
                        >
                          <Trash2 size={13} aria-hidden="true" /> Hapus
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
