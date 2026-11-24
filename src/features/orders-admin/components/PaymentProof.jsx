import React from 'react';
import { FileText } from 'lucide-react';
import { Badge } from '../../../components/ui';
import { isImageSource } from '../utils';
import SafeImage from './SafeImage';

export default function PaymentProof({ order }) {
  const proof = order.paymentProofName;

  return (
    <div className="stack-sm">
      <div className="row-between">
        <span style={{ fontSize: 13, fontWeight: 700 }}>Bukti Transfer QRIS</span>
        <Badge tone={proof ? 'info' : 'neutral'}>{proof ? 'Sudah Diunggah' : 'Belum Diunggah'}</Badge>
      </div>

      {!proof ? (
        <div
          style={{
            border: '1px dashed var(--border-strong)',
            borderRadius: 'var(--radius-sm)',
            padding: 14,
            background: 'var(--bg-subtle)',
            fontSize: 12,
            color: 'var(--text-muted)',
          }}
        >
          Pelanggan belum mengunggah bukti pembayaran. Pesanan belum boleh masuk produksi sebelum lunas.
        </div>
      ) : isImageSource(proof) ? (
        <SafeImage src={proof} alt={`Bukti QRIS ${order.orderCode}`} height={150} />
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            border: '1px solid var(--border-soft)',
            borderRadius: 'var(--radius-sm)',
            padding: 12,
            background: 'var(--bg-blush)',
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              display: 'grid',
              placeItems: 'center',
              background: 'var(--primary-soft)',
              color: 'var(--primary)',
              flexShrink: 0,
            }}
          >
            <FileText size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, wordBreak: 'break-all' }}>{proof}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              File bukti tersimpan pada data pesanan (simulasi).
            </div>
          </div>
        </div>
      )}

      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
        Cocokkan nominal & waktu transfer dengan mutasi toko sebelum menekan tombol verifikasi.
      </p>
    </div>
  );
}
