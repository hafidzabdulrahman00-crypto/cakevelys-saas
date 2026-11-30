import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bike, ExternalLink, Gift, MapPin, Sparkles, Store, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Badge, Button, Card, formatDateId, formatRupiah } from '../../components/ui';

const CAKE_SIZES = [
  { id: 'cake-10', name: '10 cm (Bento)', price: 58000, multiplier: 0.75, needsCar: false, note: 'Bento Cake · Start Rp58.000' },
  { id: 'cake-12', name: '12 cm', price: 78000, multiplier: 0.9, needsCar: false, note: 'Start Rp78.000' },
  { id: 'cake-14', name: '14 cm', price: 110000, multiplier: 1.0, needsCar: false, note: 'Start Rp110.000' },
  { id: 'cake-16', name: '16 cm', price: 150000, multiplier: 1.25, needsCar: true, note: 'Start Rp150.000 · Disarankan Mobil / Self Pick Up' },
  { id: 'cake-18', name: '18 cm', price: 180000, multiplier: 1.5, needsCar: true, note: 'Start Rp180.000 · Disarankan Mobil / Self Pick Up' },
  { id: 'cake-custom', name: 'Custom Size (20 cm+)', price: 200000, multiplier: 1.8, needsCar: true, note: 'Start Rp200.000++ · Disarankan Mobil / Self Pick Up' },
];

const CAKE_SHAPES = [
  { id: 'circle', name: 'Circle (Bulat)' },
  { id: 'heart', name: 'Heart (Hati)' },
];

const CAKE_FLAVORS = [
  { id: 'f-vanilla', name: 'Vanilla Sponge Cake', extraFee: 0, note: 'Sponge cake vanilla lembut' },
  { id: 'f-redvelvet', name: 'Redvelvet Sponge Cake', extraFee: 0, note: 'Sponge cake redvelvet klasik' },
  { id: 'f-choco', name: 'Chocolate Sponge Cake', extraFee: 0, note: 'Sponge cake cokelat moist' },
];

const COOKIE_SIZES = [
  { id: 'cookie-12', name: '12 cm (Bento Cookie)', price: 45000, multiplier: 0.8, needsCar: false, note: 'Bento Cookie · Start Rp45.000' },
  { id: 'cookie-18', name: '18 cm (Giant Cookie)', price: 78000, multiplier: 1.0, needsCar: false, note: 'Giant Cookie · Start Rp78.000' },
  { id: 'cookie-custom', name: 'Custom Size', price: 150000, multiplier: 1.8, needsCar: false, note: 'Custom Size · Start Rp150.000++' },
];

const COOKIE_FLAVORS = [
  { id: 'cf-classic', name: 'Signature Classic', extraFee: 0, note: 'OG Brown Sugar Cookie' },
  { id: 'cf-seasalt', name: 'Sea Salt Monster', extraFee: 0, note: 'Blue Cookie Dough with sea salt' },
  { id: 'cf-smores', name: 'Smores (+Rp5.000)', extraFee: 5000, note: 'OG Brown Sugar Cookie with marshmallows' },
  { id: 'cf-cnc', name: 'Cookies & Cream (+Rp5.000)', extraFee: 5000, note: 'OG Brown Sugar Cookie with cookies & cream' },
  { id: 'cf-redvelvet', name: 'Redvelvet (+Rp10.000)', extraFee: 10000, note: 'Redvelvet cookie with cheese filling' },
  { id: 'cf-choco', name: 'Choco Paradise (+Rp10.000)', extraFee: 10000, note: 'Chocolate cookie with chocolate filling' },
];

const MENTAI_SIZES = [
  { id: 'mentai-10', name: '10 cm', price: 50000, chickenExtra: 5000, multiplier: 1.0, needsCar: false, note: 'Crabstick Rp50.000 · Chicken Rp55.000' },
  { id: 'mentai-14', name: '14 cm', price: 100000, chickenExtra: 10000, multiplier: 1.8, needsCar: true, note: 'Crabstick Rp100.000 · Chicken Rp110.000 · Disarankan Mobil / Self Pick Up' },
];

const MENTAI_FLAVORS = [
  { id: 'mf-crab', name: 'Crabstick', isChicken: false, extraFee: 0, note: 'Savory mentai topping crabstick' },
  { id: 'mf-chicken', name: 'Chicken', isChicken: true, extraFee: 0, note: 'Savory mentai topping chicken (+5k di 10 cm / +10k di 14 cm)' },
];

const COMPLEXITY_OPTIONS = [
  { id: 'simple', label: 'Simple Minimalist (Polos / Tulisan Standar)', fee: 0, complexity: 'simple', hours: 2.0 },
  { id: 'sedang', label: 'Design Sedang (Piping Vintage / Gambar 2D)', fee: 15000, complexity: 'sedang', hours: 3.5 },
  { id: 'rumit', label: 'Design Karakter / Portrait / Detail Khusus', fee: 35000, complexity: 'rumit', hours: 5.0 },
];

const ADDON_OPTIONS = [
  { id: 'add-candle', name: 'Candle (Lilin Kue)', price: 2000, perPcs: true, note: 'Rp2.000 / pcs' },
  { id: 'add-topper', name: 'Topper Custom', price: 10000, note: 'Mulai >10k' },
  { id: 'add-fruit', name: 'Fresh Fruit (Topping Buah)', price: 10000, note: 'Mulai >10k' },
  { id: 'add-crown', name: 'Crown (Mahkota Kue)', price: 50000, note: 'Mulai >50k' },
];

const PRESET_REFERENCES = [
  { label: 'Custom Character Cake', url: '/images/catalog/IMG_9865.jpg', pos: 'center 42%' },
  { label: 'Crown Birthday Cake', url: '/images/catalog/IMG_9867.jpg', pos: 'center 45%' },
  { label: 'Custom Portrait Cake', url: '/images/catalog/IMG_9869.jpg', pos: 'center 50%' },
  { label: 'Character Face Cake', url: '/images/catalog/IMG_9870.jpg', pos: 'center 48%' },
  { label: 'Floral Celebration Cake', url: '/images/catalog/IMG_9871.jpg', pos: 'center 62%' },
  { label: 'Custom Message Cookie', url: '/images/catalog/IMG_9866.jpg', pos: 'center 50%' },
  { label: 'Celebration Cookie', url: '/images/catalog/IMG_9868.jpg', pos: 'center 50%' },
];

const PRODUCT_MEDIA_BY_ID = {
  'cat-1': { url: '/images/catalog/IMG_9865.jpg', pos: 'center 42%', badge: 'Custom Cake' },
  'cat-2': { url: '/images/catalog/IMG_9868.jpg', pos: 'center 50%', badge: 'Custom Cookie' },
  'cat-3': { url: '/images/catalog/IMG_9870.jpg', pos: 'center 48%', badge: 'Mentai Cake' },
  'cat-m1': { url: '/images/catalog/IMG_9871.jpg', pos: 'center 62%', badge: 'Bento Cake' },
  'cat-m2': { url: '/images/catalog/IMG_9866.jpg', pos: 'center 50%', badge: 'Gift Box' },
};

const PRODUCT_MEDIA_BY_CATEGORY = {
  Cake: { url: '/images/catalog/IMG_9865.jpg', pos: 'center 42%', badge: 'Custom Cake' },
  Cookies: { url: '/images/catalog/IMG_9868.jpg', pos: 'center 50%', badge: 'Custom Cookie' },
  'Mentai Cake': { url: '/images/catalog/IMG_9870.jpg', pos: 'center 48%', badge: 'Mentai Cake' },
};

const WIZARD_STEPS = [
  { step: 1, label: 'Pilih kue' },
  { step: 2, label: 'Jadwal & kirim' },
  { step: 3, label: 'Data pemesan' },
  { step: 4, label: 'Konfirmasi' },
];

function getProductMedia(item) {
  if (!item) return PRODUCT_MEDIA_BY_CATEGORY.Cake;
  return PRODUCT_MEDIA_BY_ID[item.id] || PRODUCT_MEDIA_BY_CATEGORY[item.category] || PRODUCT_MEDIA_BY_CATEGORY.Cake;
}

function getCategoryConfig(category) {
  if (category === 'Cookies') {
    return { sizes: COOKIE_SIZES, flavors: COOKIE_FLAVORS, defaultSizeIndex: 1 };
  }
  if (category === 'Mentai Cake') {
    return { sizes: MENTAI_SIZES, flavors: MENTAI_FLAVORS, defaultSizeIndex: 0 };
  }
  return { sizes: CAKE_SIZES, flavors: CAKE_FLAVORS, defaultSizeIndex: 2 };
}

function validateWhatsAppPhone(rawValue, { requireFilled = false } = {}) {
  if (rawValue.length > 0 && !/^\d+$/.test(rawValue)) {
    return 'Nomor WhatsApp wajib menggunakan angka saja (0–9). Huruf, spasi, atau tanda baca tidak diperbolehkan.';
  }
  if (requireFilled && !rawValue.trim()) {
    return 'Nomor WhatsApp aktif wajib diisi untuk koordinasi pengiriman.';
  }
  if ((requireFilled || rawValue.length > 0) && rawValue.length > 0 && (rawValue.length < 9 || rawValue.length > 15)) {
    return 'Nomor WhatsApp harus terdiri dari 9–15 digit angka (contoh: 081234567890).';
  }
  return '';
}

export default function OrderCatalogForm({ onOrderCreated }) {
  const { currentTenant, getDailyLoad, createCustomerOrder } = useStore();

  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  const formTopRef = useRef(null);
  const phoneInputRef = useRef(null);

  const initialProduct = currentTenant.catalog[0] || null;
  const initialConfig = getCategoryConfig(initialProduct?.category);

  // Form State
  const [selectedProduct, setSelectedProduct] = useState(initialProduct);
  const [flavorId, setFlavorId] = useState(initialConfig.flavors[0].id);
  const [sizeId, setSizeId] = useState(initialConfig.sizes[initialConfig.defaultSizeIndex]?.id || initialConfig.sizes[0].id);
  const [shape, setShape] = useState(CAKE_SHAPES[0].name);
  const [complexity, setComplexity] = useState(COMPLEXITY_OPTIONS[1]);
  const [cakeText, setCakeText] = useState('Happy Birthday!');
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [candleQty, setCandleQty] = useState(1);
  const [customAddonText, setCustomAddonText] = useState('');

  // Customer Data
  const [customerName, setCustomerName] = useState('');
  const [customerInstagram, setCustomerInstagram] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [referenceImageUrl, setReferenceImageUrl] = useState('');
  const [referenceImageName, setReferenceImageName] = useState('');

  // Delivery & Schedule ('pickup' | 'ojol_car' | 'ojol_motor')
  const [deliveryDate, setDeliveryDate] = useState(tomorrow);
  const [deliveryTime, setDeliveryTime] = useState('13:00');
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');

  // Terms Agreement
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [formError, setFormError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);

  // Sync product when tenant switches
  useEffect(() => {
    const first = currentTenant.catalog[0] || null;
    setSelectedProduct(first);
    const cfg = getCategoryConfig(first?.category);
    setSizeId(cfg.sizes[cfg.defaultSizeIndex]?.id || cfg.sizes[0].id);
    setFlavorId(cfg.flavors[0].id);
    setShape(CAKE_SHAPES[0].name);
  }, [currentTenant.id]);

  const categoryConfig = useMemo(
    () => getCategoryConfig(selectedProduct?.category),
    [selectedProduct?.category]
  );

  const size = useMemo(
    () => categoryConfig.sizes.find((s) => s.id === sizeId) || categoryConfig.sizes[0],
    [categoryConfig, sizeId]
  );

  const flavorObj = useMemo(
    () => categoryConfig.flavors.find((f) => f.id === flavorId) || categoryConfig.flavors[0],
    [categoryConfig, flavorId]
  );

  const handleSelectProduct = (item) => {
    setSelectedProduct(item);
    const cfg = getCategoryConfig(item?.category);
    setSizeId(cfg.sizes[cfg.defaultSizeIndex]?.id || cfg.sizes[0].id);
    setFlavorId(cfg.flavors[0].id);
    if (item?.category === 'Cake') setShape(CAKE_SHAPES[0].name);
  };

  const hasNonDigitPhone = customerPhone.length > 0 && !/^\d+$/.test(customerPhone);
  const phoneError =
    hasNonDigitPhone || phoneTouched
      ? validateWhatsAppPhone(customerPhone, { requireFilled: phoneTouched })
      : '';
  const isPhoneValid = /^\d{9,15}$/.test(customerPhone);

  // Sisa Kuota Slot Harian Real-time
  const dailyLoad = useMemo(() => {
    return getDailyLoad(deliveryDate);
  }, [deliveryDate, getDailyLoad]);

  const isSameDay = deliveryDate === today;

  // Kalkulasi 4 Komponen Biaya sesuai Pricelist Cakevelys 2026
  const basePriceCalculated = useMemo(() => {
    if (!selectedProduct || !size) return 0;
    const isCakevelys = currentTenant.slug === 'cakevelys';
    const base = isCakevelys
      ? size.price
      : Math.round((Number(selectedProduct.basePrice) || 0) * (size.multiplier || 1));

    const flavorExtra =
      selectedProduct.category === 'Mentai Cake'
        ? flavorObj?.isChicken
          ? size.chickenExtra || 0
          : 0
        : flavorObj?.extraFee || 0;

    return base + flavorExtra;
  }, [currentTenant.slug, selectedProduct, size, flavorObj]);

  const designFee = complexity.fee;

  const deliveryFee = useMemo(() => {
    if (deliveryMethod === 'pickup') return 0;
    if (deliveryMethod === 'ojol_motor') return 15000;
    return 25000; // ojol_car
  }, [deliveryMethod]);

  const addonsFee = useMemo(() => {
    return selectedAddons.reduce((sum, id) => {
      const item = ADDON_OPTIONS.find((a) => a.id === id);
      if (!item) return sum;
      if (item.perPcs) return sum + item.price * Math.max(1, candleQty);
      return sum + item.price;
    }, 0);
  }, [selectedAddons, candleQty]);

  const totalPrice = basePriceCalculated + designFee + deliveryFee + addonsFee;

  const isLargeSizeWarning = deliveryMethod === 'ojol_motor' && Boolean(size?.needsCar);
  const pickupMapsUrl = currentTenant.mapsUrl || 'https://share.google/IE0uQyELsgOeJ95qe';
  const pickupCity = currentTenant.city || 'Banyumanik, Semarang';

  const scrollToFormTop = () => {
    window.requestAnimationFrame(() => {
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleToggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFillDemo = () => {
    setCustomerName('Ananda Putri Pratama');
    setCustomerInstagram('@anandaputri');
    setCustomerPhone('081298765432');
    setPhoneTouched(false);
    if (deliveryMethod !== 'pickup' && !deliveryAddress.trim()) {
      setDeliveryAddress('Jl. Setiabudi No. 45, Banyumanik, Semarang (dekat gerbang perumahan)');
    }
    setCustomerNotes('Tolong krim dekorasi warna pastel lilac ya, tidak terlalu manis.');
    setCakeText('HBD Putri ke-22');
    setCustomAddonText('Selamat ulang tahun ke-22! Sehat & bahagia selalu.');
    setAgreedToTerms(true);
    setFormError('');
  };

  const handleStepPillClick = (targetStep) => {
    if (targetStep >= currentStep) return;
    setFormError('');
    setCurrentStep(targetStep);
    scrollToFormTop();
  };

  const handleNextStep = () => {
    setFormError('');
    if (currentStep === 1 && !selectedProduct) {
      setFormError('Silakan pilih salah satu produk terlebih dahulu.');
      return;
    }
    if (currentStep === 2) {
      if (!deliveryDate) {
        setFormError('Silakan tentukan tanggal pengiriman / pengambilan.');
        return;
      }
      if (dailyLoad.isFull) {
        setFormError(`Slot produksi pada tanggal ${formatDateId(deliveryDate)} sudah penuh. Silakan pilih tanggal lain.`);
        return;
      }
      if (deliveryMethod !== 'pickup' && !deliveryAddress.trim()) {
        setFormError('Masukkan alamat lengkap untuk pengiriman Ojol.');
        return;
      }
    }
    if (currentStep === 3) {
      if (!customerName.trim()) {
        setFormError('Nama lengkap pemesan wajib diisi.');
        return;
      }
      const waErr = validateWhatsAppPhone(customerPhone, { requireFilled: true });
      if (waErr) {
        setPhoneTouched(true);
        setFormError(waErr);
        window.requestAnimationFrame(() => phoneInputRef.current?.focus());
        return;
      }
    }
    setCurrentStep((step) => Math.min(4, step + 1));
    scrollToFormTop();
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
    scrollToFormTop();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!selectedProduct) {
      setFormError('Silakan pilih salah satu produk terlebih dahulu.');
      setCurrentStep(1);
      return;
    }
    if (!customerName.trim()) {
      setFormError('Nama lengkap pemesan wajib diisi.');
      setCurrentStep(3);
      return;
    }
    const waErr = validateWhatsAppPhone(customerPhone, { requireFilled: true });
    if (waErr) {
      setPhoneTouched(true);
      setFormError(waErr);
      setCurrentStep(3);
      window.requestAnimationFrame(() => phoneInputRef.current?.focus());
      return;
    }
    if (!deliveryDate) {
      setFormError('Silakan tentukan tanggal pengiriman / pengambilan.');
      setCurrentStep(2);
      return;
    }
    if (deliveryMethod !== 'pickup' && !deliveryAddress.trim()) {
      setFormError('Masukkan alamat lengkap untuk pengiriman Ojol.');
      setCurrentStep(2);
      return;
    }
    if (dailyLoad.isFull) {
      setFormError(`Slot produksi pada tanggal ${formatDateId(deliveryDate)} sudah PENUH (${dailyLoad.orderCount}/${dailyLoad.maxOrders} pesanan). Silakan pilih tanggal lain.`);
      setCurrentStep(2);
      return;
    }
    if (!agreedToTerms) {
      setFormError('Anda harus mencentang persetujuan ketentuan usaha Cakevelys terlebih dahulu.');
      return;
    }

    const deliveryMethodLabel =
      deliveryMethod === 'pickup'
        ? `Self Pick Up (${pickupCity})`
        : deliveryMethod === 'ojol_motor'
        ? 'Pengiriman Ojol Motor (Shopee Express / Gosend / Grab)'
        : 'Pengiriman Ojol Mobil (Shopee Express / GrabCar / GoCar)';

    const addonNames = selectedAddons
      .map((id) => {
        const item = ADDON_OPTIONS.find((a) => a.id === id);
        if (!item) return null;
        return item.perPcs ? `${item.name} (${candleQty} pcs)` : item.name;
      })
      .filter(Boolean);

    const orderPayload = {
      customerName: customerName.trim(),
      customerInstagram: customerInstagram.trim()
        ? customerInstagram.trim().startsWith('@')
          ? customerInstagram.trim()
          : `@${customerInstagram.trim()}`
        : '-',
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
          flavor: flavorObj.name,
          shape: selectedProduct.category === 'Cake' ? shape : '',
          size: size.name,
          complexity: complexity.complexity,
          cakeText: cakeText.trim() || 'Tanpa Tulisan',
          estimatedHours: complexity.hours,
          addons: ['Free Pisau Kue & Greeting Card', ...addonNames],
          notes: customAddonText ? `Pesan Greeting Card: "${customAddonText}"` : '',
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

  const selectedMedia = getProductMedia(selectedProduct);
  const termsLines = String(currentTenant.termsText || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <form ref={formTopRef} onSubmit={handleSubmit} className="stack-md" noValidate>
      <details style={{ marginBottom: 2, color: 'var(--text-muted)', fontSize: 12 }}>
        <summary style={{ cursor: 'pointer', width: 'fit-content' }}>Mode demo</summary>
        <div style={{ padding: '10px 0' }}>
          <Button type="button" variant="secondary" size="sm" onClick={handleFillDemo}>
            Isi data simulasi
          </Button>
        </div>
      </details>

      <div className="storefront-stepper">
        <div className="row-between">
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' }}>
              Pemesanan kue
            </div>
            <strong style={{ color: 'var(--cocoa)', fontSize: 16 }}>
              {['Pilih kue', 'Jadwal & pengiriman', 'Data pemesan', 'Periksa pesanan'][currentStep - 1]}
            </strong>
          </div>
          <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700 }}>
            Langkah {currentStep} dari 4
          </span>
        </div>

        <div className="storefront-step-track" role="list" aria-label="Tahapan pemesanan">
          {WIZARD_STEPS.map((item) => {
            const isDone = item.step < currentStep;
            const isActive = item.step === currentStep;
            return (
              <button
                key={item.step}
                type="button"
                className={`storefront-step-pill ${isDone ? 'is-done is-clickable' : ''} ${isActive ? 'is-active' : ''}`}
                onClick={() => handleStepPillClick(item.step)}
                disabled={!isDone}
                aria-current={isActive ? 'step' : undefined}
              >
                <div className="storefront-step-bar" />
                <span className="storefront-step-caption">{item.step}. {item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="row-between" style={{ marginTop: 12, fontSize: 12 }}>
          <span style={{ color: 'var(--text-muted)' }}>
            {selectedProduct?.name || 'Pilih produk'} · {size.name}
            {selectedProduct?.category === 'Cake' ? ` · ${shape.split(' ')[0]}` : ''}
          </span>
          <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(totalPrice)}</strong>
        </div>
      </div>

      {formError && (
        <div className="alert alert-danger" role="alert" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 18 }}>⚠️</span>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{formError}</div>
        </div>
      )}

      <div key={currentStep} className="storefront-step-stage">
        {currentStep === 1 && (
          <Card title="Pilih menu favoritmu" subtitle="Harga dasar belum termasuk design fee. Setiap pembelian gratis pisau kue & greeting card.">
            <div className="free-inclusion-banner" style={{ marginBottom: 16 }}>
              <span className="free-inclusion-icon" aria-hidden="true"><Gift size={17} /></span>
              <div>
                <strong>Gratis Pisau Kue &amp; Greeting Card</strong>
                <div>Sudah termasuk di setiap pembelian Custom Cake, Custom Cookie, dan Custom Mentai Cake.</div>
              </div>
            </div>

            <div className="catalog-product-strip">
              {currentTenant.catalog.map((item) => {
                const isSelected = selectedProduct?.id === item.id;
                const media = getProductMedia(item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`catalog-product-card ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => handleSelectProduct(item)}
                    aria-pressed={isSelected}
                  >
                    <div className="catalog-product-media">
                      <img
                        src={media.url}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        style={{ objectPosition: media.pos }}
                      />
                      <span className="catalog-product-badge">{media.badge}</span>
                      {isSelected && <span className="catalog-check-badge" aria-hidden="true">✓</span>}
                    </div>
                    <div className="catalog-product-body">
                      <strong className="catalog-product-title">{item.name}</strong>
                      <span className="catalog-product-desc">
                        {item.description || (item.category === 'Cookies' ? 'Cookies pilihan untuk menemani momen spesial.' : 'Kue homemade yang dapat disesuaikan dengan momen spesialmu.')}
                      </span>
                      <div className="catalog-product-footer">
                        <span className="catalog-product-price">Start {formatRupiah(item.basePrice)}</span>
                        {item.timeNote && <span className="catalog-product-time">{item.timeNote}</span>}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <details open style={{ marginTop: 20, borderTop: '1px solid var(--border-soft)', paddingTop: 16 }} className="order-customize-panel">
              <summary style={{ cursor: 'pointer', color: 'var(--cocoa)', fontSize: 14, fontWeight: 800, listStylePosition: 'inside' }}>
                <span className="customize-summary-title">
                  <span className="inline-icon-chip" aria-hidden="true"><Sparkles size={14} /></span>
                  Sesuaikan {selectedProduct?.name || 'pesananmu'}
                </span>
                <span className="customize-summary-hint">Atur ukuran resmi, bentuk/rasa, design fee, tulisan, dan inspirasi desain di sini</span>
              </summary>

              <div className={selectedProduct?.category === 'Cake' ? 'grid-3' : 'grid-2'} style={{ marginTop: 16, gap: 14 }}>
                <div className="field">
                  <label className="field-label">Ukuran</label>
                  <select className="select" value={size.id} onChange={(e) => setSizeId(e.target.value)}>
                    {categoryConfig.sizes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({formatRupiah(currentTenant.slug === 'cakevelys' ? item.price : Math.round((Number(selectedProduct?.basePrice) || 0) * (item.multiplier || 1)))})
                      </option>
                    ))}
                  </select>
                  <div className="field-hint">
                    <strong>{formatRupiah(basePriceCalculated)}</strong> · {size.note}
                  </div>
                </div>

                {selectedProduct?.category === 'Cake' && (
                  <div className="field">
                    <label className="field-label">Bentuk Kue (Shape)</label>
                    <select className="select" value={shape} onChange={(e) => setShape(e.target.value)}>
                      {CAKE_SHAPES.map((item) => (
                        <option key={item.id} value={item.name}>{item.name}</option>
                      ))}
                    </select>
                    <div className="field-hint">Pilihan bentuk Circle atau Heart.</div>
                  </div>
                )}

                <div className="field">
                  <label className="field-label">
                    {selectedProduct?.category === 'Mentai Cake' ? 'Topping / Varian' : 'Rasa (Flavour)'}
                  </label>
                  <select className="select" value={flavorObj.id} onChange={(e) => setFlavorId(e.target.value)}>
                    {categoryConfig.flavors.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                  <div className="field-hint">{flavorObj.note}</div>
                </div>
              </div>

              <div className="field" style={{ marginTop: 16 }}>
                <label className="field-label">Tingkat Kerumitan Desain (Design Fee — di luar harga dasar)</label>
                <div className="grid-3" style={{ gap: 10 }}>
                  {COMPLEXITY_OPTIONS.map((item, index) => {
                    const isSelected = complexity.id === item.id;
                    const labels = ['Simple', 'Sedang', 'Khusus / Rumit'];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`storefront-choice-card ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => setComplexity(item)}
                        aria-pressed={isSelected}
                      >
                        <div>
                          <strong style={{ display: 'block', color: 'var(--cocoa)', fontSize: 13 }}>{labels[index]}</strong>
                          <span style={{ display: 'block', marginTop: 3, color: 'var(--text-muted)', fontSize: 11, lineHeight: 1.4 }}>
                            {item.label.match(/\(([^)]+)\)/)?.[1] || item.label}
                          </span>
                        </div>
                        <span style={{ display: 'block', color: 'var(--primary)', fontWeight: 800, fontSize: 12 }}>
                          {item.fee === 0 ? 'Rp0 (Standar)' : '+' + formatRupiah(item.fee)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid-2" style={{ marginTop: 16, gap: 14 }}>
                <div className="field">
                  <label className="field-label">Tulisan di kue / cookie</label>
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
                  <div className="field-hint">Desain handmade tidak bisa 100% identik dengan referensi. Maksimal 8 MB.</div>
                  {referenceImageUrl && (
                    <div className="reference-preview-card">
                      <img src={referenceImageUrl} alt="Preview gambar referensi kue" decoding="async" />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ color: 'var(--cocoa)', fontSize: 12.5, fontWeight: 700 }}>Gambar referensi dipilih</div>
                        <div className="field-hint" style={{ overflowWrap: 'anywhere' }}>{referenceImageName || 'Inspirasi desain pilihan'}</div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => { setReferenceImageUrl(''); setReferenceImageName(''); }}
                          style={{ marginTop: 6 }}
                        >
                          Hapus gambar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="field" style={{ marginTop: 16 }}>
                <label className="field-label">Pilih inspirasi desain (klik untuk pilih/batal)</label>
                <div className="preset-ref-grid">
                  {PRESET_REFERENCES.map((item) => {
                    const isSelected = referenceImageUrl === item.url;
                    return (
                      <button
                        key={item.url}
                        type="button"
                        className={`preset-ref-card ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => {
                          if (isSelected) {
                            setReferenceImageUrl('');
                            setReferenceImageName('');
                          } else {
                            setReferenceImageUrl(item.url);
                            setReferenceImageName(item.label);
                          }
                        }}
                        aria-pressed={isSelected}
                      >
                        <div className="preset-ref-media">
                          <img
                            src={item.url}
                            alt={item.label}
                            loading="lazy"
                            decoding="async"
                            style={{ objectPosition: item.pos }}
                          />
                          {isSelected && <span className="catalog-check-badge" style={{ width: 24, height: 24, top: 8, right: 8, fontSize: 11 }} aria-hidden="true">✓</span>}
                        </div>
                        <span className="preset-ref-label">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </details>
          </Card>
        )}

        {currentStep === 2 && (
          <Card
            title="Jadwal, pengiriman & lokasi ambil"
            subtitle="Pemesanan maksimal H-1 (order di hari sama tergantung stok & slot tersedia)."
          >
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="field">
                <label className="field-label">Tanggal Pengiriman / Pick Up</label>
                <input
                  type="date"
                  className="input"
                  value={deliveryDate}
                  min={today}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
                {isSameDay && (
                  <div style={{ marginTop: 6, padding: '6px 10px', background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', borderRadius: 8, fontSize: 12, color: 'var(--warning-text)', fontWeight: 600 }}>
                    ⚡ <strong>Order Hari Sama (Same-Day):</strong> Bergantung pada stok &amp; slot tersedia. Pilih jam minimal 3 jam dari sekarang.
                  </div>
                )}
              </div>

              <div className="field">
                <label className="field-label">Estimasi Jam Ambil / Kirim</label>
                <select className="select" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)}>
                  <option value="10:00">10:00 WIB (Pagi)</option>
                  <option value="11:30">11:30 WIB (Siang)</option>
                  <option value="13:00">13:00 WIB (Siang)</option>
                  <option value="15:00">15:00 WIB (Sore)</option>
                  <option value="17:00">17:00 WIB (Sore)</option>
                  <option value="19:00">19:00 WIB (Malam)</option>
                </select>
                <div className="field-hint">Tersedia Self Pick Up atau Ojol (Shopee Express, Gosend, Grab, dll).</div>
              </div>
            </div>

            <div
              className="daily-quota-banner"
              style={{
                marginTop: 14,
                padding: 14,
                borderRadius: 12,
                border: dailyLoad.isFull ? '1px solid var(--danger-border)' : dailyLoad.isWarning ? '1px solid var(--warning-border)' : '1px solid var(--success-border)',
                background: dailyLoad.isFull ? 'var(--danger-bg)' : dailyLoad.isWarning ? 'var(--warning-bg)' : 'var(--success-bg)',
              }}
            >
              <div className="row-between daily-quota-row">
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

            <div className="field" style={{ marginTop: 14 }}>
              <label className="field-label">Metode Pengiriman (Delivery / Self Pick Up)</label>
              <div className="grid-3" style={{ gap: 10 }}>
                <button
                  type="button"
                  className={`storefront-choice-card ${deliveryMethod === 'pickup' ? 'is-selected' : ''}`}
                  onClick={() => setDeliveryMethod('pickup')}
                  aria-pressed={deliveryMethod === 'pickup'}
                >
                  <div className="choice-card-head">
                    <span className="choice-icon-badge" aria-hidden="true"><Store size={16} /></span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--cocoa)' }}>Self Pick Up (Rp0)</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>Ambil di {pickupCity}</div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  className={`storefront-choice-card ${deliveryMethod === 'ojol_car' ? 'is-selected' : ''}`}
                  onClick={() => setDeliveryMethod('ojol_car')}
                  aria-pressed={deliveryMethod === 'ojol_car'}
                >
                  <div className="choice-card-head">
                    <span className="choice-icon-badge" aria-hidden="true"><Truck size={16} /></span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--cocoa)' }}>Ojol Mobil (+Rp25.000)</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>Aman untuk Cake ≥16 cm &amp; Mentai 14 cm</div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  className={`storefront-choice-card ${deliveryMethod === 'ojol_motor' ? 'is-selected' : ''}`}
                  onClick={() => setDeliveryMethod('ojol_motor')}
                  aria-pressed={deliveryMethod === 'ojol_motor'}
                >
                  <div className="choice-card-head">
                    <span className="choice-icon-badge" aria-hidden="true"><Bike size={16} /></span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--cocoa)' }}>Ojol Motor (+Rp15.000)</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>Shopee Express / Gosend / Grab</div>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {isLargeSizeWarning && (
              <div className="alert alert-warning" style={{ marginTop: 12 }} role="status">
                <div>
                  <div className="alert-title">⚠️ Saran Pengiriman Ukuran Besar</div>
                  <div>
                    Cake ukuran besar (<strong>16 cm ke atas</strong>) dan Mentai Cake ukuran <strong>14 cm</strong> disarankan dikirim menggunakan <strong>Mobil atau Self Pick Up</strong>. Apabila tetap memilih pengiriman motor, segala kerusakan selama perjalanan berada di luar tanggung jawab kami.
                  </div>
                </div>
              </div>
            )}

            {deliveryMethod === 'pickup' ? (
              <div className="location-pickup-box" style={{ marginTop: 16 }}>
                <div className="location-pickup-title">
                  <MapPin size={16} color="var(--primary)" /> Lokasi Pengambilan (Self Pick Up)
                </div>
                <p>
                  <strong>{pickupCity}</strong> — Cek <strong>&ldquo;Cakevelys&rdquo;</strong> di Google Maps sebelum menuju titik ambil.
                </p>
                <a
                  href={pickupMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ width: 'fit-content', textDecoration: 'none' }}
                >
                  Buka Cakevelys di Google Maps <ExternalLink size={13} />
                </a>
              </div>
            ) : (
              <div className="field" style={{ marginTop: 16 }}>
                <label className="field-label">Alamat lengkap pengiriman Ojol *</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Nama jalan, nomor rumah/kos, RT/RW, kelurahan, kecamatan (misal: Banyumanik, Semarang), dan patokan titik Ojol"
                />
                <div className="field-hint">Pastikan pin alamat akurat agar driver Shopee Express / Gosend / Grab mudah menemukan tujuan.</div>
              </div>
            )}
          </Card>
        )}

        {currentStep === 3 && (
          <Card title="Add-ons & data pemesan" subtitle="Setiap pembelian sudah termasuk gratis pisau kue & greeting card. Tidak menerima perubahan desain saat Hari-H.">
            <div className="field">
              <label className="field-label">Pilih Add-ons Tambahan (Opsional)</label>
              <div className="grid-2" style={{ gap: 10, marginTop: 4 }}>
                {ADDON_OPTIONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  const totalItemCost = addon.perPcs ? addon.price * Math.max(1, candleQty) : addon.price;
                  return (
                    <div
                      key={addon.id}
                      className={`storefront-addon-item ${checked ? 'is-selected' : ''}`}
                      style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}
                    >
                      <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleAddon(addon.id)}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600 }}>{addon.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{addon.note}</div>
                        </div>
                        <strong style={{ color: 'var(--primary)', fontSize: 12 }}>+{formatRupiah(totalItemCost)}</strong>
                      </label>

                      {addon.perPcs && checked && (
                        <div className="candle-qty-stepper">
                          <span style={{ fontSize: 11.5, color: 'var(--cocoa-soft)' }}>Jumlah lilin:</span>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <button
                              type="button"
                              className="candle-qty-btn"
                              onClick={() => setCandleQty((q) => Math.max(1, q - 1))}
                              aria-label="Kurangi jumlah lilin"
                            >
                              −
                            </button>
                            <strong style={{ minWidth: 24, textAlign: 'center', fontSize: 13 }}>{candleQty}</strong>
                            <button
                              type="button"
                              className="candle-qty-btn"
                              onClick={() => setCandleQty((q) => Math.min(20, q + 1))}
                              aria-label="Tambah jumlah lilin"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="field" style={{ marginTop: 14 }}>
              <label className="field-label">Pesan Kartu Ucapan / Greeting Card (Gratis — Opsional)</label>
              <input
                type="text"
                className="input"
                placeholder="Sudah termasuk greeting card gratis! Tulis ucapan singkat di sini..."
                value={customAddonText}
                onChange={(e) => setCustomAddonText(e.target.value)}
              />
            </div>

            <div className="grid-3" style={{ marginTop: 16, gap: 14 }}>
              <div className="field">
                <label className="field-label">Nama Lengkap Pemesan *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Contoh: Ananda Putri"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  required
                />
              </div>

              <div className="field">
                <label className="field-label">Username Instagram *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="@cakevelys"
                  value={customerInstagram}
                  onChange={(e) => setCustomerInstagram(e.target.value)}
                />
                <div className="field-hint">Sesuai ketentuan toko, pemesanan terhubung dengan DM Instagram &amp; WhatsApp.</div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="storefront-wa-input">Nomor WhatsApp / HP Aktif *</label>
                <input
                  id="storefront-wa-input"
                  ref={phoneInputRef}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  className={`input ${phoneError ? 'input-error' : ''}`.trim()}
                  placeholder="081234567890"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    if (formError) setFormError('');
                  }}
                  onBlur={() => setPhoneTouched(true)}
                  aria-invalid={Boolean(phoneError)}
                  aria-describedby="storefront-wa-help"
                  required
                />
                {phoneError ? (
                  <div id="storefront-wa-help" className="field-error-msg" role="alert">
                    <span aria-hidden="true">⚠️</span>
                    <span>{phoneError}</span>
                  </div>
                ) : isPhoneValid ? (
                  <div id="storefront-wa-help" className="field-valid-msg">
                    ✓ Nomor WhatsApp valid ({customerPhone.length} digit angka)
                  </div>
                ) : (
                  <div id="storefront-wa-help" className="field-hint">
                    Wajib angka saja (0–9) tanpa huruf, spasi, atau tanda hubung (contoh: 081234567890).
                  </div>
                )}
              </div>
            </div>

            <div className="field" style={{ marginTop: 12 }}>
              <label className="field-label">Catatan Tambahan untuk Baker / Kurir</label>
              <textarea
                className="textarea"
                rows={2}
                placeholder="Contoh: Warna dasar pastel cream, mohon disiapkan sebelum jam pickup..."
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
              />
            </div>
          </Card>
        )}

        {currentStep === 4 && (
          <Card
            title="Periksa pesanan & konfirmasi"
            subtitle="Transparansi rincian harga beserta ketentuan resmi Cakevelys 2026"
          >
            <div className="order-review-summary">
              <img
                className="order-review-thumb"
                src={referenceImageUrl || selectedMedia.url}
                alt={selectedProduct?.name || 'Custom Cake'}
                decoding="async"
                style={!referenceImageUrl ? { objectPosition: selectedMedia.pos } : undefined}
              />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--cocoa)' }}>
                  {selectedProduct?.name} · {size.name}
                  {selectedProduct?.category === 'Cake' ? ` · ${shape}` : ''}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Varian: {flavorObj.name} · Tulisan: &ldquo;{cakeText.trim() || 'Tanpa tulisan'}&rdquo; · Free Pisau &amp; Greeting Card
                </div>
                <div style={{ fontSize: 12, color: 'var(--cocoa-soft)', marginTop: 3 }}>
                  Pemesan: <strong>{customerName.trim()}</strong> ({customerPhone.trim()}) · {formatDateId(deliveryDate)} {deliveryTime} WIB
                </div>
              </div>
            </div>

            <div style={{ background: 'var(--bg-canvas)', borderRadius: 12, padding: 16, border: '1px solid var(--border-soft)' }}>
              <h4 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5, color: 'var(--cocoa-soft)', marginBottom: 12 }}>
                Ringkasan pembayaran
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
                <div className="row-between">
                  <span>1. Harga Dasar ({selectedProduct?.name} - {size.name} / {flavorObj.name})</span>
                  <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(basePriceCalculated)}</strong>
                </div>
                <div className="row-between">
                  <span>2. Design Fee ({complexity.label.split('(')[0].trim()})</span>
                  <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(designFee)}</strong>
                </div>
                <div className="row-between">
                  <span>3. Delivery Fee ({deliveryMethod === 'pickup' ? `Self Pick Up (${pickupCity})` : deliveryMethod === 'ojol_motor' ? 'Ojol Motor' : 'Ojol Mobil'})</span>
                  <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(deliveryFee)}</strong>
                </div>
                <div className="row-between">
                  <span>4. Add-ons Opsional ({selectedAddons.length} item) + Free Pisau &amp; Greeting Card</span>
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

            <div className="storage-life-strip">
              <strong>Ketahanan Penyimpanan:</strong> Cake ±5 hari di kulkas · Cookies 2 minggu di kulkas · Mentai 1 hari suhu ruang &amp; 2 hari di kulkas.
            </div>

            <div style={{ marginTop: 14, padding: 14, background: 'var(--bg-blush)', borderRadius: 10, border: '1px solid var(--primary-soft)' }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--primary)', marginBottom: 6 }}>
                Must Read! Ketentuan Pemesanan Cakevelys:
              </div>
              <div className="terms-compact-list">
                {termsLines.map((line) => (
                  <div key={line}>{line}</div>
                ))}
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
                  Saya telah membaca, memahami, dan menyetujui seluruh ketentuan pemesanan Cakevelys di atas (<em>No Hit &amp; Run</em>, <em>Full Payment / No-Refund</em>, tidak ada perubahan desain saat Hari-H, dan ketentuan pengiriman).
                </span>
              </label>
            </div>

            <div className="wizard-submit-wrap">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="wizard-submit-btn"
                disabled={dailyLoad.isFull || !agreedToTerms}
              >
                Lanjut ke Pembayaran QRIS ({formatRupiah(totalPrice)}) →
              </Button>
            </div>
          </Card>
        )}
      </div>

      <div className="row-between wizard-nav-bar" style={{ paddingTop: 8 }}>
        <Button type="button" variant="secondary" onClick={handlePreviousStep} disabled={currentStep === 1}>
          Kembali
        </Button>
        {currentStep < 4 && (
          <Button type="button" variant="primary" onClick={handleNextStep}>
            {currentStep === 1 ? 'Lanjut ke jadwal & lokasi' : currentStep === 2 ? 'Lanjut ke data pemesan' : 'Periksa pesanan'} <span aria-hidden="true">→</span>
          </Button>
        )}
      </div>
    </form>
  );
}
