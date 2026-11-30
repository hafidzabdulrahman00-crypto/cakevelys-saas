import React from 'react';
import { CakeSlice, Cookie, ExternalLink, Flame, Gift, MapPin, ShieldAlert, Sparkles, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AlertBanner, Badge, Button, Card } from '../../components/ui';

const CAKE_PRICES = [
  { size: '10 cm (Bento)', price: 'Start 58k' },
  { size: '12 cm', price: 'Start 78k' },
  { size: '14 cm', price: 'Start 110k' },
  { size: '16 cm', price: 'Start 150k' },
  { size: '18 cm', price: 'Start 180k' },
  { size: 'Custom Size', price: '200k++' },
];

const COOKIE_PRICES = [
  { size: '12 cm (Bento)', price: 'Start 45k' },
  { size: '18 cm (Giant)', price: 'Start 78k' },
  { size: 'Custom Size', price: 'Start 150k++' },
];

const COOKIE_FLAVOURS = [
  { name: 'Signature Classic', note: 'OG Brown Sugar Cookie', extra: 'Included' },
  { name: 'Sea Salt Monster', note: 'Blue Cookie Dough with sea salt', extra: 'Included' },
  { name: 'Smores', note: 'OG Brown Sugar Cookie with marshmallows', extra: '+5k' },
  { name: 'Cookies & Cream', note: 'OG Brown Sugar Cookie with cookies & cream', extra: '+5k' },
  { name: 'Redvelvet', note: 'Redvelvet cookie with cheese filling', extra: '+10k' },
  { name: 'Choco Paradise', note: 'Chocolate cookie with chocolate filling', extra: '+10k' },
];

const MENTAI_PRICES = [
  { size: '10 cm', crab: '50k', chicken: '55k' },
  { size: '14 cm', crab: '100k', chicken: '110k' },
];

const OFFICIAL_ADDONS = [
  { name: 'Candle', price: '2k / pcs' },
  { name: 'Topper Custom', price: '> 10k' },
  { name: 'Fresh Fruit', price: '> 10k' },
  { name: 'Crown', price: '> 50k' },
];

const TERMS_LIST = [
  'No hit & run!',
  'Semua pemesanan resmi melalui portal Cakevelys / DM Instagram @cakevelys.',
  'Harga yang tertera belum termasuk design fee. Harga design menyesuaikan kerumitan dan dapat dikonsultasikan terlebih dahulu.',
  'Semua desain dan gambar tidak bisa 100% sama dengan referensi karena produk kami dibuat 100% handmade.',
  'Tidak menerima tambahan atau perubahan desain saat Hari-H pengerjaan.',
  'Pemesanan maksimal H-1 (tetap bisa order di hari yang sama / Same-Day tergantung stok & slot yang tersedia).',
  'Ketahanan produk: Cake dapat bertahan hingga ± 5 hari di dalam kulkas, Cookies tahan 2 minggu di dalam kulkas, dan Mentai tahan 1 hari di suhu ruang serta 2 hari di dalam kulkas.',
  'Cake ukuran besar (16 cm ke atas) dan Mentai Cake ukuran 14 cm disarankan pengiriman menggunakan mobil atau Self Pick Up.',
  'Apabila tetap menggunakan pengiriman motor, segala kerusakan di luar tanggung jawab kami.',
  'Semua pembayaran yang sudah dilakukan tidak dapat dikembalikan (No-Cancel & No-Refund).',
];

export default function StorefrontInfoView({ onStartOrder }) {
  const { currentTenant } = useStore();
  const mapsUrl = currentTenant.mapsUrl || 'https://share.google/IE0uQyELsgOeJ95qe';
  const pickupCity = currentTenant.city || 'Banyumanik, Semarang';

  return (
    <div className="stack-md">
      <div className="free-inclusion-banner">
        <span className="free-inclusion-icon" aria-hidden="true"><Gift size={18} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <strong>Cakevelys Pricelist 2026 — Gratis Pisau Kue & Greeting Card</strong>
          <div>
            Setiap pembelian sudah termasuk <strong>pisau kue & kartu ucapan</strong>. Harga dasar tertera belum termasuk <em>design fee</em>.
          </div>
        </div>
        <Button size="sm" variant="primary" onClick={onStartOrder}>
          Pesan sekarang →
        </Button>
      </div>

      <div className="grid-3 pricelist-grid">
        <Card
          title={
            <span className="pricelist-card-title">
              <CakeSlice size={17} color="var(--primary)" /> Custom Cake
            </span>
          }
          subtitle="Harga dasar belum termasuk design fee"
          action={<Badge tone="primary">Start 58k</Badge>}
        >
          <div className="pricelist-table">
            {CAKE_PRICES.map((row) => (
              <div key={row.size} className="pricelist-row">
                <span>{row.size}</span>
                <strong>{row.price}</strong>
              </div>
            ))}
          </div>
          <div className="pricelist-meta">
            <div><strong>Bentuk:</strong> Circle &amp; Heart</div>
            <div><strong>Flavour:</strong> Vanilla Sponge Cake, Redvelvet Sponge Cake, Chocolate Sponge Cake</div>
          </div>
        </Card>

        <Card
          title={
            <span className="pricelist-card-title">
              <Cookie size={17} color="var(--primary)" /> Custom Cookie
            </span>
          }
          subtitle="Bento 12 cm, Giant 18 cm & Custom Size"
          action={<Badge tone="primary">Start 45k</Badge>}
        >
          <div className="pricelist-table">
            {COOKIE_PRICES.map((row) => (
              <div key={row.size} className="pricelist-row">
                <span>{row.size}</span>
                <strong>{row.price}</strong>
              </div>
            ))}
          </div>
          <div className="pricelist-meta">
            <strong>Flavour Cookie:</strong>
            <ul className="pricelist-flavour-list">
              {COOKIE_FLAVOURS.map((fl) => (
                <li key={fl.name}>
                  <span><strong>{fl.name}</strong> ({fl.note})</span>
                  <b>{fl.extra}</b>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card
          title={
            <span className="pricelist-card-title">
              <Flame size={17} color="var(--primary)" /> Custom Mentai Cake
            </span>
          }
          subtitle="Pilihan topping Crabstick & Chicken"
          action={<Badge tone="primary">Start 50k</Badge>}
        >
          <div className="pricelist-table">
            {MENTAI_PRICES.map((row) => (
              <div key={row.size} className="pricelist-mentai-box">
                <strong>Ukuran {row.size}</strong>
                <div className="pricelist-row">
                  <span>Crabstick</span>
                  <strong>{row.crab}</strong>
                </div>
                <div className="pricelist-row">
                  <span>Chicken</span>
                  <strong>{row.chicken}</strong>
                </div>
              </div>
            ))}
          </div>
          <div className="pricelist-meta">
            <div><strong>Ketahanan:</strong> 1 hari suhu ruang · 2 hari di kulkas</div>
            <div><strong>Saran kirim:</strong> Ukuran 14 cm disarankan Mobil atau Self Pick Up.</div>
          </div>
        </Card>
      </div>

      <Card
        title={
          <span className="pricelist-card-title">
            <Sparkles size={17} color="var(--primary)" /> Add-Ons Opsional
          </span>
        }
        subtitle="Tambahan dekorasi & lilin untuk mempercantik pesananmu"
      >
        <div className="grid-4">
          {OFFICIAL_ADDONS.map((addon) => (
            <div key={addon.name} className="pricelist-addon-card">
              <strong>{addon.name}</strong>
              <span>{addon.price}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <Card
          title={
            <span className="pricelist-card-title">
              <ShieldAlert size={17} color="var(--primary)" /> Must Read! Terms &amp; Condition
            </span>
          }
          subtitle="Ketentuan pemesanan resmi Cakevelys"
        >
          <ul className="terms-bullet-list">
            {TERMS_LIST.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>

        <div className="stack-md">
          <Card
            title={
              <span className="pricelist-card-title">
                <MapPin size={17} color="var(--primary)" /> Alamat Toko &amp; Self Pick Up
              </span>
            }
            subtitle='Ambil langsung di tempat · Cek "Cakevelys" on Google Maps'
          >
            <div className="location-pickup-box">
              <div className="location-pickup-title">📍 {pickupCity}</div>
              <p>
                {currentTenant.pickupAddress || 'Banyumanik, Semarang (Cek "Cakevelys" di Google Maps)'}
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ width: 'fit-content', textDecoration: 'none' }}
              >
                Buka Google Maps <ExternalLink size={14} />
              </a>
            </div>
          </Card>

          <Card
            title={
              <span className="pricelist-card-title">
                <Truck size={17} color="var(--primary)" /> Pilihan Pengiriman (Delivery)
              </span>
            }
            subtitle="Tersedia ambil di tempat atau pengiriman ojek online"
          >
            <ul className="terms-bullet-list">
              <li><strong>Self Pick Up:</strong> Ambil langsung di lokasi Cakevelys ({pickupCity}).</li>
              <li><strong>Pengiriman Ojol:</strong> Shopee Express, Gosend, Grab, dan layanan kurir instan lainnya.</li>
            </ul>
            <div style={{ marginTop: 12 }}>
              <AlertBanner
                tone="warning"
                title="Rekomendasi Ukuran Besar"
                description="Cake ≥ 16 cm & Mentai Cake 14 cm disarankan menggunakan Mobil atau Self Pick Up. Kerusakan akibat pengiriman motor di luar tanggung jawab toko."
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
