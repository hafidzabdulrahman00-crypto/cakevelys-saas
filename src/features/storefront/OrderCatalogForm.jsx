import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { Badge, Button, Card, formatRupiah, formatDateId } from '../../components/ui';

const FLAVOR_OPTIONS = [
  { id: 'f-choco', name: 'Double Chocolate Fudge (Signature)', note: 'Bolu cokelat moist dengan ganache dark chocolate' },
  { id: 'f-vanilla', name: 'Vanilla Strawberry Dream', note: 'Sponge cake vanilla lembut dengan selai stroberi asli' },
  { id: 'f-redvelvet', name: 'Red Velvet Cream Cheese', note: 'Red velvet klasik dengan frosting cream cheese gurih' },
  { id: 'f-matcha', name: 'Matcha Green Tea', note: 'Matcha Uji dengan krim lembut tidak terlalu manis' },
  { id: 'f-oreo', name: 'Cookies & Cream Oreo', note: 'Kombinasi vanilla sponge dan rempah biskuit Oreo' },
  { id: 'f-mentai', name: 'Savory Salmon Mentai (Khusus Mentai Cake)', note: 'Nasi sushi, salmon segar, saus mentai bakar gurih' },
];

const SIZE_OPTIONS = [
  { id: 's-10', name: 'Bento Mini (D: 10 cm)', multiplier: 0.75, note: 'Porsi 1–2 orang' },
  { id: 's-14', name: 'Diameter 14 cm (Small)', multiplier: 1.0, note: 'Porsi 3–4 orang (Standar)' },
  { id: 's-16', name: 'Diameter 16 cm (Medium)', multiplier: 1.25, note: 'Porsi 5–7 orang' },
  { id: 's-18', name: 'Diameter 18 cm (Large)', multiplier: 1.5, note: 'Porsi 8–10 orang' },
  { id: 's-20', name: 'Diameter 20 cm (Party)', multiplier: 1.8, note: 'Porsi 12–15 orang' },
];

const COMPLEXITY_OPTIONS = [
  { id: 'simple', label: 'Simple Minimalist (Tulisan & Piping Standar)', fee: 0, complexity: 'simple', hours: 2.0 },
  { id: 'sedang', label: 'Sedang (Gambar 2D Korea / Vintage Lace Border)', fee: 25000, complexity: 'sedang', hours: 3.5 },
  { id: 'rumit', label: 'Rumit (Lukis Wajah / Fondant 3D / Multi-Color)', fee: 45000, complexity: 'rumit', hours: 5.0 },
];

const ADDON_OPTIONS = [
  { id: 'add-lilin-angka', name: 'Lilin Angka Custom (per angka)', price: 5000 },
  { id: 'add-lilin-spiral', name: 'Set Lilin Spiral Metalik (Isi 6)', price: 10000 },
  { id: 'add-pisau', name: 'Pisau Kue Bening Higienis', price: 5000 },
  { id: 'add-kartu', name: 'Kartu Ucapan Custom Lettering', price: 5000 },
  { id: 'add-topper', name: 'Topper Akrilik "Happy Birthday"', price: 15000 },
];

const PRESET_REFERENCES = [
  { label: 'Custom Character Cake', url: '/images/catalog/IMG_9865.jpg' },
  { label: 'Crown Birthday Cake', url: '/images/catalog/IMG_9867.jpg' },
  { label: 'Custom Portrait Cake', url: '/images/catalog/IMG_9869.jpg' },
  { label: 'Character Face Cake', url: '/images/catalog/IMG_9870.jpg' },
  { label: 'Floral Celebration Cake', url: '/images/catalog/IMG_9871.jpg' },
  { label: 'Custom Message Cookie', url: '/images/catalog/IMG_9866.jpg' },
  { label: 'Celebration Cookie', url: '/images/catalog/IMG_9868.jpg' },
];

const PRODUCT_IMAGES = {
  Cake: '/images/catalog/IMG_9865.jpg',
  Cookies: '/images/catalog/IMG_9866.jpg',
  'Mentai Cake': '/images/catalog/IMG_9865.jpg',
};

export default function OrderCatalogForm({ onOrderCreated }) {
  const { currentTenant, getDailyLoad, createCustomerOrder } = useStore();

  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Form State
  const [selectedProduct, setSelectedProduct] = useState(currentTenant.catalog[0] || null);
  const [flavor, setFlavor] = useState(FLAVOR_OPTIONS[0].name);
  const [size, setSize] = useState(SIZE_OPTIONS[1]);
  const [complexity, setComplexity] = useState(COMPLEXITY_OPTIONS[1]);
  const [cakeText, setCakeText] = useState('Happy Birthday!');
  const [selectedAddons, setSelectedAddons] = useState(['add-pisau']);
  const [customAddonText, setCustomAddonText] = useState('');

  // Customer Data
  const [customerName, setCustomerName] = useState('');
  const [customerInstagram, setCustomerInstagram] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [referenceImageUrl, setReferenceImageUrl] = useState('');
  const [referenceImageName, setReferenceImageName] = useState('');

  // Delivery & Schedule
  const [deliveryDate, setDeliveryDate] = useState(tomorrow);
  const [deliveryTime, setDeliveryTime] = useState('13:00');
  const [deliveryMethod, setDeliveryMethod] = useState('instant'); // instant, sameday, pickup

  // Terms Agreement
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [formError, setFormError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);

  // Sisa Kuota Slot Harian Real-time
  const dailyLoad = useMemo(() => {
    return getDailyLoad(deliveryDate);
  }, [deliveryDate, getDailyLoad]);

  const isSameDay = deliveryDate === today;

  // Kalkulasi 4 Komponen Biaya Transparan
  const basePriceCalculated = useMemo(() => {
    if (!selectedProduct) return 0;
    return Math.round(selectedProduct.basePrice * (size?.multiplier || 1));
  }, [selectedProduct, size]);

  const designFee = complexity.fee;

  const deliveryFee = useMemo(() => {
    if (deliveryMethod === 'pickup') return 0;
    if (deliveryMethod === 'sameday') return 15000;
    return 25000; // Kurir Instant
  }, [deliveryMethod]);

  const addonsFee = useMemo(() => {
    return selectedAddons.reduce((sum, id) => {
      const item = ADDON_OPTIONS.find((a) => a.id === id);
      return sum + (item ? item.price : 0);
    }, 0);
  }, [selectedAddons]);

  const totalPrice = basePriceCalculated + designFee + deliveryFee + addonsFee;

  const handleToggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFillDemo = () => {
    setCustomerName('Ananda Putri Pratama');
    setCustomerInstagram('@anandaputri');
    setCustomerPhone('081298765432');
    setCustomerNotes('Tolong krim dekorasi warna pastel lilac ya, jangan terlalu manis.');
    setCakeText('HBD Putri ke-22 🌸');
    setAgreedToTerms(true);
    setFormError('');
  };

  const handleNextStep = () => {
    setFormError('');
    if (currentStep === 1 && !selectedProduct) {
      setFormError('Silakan pilih salah satu produk kue terlebih dahulu.');
      return;
    }
    if (currentStep === 2) {
      if (!deliveryDate) {
        setFormError('Silakan tentukan tanggal pengiriman kue.');
        return;
      }
      if (dailyLoad.isFull) {
        setFormError(`Slot produksi pada tanggal ${formatDateId(deliveryDate)} sudah penuh. Silakan pilih tanggal lain.`);
        return;
      }
      if (deliveryMethod !== 'pickup' && !deliveryAddress.trim()) {
        setFormError('Masukkan alamat lengkap untuk pengiriman kue.');
        return;
      }
    }
    if (currentStep === 3) {
      if (!customerName.trim() || !customerPhone.trim()) {
        setFormError('Lengkapi nama dan nomor WhatsApp terlebih dahulu.');
        return;
      }
    }
    setCurrentStep((step) => Math.min(4, step + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReferenceImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Pilih file gambar seperti JPG, PNG, atau WEBP.');
      event.target.value = '';
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFormError('Ukuran gambar maksimal 8 MB. Silakan pilih gambar yang lebih kecil.');
      event.target.value = '';
      return;
    }

    setFormError('');
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxDimension = 1200;
        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');
        if (!context) {
          setFormError('Gambar tidak dapat diproses. Coba pilih gambar lain.');
          return;
        }
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        setReferenceImageUrl(canvas.toDataURL('image/jpeg', 0.78));
        setReferenceImageName(file.name);
      };
      image.onerror = () => setFormError('Gambar tidak dapat dibaca. Coba pilih file lain.');
      image.src = String(reader.result);
    };
    reader.onerror = () => setFormError('Gagal membaca gambar. Silakan coba lagi.');
    reader.readAsDataURL(file);
  };

  const handlePreviousStep = () => {
    setFormError('');
    setCurrentStep((step) => Math.max(1, step - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!selectedProduct) {
      setFormError('Silakan pilih salah satu produk kue terlebih dahulu.');
      return;
    }
    if (!customerName.trim()) {
      setFormError('Nama lengkap pemesan wajib diisi.');
      return;
    }
    if (!customerPhone.trim()) {
      setFormError('Nomor WhatsApp/telepon aktif wajib diisi untuk koordinasi pengiriman.');
      return;
    }
    if (!deliveryDate) {
      setFormError('Silakan tentukan tanggal pengiriman kue.');
      return;
    }
    if (deliveryMethod !== 'pickup' && !deliveryAddress.trim()) {
      setFormError('Masukkan alamat lengkap untuk pengiriman kue.');
      return;
    }
    if (dailyLoad.isFull) {
      setFormError(`Slot produksi pada tanggal ${formatDateId(deliveryDate)} sudah PENUH (${dailyLoad.orderCount}/${dailyLoad.maxOrders} pesanan). Silakan pilih tanggal lain.`);
      return;
    }
    if (!agreedToTerms) {
      setFormError('Anda harus mencentang persetujuan ketentuan usaha (No-Cancel & Reschedule maks. H-1).');
      return;
    }

    const deliveryMethodLabel =
      deliveryMethod === 'pickup'
        ? 'Ambil Sendiri di Studio (Pick Up)'
        : deliveryMethod === 'sameday'
        ? 'Kurir Same-Day (Slot Sore)'
        : 'Kurir Instant Mobil/Motor';

    const orderPayload = {
      customerName: customerName.trim(),
      customerInstagram: customerInstagram.trim() ? (customerInstagram.trim().startsWith('@') ? customerInstagram.trim() : `@${customerInstagram.trim()}`) : '-',
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryMethod === 'pickup' ? '' : deliveryAddress.trim(),
      customerNotes: customerNotes.trim(),
      deliveryDate,
      deliveryTime,
      deliveryMethod: deliveryMethodLabel,
      referenceImageUrl,
      items: [
        {
          id: `item-${Date.now()}`,
          name: `${selectedProduct.name} (${size.name})`,
          category: selectedProduct.category,
          flavor,
          size: size.name,
          complexity: complexity.complexity,
          cakeText: cakeText.trim() || 'Tanpa Tulisan',
          estimatedHours: complexity.hours,
          addons: selectedAddons.map((id) => ADDON_OPTIONS.find((a) => a.id === id)?.name).filter(Boolean),
          notes: customAddonText ? `Pesan kartu: "${customAddonText}"` : '',
        },
      ],
      pricing: {
        basePrice: basePriceCalculated,
        designFee,
        deliveryFee,
        addonsFee,
        total: totalPrice,
      },
    };

    const created = createCustomerOrder(orderPayload);
    if (created && onOrderCreated) {
      onOrderCreated(created);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="stack-md">
      <details style={{ marginBottom: 4, color: 'var(--text-muted)', fontSize: 12 }}>
        <summary style={{ cursor: 'pointer', width: 'fit-content' }}>Mode demo</summary>
        <div style={{ padding: '10px 0' }}>
          <Button type="button" variant="secondary" size="sm" onClick={handleFillDemo}>
            Isi data simulasi
          </Button>
        </div>
      </details>

      <div style={{ background: '#fff', border: '1px solid var(--border-soft)', borderRadius: 14, padding: '16px 18px', marginBottom: 4 }}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' }}>Pemesanan kue</div>
            <strong style={{ color: 'var(--cocoa)', fontSize: 16 }}>{['Pilih kue', 'Jadwal & pengiriman', 'Data pemesan', 'Periksa pesanan'][currentStep - 1]}</strong>
          </div>
          <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700 }}>Langkah {currentStep} dari 4</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {[1, 2, 3, 4].map((step) => <div key={step} style={{ height: 5, borderRadius: 99, background: step <= currentStep ? 'var(--primary)' : 'var(--bg-subtle)' }} />)}
        </div>
        <div className="row-between" style={{ marginTop: 12, fontSize: 12 }}>
          <span style={{ color: 'var(--text-muted)' }}>{selectedProduct?.name || 'Pilih produk'} · {size.name}</span>
          <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(totalPrice)}</strong>
        </div>
      </div>

      {formError && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 18 }}>⚠️</span>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{formError}</div>
        </div>
      )}

      {currentStep === 1 && (
        <Card title="Pilih kue favoritmu" subtitle="Pilih salah satu koleksi di bawah, lalu atur detail sesuai keinginanmu.">
          <div className="catalog-product-strip" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
            {currentTenant.catalog.map((item) => {
              const isSelected = selectedProduct?.id === item.id;
              const imageUrl = PRODUCT_IMAGES[item.category] || PRODUCT_IMAGES.Cake;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="catalog-product-card"
                  onClick={() => setSelectedProduct(item)}
                  aria-pressed={isSelected}
                  style={{
                    position: 'relative', overflow: 'hidden', padding: 0, borderRadius: 16,
                    border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-soft)',
                    background: '#fff', cursor: 'pointer', textAlign: 'left', font: 'inherit',
                    color: 'var(--text-main)', boxShadow: isSelected ? '0 0 0 3px var(--primary-soft)' : 'none',
                  }}
                >
                  <div style={{ position: 'relative', width: '100%', aspectRatio: '4 / 4.2', overflow: 'hidden', background: 'var(--bg-subtle)' }}>
                    <img src={imageUrl} alt={item.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    {isSelected && (
                      <span style={{ position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 99, background: 'var(--primary)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900 }}>✓</span>
                    )}
                  </div>
                  <div style={{ padding: '12px 13px 14px' }}>
                    <strong style={{ display: 'block', color: 'var(--cocoa)', fontSize: 14, lineHeight: 1.35 }}>{item.name}</strong>
                    <span style={{ display: 'block', marginTop: 4, color: 'var(--text-muted)', fontSize: 11 }}>{item.description || (item.category === 'Cookies' ? 'Cookies pilihan untuk menemani momen spesial.' : 'Kue yang dapat disesuaikan dengan momen spesialmu.')}</span>
                    <span style={{ display: 'block', marginTop: 8, color: 'var(--primary)', fontSize: 13, fontWeight: 800 }}>Mulai {formatRupiah(item.basePrice)}</span>
                    <span className="catalog-product-action">{isSelected ? 'Produk dipilih · lanjut checkout' : 'Pilih untuk checkout'} <span aria-hidden="true">→</span></span>
                  </div>
                </button>
              );
            })}
          </div>

          <details open style={{ marginTop: 20, borderTop: '1px solid var(--border-soft)', paddingTop: 16 }} className="order-customize-panel">
            <summary style={{ cursor: 'pointer', color: 'var(--cocoa)', fontSize: 14, fontWeight: 800, listStylePosition: 'inside' }}>
              <span className="customize-summary-title">✦ Sesuaikan kue pilihanmu</span>
              <span className="customize-summary-hint">Atur rasa, ukuran, dekorasi, tulisan, dan inspirasi desain di sini</span>
            </summary>
            <div className="grid-2" style={{ marginTop: 16, gap: 14 }}>
              <div className="field">
                <label className="field-label">Rasa</label>
                <select className="select" value={flavor} onChange={(e) => setFlavor(e.target.value)}>
                  {FLAVOR_OPTIONS.map((f) => <option key={f.id} value={f.name}>{f.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label className="field-label">Ukuran</label>
                <select className="select" value={size.id} onChange={(e) => setSize(SIZE_OPTIONS.find((item) => item.id === e.target.value))}>
                  {SIZE_OPTIONS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <div className="field-hint"><strong>{formatRupiah(basePriceCalculated)}</strong></div>
              </div>
            </div>

            <div className="field" style={{ marginTop: 16 }}>
              <label className="field-label">Gaya dekorasi</label>
              <div className="grid-3" style={{ gap: 8 }}>
                {COMPLEXITY_OPTIONS.map((item, index) => {
                  const isSelected = complexity.id === item.id;
                  const labels = ['Simple', 'Medium', 'Complex'];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setComplexity(item)}
                      aria-pressed={isSelected}
                      style={{
                        cursor: 'pointer', padding: 12, borderRadius: 12,
                        border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-soft)',
                        background: isSelected ? 'var(--primary-soft)' : '#fff',
                        textAlign: 'left', font: 'inherit',
                      }}
                    >
                      <strong style={{ display: 'block', color: 'var(--cocoa)', fontSize: 13 }}>{labels[index]}</strong>
                      <span style={{ display: 'block', marginTop: 6, color: 'var(--primary)', fontWeight: 800, fontSize: 12 }}>
                        {item.fee === 0 ? 'Gratis' : '+' + formatRupiah(item.fee)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid-2" style={{ marginTop: 16, gap: 14 }}>
              <div className="field">
                <label className="field-label">Tulisan di kue</label>
                <input type="text" className="input" placeholder="Happy Birthday!" value={cakeText} onChange={(e) => setCakeText(e.target.value)} maxLength={45} />
                <div className="field-hint" style={{ textAlign: 'right' }}>{cakeText.length}/45</div>
              </div>
              <div className="field">
                <label className="field-label">Upload gambar referensi (opsional)</label>
                <input
                  type="file"
                  className="input"
                  accept="image/*"
                  onChange={handleReferenceImageUpload}
                  style={{ padding: '9px 10px', fontSize: 12 }}
                />
                <div className="field-hint">Pilih foto dari galeri atau perangkat. Maksimal 8 MB.</div>
                {referenceImageUrl && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
                    <img src={referenceImageUrl} alt="Preview gambar referensi kue" style={{ width: 76, height: 76, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--border-soft)' }} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ color: 'var(--cocoa)', fontSize: 12, fontWeight: 700 }}>Gambar referensi dipilih</div>
                      <div className="field-hint" style={{ overflowWrap: 'anywhere' }}>{referenceImageName || 'Inspirasi desain pilihan'}</div>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setReferenceImageUrl(''); setReferenceImageName(''); }} style={{ marginTop: 5 }}>Hapus gambar</button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="field" style={{ marginTop: 16 }}>
              <label className="field-label">Pilih inspirasi desain</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: 10 }}>
                {PRESET_REFERENCES.map((item) => {
                  const isSelected = referenceImageUrl === item.url;
                  return (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => { setReferenceImageUrl(item.url); setReferenceImageName(''); }}
                      aria-pressed={isSelected}
                      style={{
                        position: 'relative', overflow: 'hidden', padding: 0, borderRadius: 12,
                        border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-soft)',
                        background: '#fff', cursor: 'pointer', textAlign: 'left',
                      }}
                    >
                      <img src={item.url} alt={item.label} loading="lazy" style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block' }} />
                      {isSelected && <span style={{ position: 'absolute', top: 7, right: 7, background: 'var(--primary)', color: '#fff', borderRadius: 99, width: 24, height: 24, display: 'grid', placeItems: 'center', fontWeight: 900 }}>✓</span>}
                      <span style={{ display: 'block', padding: '8px 9px', color: 'var(--cocoa)', fontSize: 11, fontWeight: 700 }}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </details>
        </Card>
      )}

      {currentStep === 2 && (
        <>
      {/* LANGKAH 2: JADWAL & KUOTA SLOT */}
      <Card
        title="Jadwal & pengiriman"
        subtitle="Tentukan kapan dan bagaimana pesanan diterima."
      >
        <div className="grid-2" style={{ gap: 16 }}>
          <div className="field">
            <label className="field-label">Tanggal Pengiriman / Acara</label>
            <input
              type="date"
              className="input"
              value={deliveryDate}
              min={today}
              onChange={(e) => setDeliveryDate(e.target.value)}
            />
            {isSameDay && (
              <div style={{ marginTop: 6, padding: '6px 10px', background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', borderRadius: 8, fontSize: 12, color: 'var(--warning-text)', fontWeight: 600 }}>
                ⚡ <strong>Pesanan Same-Day Terdeteksi:</strong> Pastikan memilih jam kirim minimal 3 jam dari sekarang agar dapur sempat memproses kue Anda.
              </div>
            )}
          </div>

          <div className="field">
            <label className="field-label">Estimasi Jam Pengiriman Tiba</label>
            <select className="select" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)}>
              <option value="10:00">10:00 WIB (Pagi)</option>
              <option value="11:30">11:30 WIB (Siang)</option>
              <option value="13:00">13:00 WIB (Siang)</option>
              <option value="15:00">15:00 WIB (Sore)</option>
              <option value="17:00">17:00 WIB (Sore)</option>
              <option value="19:00">19:00 WIB (Malam)</option>
            </select>
            <div className="field-hint">Pengiriman menggunakan kurir berpendingin atau kurir khusus kue.</div>
          </div>
        </div>

        {/* STATUS KUOTA SLOT REAL-TIME */}
        <div
          style={{
            marginTop: 14,
            padding: 14,
            borderRadius: 12,
            border: dailyLoad.isFull ? '1px solid var(--danger-border)' : dailyLoad.isWarning ? '1px solid var(--warning-border)' : '1px solid var(--success-border)',
            background: dailyLoad.isFull ? 'var(--danger-bg)' : dailyLoad.isWarning ? 'var(--warning-bg)' : 'var(--success-bg)',
          }}
        >
          <div className="row-between">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>{dailyLoad.isFull ? '🔴' : dailyLoad.isWarning ? '🟡' : '🟢'}</span>
              <div>
                <strong style={{ fontSize: 14, color: dailyLoad.isFull ? 'var(--danger-text)' : dailyLoad.isWarning ? 'var(--warning-text)' : 'var(--success-text)' }}>
                  {dailyLoad.isFull
                    ? `Slot Tanggal ${formatDateId(deliveryDate)} Telah PENUH`
                    : dailyLoad.isWarning
                    ? `Slot Tanggal ${formatDateId(deliveryDate)} Tersisa Sedikit`
                    : `Slot Tanggal ${formatDateId(deliveryDate)} Tersedia`}
                </strong>
                <div style={{ fontSize: 12, marginTop: 2, color: 'var(--cocoa-soft)' }}>
                  Terisi <strong>{dailyLoad.orderCount} dari {dailyLoad.maxOrders} pesanan</strong> (Estimasi beban: {dailyLoad.totalHours} dari {dailyLoad.maxHours} jam kerja dapur).
                </div>
              </div>
            </div>
            <Badge tone={dailyLoad.isFull ? 'danger' : dailyLoad.isWarning ? 'warning' : 'success'}>
              {dailyLoad.remainingSlots} Slot Tersisa
            </Badge>
          </div>
        </div>

        {/* Metode Pengiriman */}
        <div className="field" style={{ marginTop: 14 }}>
          <label className="field-label">Metode Pengiriman</label>
          <div className="grid-3" style={{ gap: 10 }}>
            <div
              onClick={() => setDeliveryMethod('instant')}
              style={{
                cursor: 'pointer',
                padding: '10px 12px',
                borderRadius: 10,
                border: deliveryMethod === 'instant' ? '2px solid var(--primary)' : '1px solid var(--border-soft)',
                background: deliveryMethod === 'instant' ? 'var(--bg-blush)' : '#fff',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 13 }}>🚗 Kurir Instant (+Rp25.000)</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>Rekomendasi kue bertingkat / bento</div>
            </div>

            <div
              onClick={() => setDeliveryMethod('sameday')}
              style={{
                cursor: 'pointer',
                padding: '10px 12px',
                borderRadius: 10,
                border: deliveryMethod === 'sameday' ? '2px solid var(--primary)' : '1px solid var(--border-soft)',
                background: deliveryMethod === 'sameday' ? 'var(--bg-blush)' : '#fff',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 13 }}>🛵 Same-Day (+Rp15.000)</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>Untuk cookies atau kue tahan guncangan</div>
            </div>

            <div
              onClick={() => setDeliveryMethod('pickup')}
              style={{
                cursor: 'pointer',
                padding: '10px 12px',
                borderRadius: 10,
                border: deliveryMethod === 'pickup' ? '2px solid var(--primary)' : '1px solid var(--border-soft)',
                background: deliveryMethod === 'pickup' ? 'var(--bg-blush)' : '#fff',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 13 }}>🏠 Ambil Sendiri (Rp0)</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>Pick-up langsung ke studio Cakevelys</div>
            </div>
          </div>
        </div>
        {deliveryMethod !== 'pickup' && (
          <div className="field" style={{ marginTop: 16 }}>
            <label className="field-label">Alamat lengkap pengiriman *</label>
            <textarea className="textarea" rows={3} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} placeholder="Nama jalan, nomor rumah/kos, RT/RW, kelurahan, kecamatan, kota, dan patokan lokasi" />
            <div className="field-hint">Pastikan alamat dan patokan lokasi sudah benar agar kurir mudah menemukan tujuan.</div>
          </div>
        )}
      </Card>

        </>
      )}

      {currentStep === 3 && (
        <>
      {/* LANGKAH 3: ADD-ONS & DATA PEMESAN */}
      <Card title="Langkah 3: Aksesoris & Data Pemesan" subtitle="Pastikan kontak aktif agar tidak terjadi kendala saat verifikasi">
        <div className="field">
          <label className="field-label">Pilih Aksesoris / Add-ons Tambahan</label>
          <div className="grid-2" style={{ gap: 8, marginTop: 4 }}>
            {ADDON_OPTIONS.map((addon) => {
              const checked = selectedAddons.includes(addon.id);
              return (
                <label
                  key={addon.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: checked ? '1px solid var(--primary)' : '1px solid var(--border-soft)',
                    background: checked ? 'var(--bg-blush)' : '#fff',
                    cursor: 'pointer',
                    fontSize: 13,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleAddon(addon.id)}
                  />
                  <div style={{ flexGrow: 1 }}>{addon.name}</div>
                  <strong style={{ color: 'var(--primary)', fontSize: 12 }}>+{formatRupiah(addon.price)}</strong>
                </label>
              );
            })}
          </div>
        </div>

        {selectedAddons.includes('add-kartu') && (
          <div className="field" style={{ marginTop: 10 }}>
            <label className="field-label">Teks Pesan Kartu Ucapan</label>
            <input
              type="text"
              className="input"
              placeholder="Tulis pesan yang ingin dicetak pada kartu ucapan..."
              value={customAddonText}
              onChange={(e) => setCustomAddonText(e.target.value)}
            />
          </div>
        )}

        {/* Data Diri Pemesan */}
        <div className="grid-3" style={{ marginTop: 14, gap: 14 }}>
          <div className="field">
            <label className="field-label">Nama Lengkap Pemesan *</label>
            <input
              type="text"
              className="input"
              placeholder="Contoh: Ananda Putri"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label className="field-label">Username Instagram (opsional)</label>
            <input
              type="text"
              className="input"
              placeholder="@anandaputri"
              value={customerInstagram}
              onChange={(e) => setCustomerInstagram(e.target.value)}
            />
            <div className="field-hint">Boleh dikosongkan. Konfirmasi utama dilakukan melalui WhatsApp.</div>
          </div>

          <div className="field">
            <label className="field-label">Nomor WhatsApp / HP Aktif *</label>
            <input
              type="tel"
              className="input"
              placeholder="0812xxxxxxxx"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="field" style={{ marginTop: 10 }}>
          <label className="field-label">Catatan Tambahan untuk Baker / Kurir</label>
          <textarea
            className="textarea"
            rows={2}
            placeholder="Contoh: Titip di pos satpam komplek blok B2 atau tambahkan lilin ekstra jika ada..."
            value={customerNotes}
            onChange={(e) => setCustomerNotes(e.target.value)}
          />
        </div>
      </Card>

        </>
      )}

      {currentStep === 4 && (
        <>
      {/* LANGKAH 4: RINCIAN 4 KOMPONEN BIAYA & PERSETUJUAN SYARAT */}
      <Card
        title="Langkah 4: Rincian 4 Komponen Biaya & Persetujuan Usaha"
        subtitle="Transparansi biaya sesuai aturan baku sistem bisnis Cakevelys"
      >
        <div style={{ background: 'var(--bg-canvas)', borderRadius: 12, padding: 16, border: '1px solid var(--border-soft)' }}>
          <h4 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5, color: 'var(--cocoa-soft)', marginBottom: 12 }}>
            Ringkasan pembayaran
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
            <div className="row-between">
              <span>1. Base Cake ({selectedProduct?.name} - {size.name})</span>
              <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(basePriceCalculated)}</strong>
            </div>
            <div className="row-between">
              <span>2. Design Complexity Fee ({complexity.label.split('(')[0]})</span>
              <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(designFee)}</strong>
            </div>
            <div className="row-between">
              <span>3. Delivery Fee ({deliveryMethod === 'pickup' ? 'Ambil Sendiri' : deliveryMethod === 'sameday' ? 'Same-Day' : 'Kurir Instant'})</span>
              <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(deliveryFee)}</strong>
            </div>
            <div className="row-between">
              <span>4. Add-ons & Aksesoris ({selectedAddons.length} item)</span>
              <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(addonsFee)}</strong>
            </div>
            <div
              className="row-between"
              style={{
                marginTop: 8,
                paddingTop: 12,
                borderTop: '2px dashed var(--border-strong)',
                fontSize: 16,
              }}
            >
              <strong style={{ color: 'var(--cocoa)' }}>TOTAL PEMBAYARAN (NOMINAL PAS)</strong>
              <strong style={{ fontSize: 20, color: 'var(--primary)' }}>{formatRupiah(totalPrice)}</strong>
            </div>
          </div>
        </div>

        {/* KOTAK KETENTUAN USAHA BAKERY */}
        <div style={{ marginTop: 16, padding: 14, background: 'var(--bg-blush)', borderRadius: 10, border: '1px solid var(--primary-soft)' }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--primary)', marginBottom: 6 }}>
            Sebelum melanjutkan, perhatikan ketentuan berikut:
          </div>
          <div style={{ fontSize: 12, color: 'var(--cocoa-soft)', lineHeight: 1.55 }}>
            {currentTenant.termsText || '100% Homemade & Freshly Baked. Pembayaran penuh di muka (Full Payment). Pesanan TIDAK dapat dibatalkan & TIDAK ada refund setelah pembayaran. Perubahan jadwal (Reschedule) hanya diperkenankan MAKSIMAL H-1 sebelum tanggal kirim.'}
          </div>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 12, cursor: 'pointer', fontSize: 12.5, fontWeight: 700, color: 'var(--cocoa)' }}>
            <input
              type="checkbox"
              style={{ marginTop: 3 }}
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              required
            />
            <span>
              Saya telah membaca, memahami, dan menyetujui seluruh ketentuan pemesanan di atas (kebijakan <em>No-Cancel</em>, <em>Full Payment</em>, dan <em>Reschedule</em> maksimal H-1).
            </span>
          </label>
        </div>

        {/* Tombol Submit Order */}
        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={dailyLoad.isFull || !agreedToTerms}
            style={{ minWidth: 220, fontSize: 14, fontWeight: 700 }}
          >
            Lanjut ke Pembayaran QRIS Dinamis ({formatRupiah(totalPrice)}) →
          </Button>
        </div>
      </Card>
        </>
      )}

      <div className="row-between" style={{ paddingTop: 8 }}>
        <Button type="button" variant="secondary" onClick={handlePreviousStep} disabled={currentStep === 1}>
          Kembali
        </Button>
        {currentStep < 4 && (
          <Button type="button" variant="primary" onClick={handleNextStep}>
            {currentStep === 1 ? 'Lanjut ke jadwal' : currentStep === 2 ? 'Lanjut ke data pemesan' : 'Periksa pesanan'} <span aria-hidden="true">→</span>
          </Button>
        )}
      </div>
    </form>
  );
}
