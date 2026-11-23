import QRCode from 'qrcode';

function serializeTlv(tag, value) {
  const strVal = String(value);
  const len = String(strVal.length).padStart(2, '0');
  return `${tag}${len}${strVal}`;
}

/**
 * Hitung CRC-16/CCITT-FALSE sesuai standar EMVCo QRIS Indonesia
 * Polynomial: 0x1021, Initial value: 0xFFFF
 */
export function calculateCrc16Ccitt(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function buildDemoStaticQris() {
  const merchant26 =
    serializeTlv('00', 'ID.DEMO.SIM') +
    serializeTlv('01', '936000000000000001') +
    serializeTlv('02', 'DEMO000001') +
    serializeTlv('03', 'UMI');
  const merchant51 =
    serializeTlv('00', 'ID.CO.QRIS.WWW') +
    serializeTlv('02', 'ID1020000000001') +
    serializeTlv('03', 'UMI');
  const body =
    serializeTlv('00', '01') +
    serializeTlv('01', '11') +
    serializeTlv('26', merchant26) +
    serializeTlv('51', merchant51) +
    serializeTlv('52', '5462') +
    serializeTlv('53', '360') +
    serializeTlv('58', 'ID') +
    serializeTlv('59', 'CAKEVELYS DEMO STUDIO') +
    serializeTlv('60', 'JAKARTA') +
    serializeTlv('61', '10110') +
    '6304';
  return `${body}${calculateCrc16Ccitt(body)}`;
}

/**
 * Payload QRIS Statis DEMO (100% FIKTIF untuk simulasi kuliah SIM).
 * TIDAK terhubung ke rekening atau dompet digital nyata mana pun.
 */
export const DEMO_STATIC_QRIS = buildDemoStaticQris();

export function isDemoQris(qrisString) {
  if (!qrisString) return true;
  return qrisString.includes('ID.DEMO.SIM') || qrisString.includes('DEMO STUDIO');
}

/**
 * Parse payload EMVCo menjadi array TLV (Tag-Length-Value)
 */
function parseEmvTlv(raw) {
  const fields = [];
  let idx = 0;
  while (idx + 4 <= raw.length) {
    const tag = raw.slice(idx, idx + 2);
    const len = Number.parseInt(raw.slice(idx + 2, idx + 4), 10);
    if (Number.isNaN(len) || idx + 4 + len > raw.length) {
      return null;
    }
    const value = raw.slice(idx + 4, idx + 4 + len);
    fields.push({ tag, value });
    idx += 4 + len;
  }
  return idx === raw.length ? fields : null;
}

/**
 * Opsi 2: Konversi QRIS Statis Toko -> QRIS Dinamis "Nominal Pas"
 * - Mengubah Tag 01 (Point of Initiation Method) dari 11 (Statis) ke 12 (Dinamis)
 * - Menyisipkan/memperbarui Tag 54 (Transaction Amount) dengan nominal Rupiah bulat
 * - Menghitung ulang checksum CRC-16 (Tag 63)
 */
export function convertStaticToDynamicQris(staticQris, amountIdr) {
  const cleaned = String(staticQris || '').replace(/[\r\n]+/g, '').trim();
  const numericAmount = Math.round(Number(amountIdr) || 0);

  if (!cleaned) {
    return { ok: false, error: 'String QRIS statis toko belum diisi.' };
  }
  if (numericAmount <= 0) {
    return { ok: false, error: 'Nominal pembayaran harus lebih dari Rp0.' };
  }

  const fields = parseEmvTlv(cleaned);
  if (!fields || !fields.some((f) => f.tag === '00')) {
    return {
      ok: false,
      error: 'Format string QRIS tidak valid (harus sesuai standar EMVCo yang diawali 000201...).',
    };
  }

  // Hapus Tag 54 lama (jika ada) dan Tag 63 (CRC lama)
  const filtered = fields.filter((f) => f.tag !== '54' && f.tag !== '63');

  // Ubah Tag 01 menjadi '12' (QRIS Dinamis)
  const updated = filtered.map((f) => (f.tag === '01' ? { tag: '01', value: '12' } : f));
  if (!updated.some((f) => f.tag === '01')) {
    updated.splice(1, 0, { tag: '01', value: '12' });
  }

  // Sisipkan Tag 54 (nominal Rupiah) tepat setelah Tag 53 (Currency 360) atau sebelum Tag 58 (ID)
  const amountField = { tag: '54', value: String(numericAmount) };
  const idx53 = updated.findIndex((f) => f.tag === '53');
  const idx58 = updated.findIndex((f) => f.tag === '58');
  if (idx53 >= 0) {
    updated.splice(idx53 + 1, 0, amountField);
  } else if (idx58 >= 0) {
    updated.splice(idx58, 0, amountField);
  } else {
    updated.push(amountField);
  }

  const bodyWithoutCrc = `${updated.map((f) => serializeTlv(f.tag, f.value)).join('')}6304`;
  const crc = calculateCrc16Ccitt(bodyWithoutCrc);
  const dynamicQris = `${bodyWithoutCrc}${crc}`;

  const merchantName = updated.find((f) => f.tag === '59')?.value || 'Merchant QRIS';
  const merchantCity = updated.find((f) => f.tag === '60')?.value || '';

  return {
    ok: true,
    dynamicQris,
    crc,
    amount: numericAmount,
    merchantName,
    merchantCity,
    isDemo: isDemoQris(cleaned),
  };
}

/**
 * Render string QRIS menjadi Data URL PNG siap tampil di tag <img />
 */
export async function generateQrisDataUrl(payload) {
  return QRCode.toDataURL(payload, {
    width: 260,
    margin: 2,
    color: {
      dark: '#2d221b',
      light: '#ffffff',
    },
  });
}
