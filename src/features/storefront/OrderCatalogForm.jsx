import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Bike,
  Check,
  ExternalLink,
  GalleryHorizontalEnd,
  Gift,
  Grid2X2,
  MapPin,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Badge, Button, Card, formatDateId, formatRupiah } from '../../components/ui';
import HorizontalScrollRail from './HorizontalScrollRail';

const CAKE_SHAPES = [
  { id: 'circle', name: 'Circle (Bulat)' },
  { id: 'heart', name: 'Heart (Hati)' },
];

const CAKE_FLAVORS = [
  { id: 'f-vanilla', name: 'Vanilla Sponge Cake', extraFee: 0, note: 'Sponge cake vanilla lembut.' },
  { id: 'f-redvelvet', name: 'Redvelvet Sponge Cake', extraFee: 0, note: 'Sponge cake redvelvet klasik.' },
  { id: 'f-choco', name: 'Chocolate Sponge Cake', extraFee: 0, note: 'Sponge cake cokelat moist.' },
];

const COOKIE_FLAVORS = [
  { id: 'cf-classic', name: 'Signature Classic', extraFee: 0, note: 'OG Brown Sugar Cookie (termasuk harga dasar).' },
  { id: 'cf-seasalt', name: 'Sea Salt Monster', extraFee: 0, note: 'Blue Cookie Dough with sea salt (termasuk harga dasar).' },
  { id: 'cf-smores', name: 'Smores (+Rp5.000)', extraFee: 5000, note: 'OG Brown Sugar Cookie with marshmallows.' },
  { id: 'cf-cnc', name: 'Cookies and Cream (+Rp5.000)', extraFee: 5000, note: 'OG Brown Sugar Cookie with cookies and cream.' },
  { id: 'cf-redvelvet', name: 'Redvelvet (+Rp10.000)', extraFee: 10000, note: 'Redvelvet cookie with cheese filling.' },
  { id: 'cf-choco', name: 'Choco Paradise (+Rp10.000)', extraFee: 10000, note: 'Chocolate cookie with chocolate filling.' },
];

const MENTAI_FLAVORS = [
  { id: 'mf-crab', name: 'Crabstick', isChicken: false, extraFee: 0, note: 'Mentai gurih pilihan topping Crabstick.' },
  { id: 'mf-chicken', name: 'Chicken', isChicken: true, extraFee: 0, note: 'Mentai gurih pilihan topping Chicken (+Rp5.000 di 10 cm atau +Rp10.000 di 14 cm).' },
];

const COMPLEXITY_OPTIONS = [
  {
    id: 'simple',
    title: 'Simple Minimalist',
    desc: 'Tulisan rapi dan piping standar.',
    fee: 0,
    complexity: 'simple',
    hours: 2.0,
  },
  {
    id: 'sedang',
    title: 'Design Sedang',
    desc: 'Piping vintage atau gambar dua dimensi.',
    fee: 15000,
    complexity: 'sedang',
    hours: 3.5,
  },
  {
    id: 'rumit',
    title: 'Design Khusus',
    desc: 'Gambar karakter, potret wajah, atau detail rumit.',
    fee: 35000,
    complexity: 'rumit',
    hours: 5.0,
  },
];

const ADDON_OPTIONS = [
  {
    id: 'add-candle',
    name: 'Candle (Lilin Kue)',
    price: 2000,
    perPcs: true,
    note: 'Rp2.000 per pcs',
    imageUrl: '/images/pricelist/addon-candle.jpg',
    pos: 'center 50%',
  },
  {
    id: 'add-topper',
    name: 'Topper Custom',
    price: 10000,
    note: 'Mulai dari Rp10.000',
    imageUrl: '/images/pricelist/addon-topper.jpg',
    pos: 'center 45%',
  },
  {
    id: 'add-fruit',
    name: 'Fresh Fruit',
    price: 10000,
    note: 'Mulai dari Rp10.000',
    imageUrl: '/images/pricelist/addon-fruit.jpg',
    pos: 'center 50%',
  },
  {
    id: 'add-crown',
    name: 'Crown (Mahkota Kue)',
    price: 50000,
    note: 'Mulai dari Rp50.000',
    imageUrl: '/images/pricelist/addon-crown.jpg',
    pos: 'center 45%',
  },
];

const PRESET_REFERENCES = [
  { label: 'Bento Cake 10 cm', url: '/images/pricelist/cake-10cm.jpg', pos: 'center 55%' },
  { label: 'Custom Cake 12 cm', url: '/images/pricelist/cake-12cm.jpg', pos: 'center 50%' },
  { label: 'Custom Cake 14 cm', url: '/images/pricelist/cake-14cm.jpg', pos: 'center 50%' },
  { label: 'Butterfly Cake 16 cm', url: '/images/pricelist/cake-16cm.jpg', pos: 'center 52%' },
  { label: 'Character Cake 18 cm', url: '/images/pricelist/cake-18cm.jpg', pos: 'center 50%' },
  { label: 'Two Tier Floral Cake', url: '/images/pricelist/cake-custom.jpg', pos: 'center 55%' },
  { label: 'Bento Cookie 12 cm', url: '/images/pricelist/cookie-12cm.jpg', pos: 'center 50%' },
  { label: 'Giant Cookie 18 cm', url: '/images/pricelist/cookie-18cm.jpg', pos: 'center 50%' },
  { label: 'Cookie Stack Custom', url: '/images/pricelist/cookie-custom.jpg', pos: 'center 55%' },
  { label: 'Mentai Cake 10 cm', url: '/images/pricelist/mentai-10cm.jpg', pos: 'center 52%' },
  { label: 'Mentai Cake 14 cm', url: '/images/pricelist/mentai-14cm.jpg', pos: 'center 50%' },
  { label: 'Mentai Portrait Box', url: '/images/pricelist/mentai-showcase.jpg', pos: 'center 55%' },
];

const CATEGORY_TABS = [
  { id: 'all', label: 'Semua Menu' },
  { id: 'Cake', label: 'Custom Cake' },
  { id: 'Cookies', label: 'Custom Cookie' },
  { id: 'Mentai Cake', label: 'Custom Mentai Cake' },
];

const WIZARD_STEPS = [
  { step: 1, label: 'Pilih menu' },
  { step: 2, label: 'Jadwal dan lokasi' },
  { step: 3, label: 'Tambahan dan data' },
  { step: 4, label: 'Konfirmasi' },
];

function getProductMedia(item) {
  if (item?.imageUrl) {
    return {
      url: item.imageUrl,
      pos: 'center 50%',
      badge: item.category === 'Cookies' ? 'Custom Cookie' : item.category === 'Mentai Cake' ? 'Mentai Cake' : 'Custom Cake',
    };
  }
  if (item?.category === 'Cookies') {
    return { url: '/images/pricelist/cookie-18cm.jpg', pos: 'center 50%', badge: 'Custom Cookie' };
  }
  if (item?.category === 'Mentai Cake') {
    return { url: '/images/pricelist/mentai-14cm.jpg', pos: 'center 50%', badge: 'Mentai Cake' };
  }
  return { url: '/images/pricelist/cake-16cm.jpg', pos: 'center 50%', badge: 'Custom Cake' };
}

function getFlavorsForCategory(category) {
  if (category === 'Cookies') return COOKIE_FLAVORS;
  if (category === 'Mentai Cake') return MENTAI_FLAVORS;
  return CAKE_FLAVORS;
}

function validateWhatsAppPhone(rawValue, { requireFilled = false } = {}) {
  if (rawValue.length > 0 && !/^\d+$/.test(rawValue)) {
    return 'Tolong isi nomor WhatsApp menggunakan angka 0 sampai 9 saja, tanpa huruf, spasi, atau tanda baca.';
  }
  if (requireFilled && !rawValue.trim()) {
    return 'Tolong isi nomor WhatsApp aktif untuk koordinasi pengiriman atau pengambilan pesanan.';
  }
  if ((requireFilled || rawValue.length > 0) && rawValue.length > 0 && (rawValue.length < 9 || rawValue.length > 15)) {
    return 'Tolong pastikan nomor WhatsApp terdiri dari 9 sampai 15 digit angka, misalnya 081234567890.';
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
  const catalogAnchorRef = useRef(null);
  const mobileStickySentinelRef = useRef(null);

  const initialProduct = currentTenant.catalog[0] || null;
  const initialFlavors = getFlavorsForCategory(initialProduct?.category);

  // Form State
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isCatalogGrid, setIsCatalogGrid] = useState(false);
  const [isMobileBarStuck, setIsMobileBarStuck] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(initialProduct);
  const [flavorId, setFlavorId] = useState(initialFlavors[0].id);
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
  const [errorShakeKey, setErrorShakeKey] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);
  const [stepDirection, setStepDirection] = useState('forward');

  const triggerFormError = (msg) => {
    setFormError(msg);
    setErrorShakeKey((k) => k + 1);
  };

  useEffect(() => {
    const first = currentTenant.catalog[0] || null;
    setCategoryFilter('all');
    setIsCatalogGrid(false);
    setSelectedProduct(first);
    setFlavorId(getFlavorsForCategory(first?.category)[0].id);
    setShape(CAKE_SHAPES[0].name);
  }, [currentTenant.id]);

  useEffect(() => {
    if (
      currentStep >= 4 ||
      typeof window === 'undefined' ||
      typeof window.IntersectionObserver !== 'function'
    ) {
      setIsMobileBarStuck(false);
      return undefined;
    }
    const sentinelEl = mobileStickySentinelRef.current;
    if (!sentinelEl) return undefined;

    const observer = new window.IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsMobileBarStuck(!entry.isIntersecting);
      },
      { rootMargin: '-72px 0px 0px 0px', threshold: 0 }
    );

    observer.observe(sentinelEl);
    return () => observer.disconnect();
  }, [currentStep, isCatalogGrid]);

  const filteredCatalog = useMemo(() => {
    if (categoryFilter === 'all') return currentTenant.catalog;
    return currentTenant.catalog.filter((item) => item.category === categoryFilter);
  }, [currentTenant.catalog, categoryFilter]);

  const flavorOptions = useMemo(
    () => getFlavorsForCategory(selectedProduct?.category),
    [selectedProduct?.category]
  );

  const flavorObj = useMemo(
    () => flavorOptions.find((f) => f.id === flavorId) || flavorOptions[0],
    [flavorOptions, flavorId]
  );

  const handleSelectProduct = (item) => {
    setSelectedProduct(item);
    const nextFlavors = getFlavorsForCategory(item?.category);
    if (!nextFlavors.some((f) => f.id === flavorId)) {
      setFlavorId(nextFlavors[0].id);
    }
    if (item?.category === 'Cake' && !shape) {
      setShape(CAKE_SHAPES[0].name);
    }
  };

  const hasNonDigitPhone = customerPhone.length > 0 && !/^\d+$/.test(customerPhone);
  const phoneError =
    hasNonDigitPhone || phoneTouched
      ? validateWhatsAppPhone(customerPhone, { requireFilled: phoneTouched })
      : '';
  const isPhoneValid = /^\d{9,15}$/.test(customerPhone);

  const dailyLoad = useMemo(() => {
    return getDailyLoad(deliveryDate);
  }, [deliveryDate, getDailyLoad]);

  const isSameDay = deliveryDate === today;

  // Harga Dasar Menu + Tambahan Varian Rasa / Topping
  const basePriceCalculated = useMemo(() => {
    if (!selectedProduct) return 0;
    const base = Number(selectedProduct.basePrice) || 0;
    const flavorExtra =
      selectedProduct.category === 'Mentai Cake'
        ? flavorObj?.isChicken
          ? Number(selectedProduct.chickenExtra || 0)
          : 0
        : Number(flavorObj?.extraFee || 0);
    return base + flavorExtra;
  }, [selectedProduct, flavorObj]);

  const designFee = complexity.fee;

  const deliveryFee = useMemo(() => {
    if (deliveryMethod === 'pickup') return 0;
    if (deliveryMethod === 'ojol_motor') return 15000;
    return 25000;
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

  const sizeLabelDisplay = selectedProduct?.sizeLabel || selectedProduct?.name || 'Ukuran standar';
  const isLargeSizeWarning = deliveryMethod === 'ojol_motor' && Boolean(selectedProduct?.needsCar);
  const pickupMapsUrl = currentTenant.mapsUrl || 'https://share.google/IE0uQyELsgOeJ95qe';
  const pickupCity = currentTenant.city || 'Banyumanik, Semarang';

  const scrollToFormTop = () => {
    window.requestAnimationFrame(() => {
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleJumpToVariants = () => {
    if (currentStep !== 1) {
      setFormError('');
      setStepDirection('backward');
      setCurrentStep(1);
      scrollToFormTop();
      return;
    }
    window.requestAnimationFrame(() => {
      catalogAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      setDeliveryAddress('Jalan Setiabudi Nomor 45, Banyumanik, Semarang (dekat gerbang perumahan)');
    }
    setCustomerNotes('Tolong krim dekorasi warna pastel lilac, tidak terlalu manis.');
    setCakeText('HBD Putri ke 22');
    setCustomAddonText('Selamat ulang tahun ke 22! Sehat dan bahagia selalu.');
    setAgreedToTerms(true);
    setFormError('');
  };

  const handleStepPillClick = (targetStep) => {
    if (targetStep >= currentStep) return;
    setFormError('');
    setStepDirection('backward');
    setCurrentStep(targetStep);
    scrollToFormTop();
  };

  const handleNextStep = () => {
    setFormError('');
    if (currentStep === 1 && !selectedProduct) {
      triggerFormError('Tolong pilih salah satu menu produk terlebih dahulu.');
      return;
    }
    if (currentStep === 2) {
      if (!deliveryDate) {
        triggerFormError('Tolong tentukan tanggal pengambilan atau pengiriman pesanan.');
        return;
      }
      if (dailyLoad.isFull) {
        triggerFormError(`Slot produksi pada tanggal ${formatDateId(deliveryDate)} sudah penuh. Tolong pilih tanggal lain.`);
        return;
      }
      if (deliveryMethod !== 'pickup' && !deliveryAddress.trim()) {
        triggerFormError('Tolong masukkan alamat lengkap untuk pengiriman Ojol.');
        return;
      }
    }
    if (currentStep === 3) {
      if (!customerName.trim()) {
        triggerFormError('Tolong isi nama lengkap pemesan terlebih dahulu.');
        return;
      }
      const waErr = validateWhatsAppPhone(customerPhone, { requireFilled: true });
      if (waErr) {
        setPhoneTouched(true);
        triggerFormError(waErr);
        window.requestAnimationFrame(() => phoneInputRef.current?.focus());
        return;
      }
    }
    setStepDirection('forward');
    setCurrentStep((step) => Math.min(4, step + 1));
    scrollToFormTop();
  };

  const handleReferenceImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      triggerFormError('Tolong pilih file gambar dengan format JPG, PNG, atau WEBP.');
      event.target.value = '';
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      triggerFormError('Ukuran gambar maksimal 8 MB. Tolong pilih gambar dengan ukuran lebih kecil.');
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
          triggerFormError('Gambar tidak dapat diproses. Tolong coba gambar lain.');
          return;
        }
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        setReferenceImageUrl(canvas.toDataURL('image/jpeg', 0.78));
        setReferenceImageName(file.name);
      };
      image.onerror = () => triggerFormError('Gambar tidak dapat dibaca. Tolong pilih file lain.');
      image.src = String(reader.result);
    };
    reader.onerror = () => triggerFormError('Gagal membaca gambar. Tolong coba lagi.');
    reader.readAsDataURL(file);
  };

  const handlePreviousStep = () => {
    setFormError('');
    setStepDirection('backward');
    setCurrentStep((step) => Math.max(1, step - 1));
    scrollToFormTop();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!selectedProduct) {
      triggerFormError('Tolong pilih salah satu menu produk terlebih dahulu.');
      setStepDirection('backward');
      setCurrentStep(1);
      return;
    }
    if (!customerName.trim()) {
      triggerFormError('Tolong isi nama lengkap pemesan terlebih dahulu.');
      setStepDirection('backward');
      setCurrentStep(3);
      return;
    }
    const waErr = validateWhatsAppPhone(customerPhone, { requireFilled: true });
    if (waErr) {
      setPhoneTouched(true);
      triggerFormError(waErr);
      setStepDirection('backward');
      setCurrentStep(3);
      window.requestAnimationFrame(() => phoneInputRef.current?.focus());
      return;
    }
    if (!deliveryDate) {
      triggerFormError('Tolong tentukan tanggal pengambilan atau pengiriman.');
      setStepDirection('backward');
      setCurrentStep(2);
      return;
    }
    if (deliveryMethod !== 'pickup' && !deliveryAddress.trim()) {
      triggerFormError('Tolong masukkan alamat lengkap untuk pengiriman Ojol.');
      setStepDirection('backward');
      setCurrentStep(2);
      return;
    }
    if (dailyLoad.isFull) {
      triggerFormError(`Slot produksi pada tanggal ${formatDateId(deliveryDate)} sudah penuh (${dailyLoad.orderCount} dari ${dailyLoad.maxOrders} pesanan). Tolong pilih tanggal lain.`);
      setStepDirection('backward');
      setCurrentStep(2);
      return;
    }
    if (!agreedToTerms) {
      triggerFormError('Tolong centang persetujuan ketentuan pemesanan Cakevelys terlebih dahulu.');
      return;
    }

    const deliveryMethodLabel =
      deliveryMethod === 'pickup'
        ? `Self Pick Up (${pickupCity})`
        : deliveryMethod === 'ojol_motor'
        ? 'Pengiriman Ojol Motor (Shopee Express, Gosend, atau Grab)'
        : 'Pengiriman Ojol Mobil (Shopee Express, GrabCar, atau GoCar)';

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
        : '',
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
          name: selectedProduct.name,
          category: selectedProduct.category,
          flavor: flavorObj.name,
          shape: selectedProduct.category === 'Cake' ? shape : '',
          size: sizeLabelDisplay,
          complexity: complexity.complexity,
          cakeText: cakeText.trim() || 'Tanpa tulisan',
          estimatedHours: complexity.hours,
          addons: ['Gratis Pisau Kue dan Kartu Ucapan', ...addonNames],
          notes: customAddonText ? `Pesan Kartu Ucapan: "${customAddonText}"` : '',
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

  const deliveryMethodShort =
    deliveryMethod === 'pickup'
      ? `Self Pick Up (${pickupCity})`
      : deliveryMethod === 'ojol_motor'
      ? 'Ojol Motor'
      : 'Ojol Mobil';

  const addonsSummaryLabel =
    selectedAddons.length > 0
      ? `${selectedAddons.length} pilihan (${formatRupiah(addonsFee)})`
      : 'Belum dipilih';

  const nextStepCtaLabel =
    currentStep === 1
      ? 'Lanjut ke jadwal dan lokasi'
      : currentStep === 2
      ? 'Lanjut ke tambahan dan data'
      : 'Periksa pesanan';

  const renderProductCard = (item) => {
    const isSelected = selectedProduct?.id === item.id;
    const media = getProductMedia(item);
    const priceDisplay = item.priceLabel || `Mulai ${formatRupiah(item.basePrice)}`;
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
            draggable={false}
            style={{ objectPosition: media.pos }}
          />
          <span className="catalog-product-badge">{media.badge}</span>
          {isSelected && (
            <span className="catalog-check-badge" aria-hidden="true">
              <Check size={14} strokeWidth={3} />
            </span>
          )}
        </div>
        <div className="catalog-product-body">
          <strong className="catalog-product-title">{item.name}</strong>
          <span className="catalog-product-desc">{item.description}</span>
          <div className="catalog-product-footer">
            <span className="catalog-product-price">{priceDisplay}</span>
            {item.timeNote && <span className="catalog-product-time">{item.timeNote}</span>}
          </div>
        </div>
      </button>
    );
  };

  const pinnedAsideNode = (
    <aside className="variant-pinned-aside" aria-label="Ringkasan varian produk aktif">
      <div className="variant-pinned-card">
        <div className="variant-pinned-top">
          <span className="variant-pinned-eyebrow">PRATINJAU VARIAN AKTIF</span>
          <span className="variant-pinned-category">{selectedMedia.badge}</span>
        </div>

        <div className="variant-pinned-stage-media" key={selectedProduct?.id || 'default'}>
          <img
            src={selectedMedia.url}
            alt={selectedProduct?.name || 'Custom Cake Cakevelys'}
            decoding="async"
            draggable={false}
            style={{ objectPosition: selectedMedia.pos }}
          />
          <span className="variant-pinned-size-pill">Ukuran {sizeLabelDisplay}</span>
          {referenceImageUrl && (
            <div className="variant-pinned-pip" title={referenceImageName || 'Referensi desain pilihan'}>
              <img src={referenceImageUrl} alt="Inspirasi desain pilihan" decoding="async" draggable={false} />
              <span>Referensi</span>
            </div>
          )}
        </div>

        <div className="variant-pinned-info">
          <h3 className="variant-pinned-title">{selectedProduct?.name || 'Pilih varian produk'}</h3>
          <p className="variant-pinned-sub">
            {selectedProduct?.timeNote || 'Tersedia gratis pisau kue dan kartu ucapan.'}
          </p>

          <div className="variant-pinned-specs">
            <div className="variant-pinned-spec-row">
              <span>{selectedProduct?.category === 'Mentai Cake' ? 'Topping Mentai' : 'Varian Rasa'}</span>
              <strong>{flavorObj.name}</strong>
            </div>
            {selectedProduct?.category === 'Cake' && (
              <div className="variant-pinned-spec-row">
                <span>Bentuk Kue</span>
                <strong>{shape}</strong>
              </div>
            )}
            <div className="variant-pinned-spec-row">
              <span>Tingkat Desain</span>
              <strong>{complexity.title}</strong>
            </div>
            <div className="variant-pinned-spec-row">
              <span>Tulisan</span>
              <strong>{cakeText.trim() || 'Tanpa tulisan'}</strong>
            </div>
            {currentStep >= 2 && (
              <div className="variant-pinned-spec-row">
                <span>Pengiriman</span>
                <strong>{deliveryMethodShort}</strong>
              </div>
            )}
            {selectedAddons.length > 0 && (
              <div className="variant-pinned-spec-row">
                <span>Tambahan</span>
                <strong>{addonsSummaryLabel}</strong>
              </div>
            )}
          </div>

          <div className="variant-pinned-bonus">
            <Gift size={14} aria-hidden="true" />
            <span>Gratis pisau kue dan kartu ucapan resmi.</span>
          </div>

          {selectedProduct?.needsCar && (
            <div className="variant-pinned-car-note">
              Tolong gunakan Ojol Mobil atau Self Pick Up untuk ukuran ini.
            </div>
          )}
        </div>

        <div className="variant-pinned-footer">
          <div className="variant-pinned-total-row">
            <span>Estimasi Total Sementara</span>
            <strong key={totalPrice} className="price-live-bump">{formatRupiah(totalPrice)}</strong>
          </div>
          {currentStep > 1 && (
            <button type="button" className="variant-pinned-back-link" onClick={() => handleJumpToVariants()}>
              Ubah varian produk di langkah 1
            </button>
          )}
          <Button type="button" variant="primary" style={{ width: '100%' }} onClick={handleNextStep}>
            {nextStepCtaLabel} <span aria-hidden="true">→</span>
          </Button>
        </div>
      </div>
    </aside>
  );

  const mobilePinnedBarNode = (
    <div className="variant-mobile-pinned-wrap">
      <div ref={mobileStickySentinelRef} className="variant-mobile-pinned-sentinel" aria-hidden="true" />
      <div
        className={`variant-mobile-pinned-bar ${isMobileBarStuck ? 'is-stuck' : ''}`}
        role="region"
        aria-label="Ringkasan varian produk aktif"
      >
        <img
          src={selectedMedia.url}
          alt={selectedProduct?.name || 'Produk dipilih'}
          className="variant-mobile-thumb"
          decoding="async"
          draggable={false}
          style={{ objectPosition: selectedMedia.pos }}
        />
        <div className="variant-mobile-meta">
          <strong>{selectedProduct?.name || 'Belum pilih produk'}</strong>
          <span>
            {flavorObj.name}
            {selectedProduct?.category === 'Cake' ? ` · ${shape.split(' ')[0]}` : ''} · {formatRupiah(totalPrice)}
          </span>
        </div>
        <button type="button" className="variant-mobile-jump-btn" onClick={handleJumpToVariants}>
          {currentStep === 1 ? (
            <>
              <span>Ubah menu</span>
              <ArrowUp size={13} aria-hidden="true" />
            </>
          ) : (
            <span>Ubah menu</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <form ref={formTopRef} onSubmit={handleSubmit} className="stack-md" noValidate>
      <details style={{ marginBottom: 2, color: 'var(--text-muted)', fontSize: 12 }}>
        <summary style={{ cursor: 'pointer', width: 'fit-content' }}>Mode simulasi demo</summary>
        <div style={{ padding: '10px 0' }}>
          <Button type="button" variant="secondary" size="sm" onClick={handleFillDemo}>
            Isi data contoh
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
              {['Pilih menu dan detail pesanan', 'Jadwal, pengiriman, dan lokasi toko', 'Tambahan dekorasi dan data pemesan', 'Periksa pesanan dan ketentuan'][currentStep - 1]}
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
                <span className="storefront-step-caption">
                  {isDone && (
                    <span className="step-done-check" aria-hidden="true">
                      <Check size={10} strokeWidth={3} />
                    </span>
                  )}
                  {isActive && <span className="step-active-dot" aria-hidden="true" />}
                  <span>{item.step}. {item.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="row-between" style={{ marginTop: 12, fontSize: 12 }}>
          <span style={{ color: 'var(--text-muted)' }}>
            {selectedProduct?.name || 'Belum ada menu dipilih'}
            {selectedProduct?.category === 'Cake' ? ` · ${shape.split(' ')[0]}` : ''}
          </span>
          <strong key={totalPrice} className="price-live-bump" style={{ color: 'var(--cocoa)' }}>
            {formatRupiah(totalPrice)}
          </strong>
        </div>
      </div>

      {formError && (
        <div
          key={errorShakeKey}
          className="alert alert-danger alert-attention"
          role="alert"
          style={{ display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <span style={{ fontSize: 18 }}>⚠️</span>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{formError}</div>
        </div>
      )}

      <div className={currentStep < 4 ? 'variant-pinned-layout' : undefined}>
        {currentStep < 4 && pinnedAsideNode}

        <div className={currentStep < 4 ? 'variant-pinned-main' : undefined}>
          {(currentStep === 2 || currentStep === 3) && mobilePinnedBarNode}

          <div key={currentStep} className="wizard-step-card-stage" data-motion-dir={stepDirection}>
          {currentStep === 1 && (
            <Card
              title="Pilih menu sesuai pricelist resmi"
              subtitle="Tolong pilih produk serta ukuran di bawah ini. Harga dasar belum termasuk biaya desain."
            >
              <div className="free-inclusion-banner" style={{ marginBottom: 16 }}>
                <span className="free-inclusion-icon" aria-hidden="true"><Gift size={17} /></span>
                <div>
                  <strong>Gratis Pisau Kue dan Kartu Ucapan</strong>
                  <div>Setiap pembelian Custom Cake, Custom Cookie, maupun Custom Mentai Cake sudah termasuk pisau kue dan kartu ucapan gratis.</div>
                </div>
              </div>

              <div ref={catalogAnchorRef} className="catalog-filter-toolbar">
                <div className="catalog-filter-row" role="tablist" aria-label="Kategori menu">
                  {CATEGORY_TABS.map((tab) => {
                    const count =
                      tab.id === 'all'
                        ? currentTenant.catalog.length
                        : currentTenant.catalog.filter((i) => i.category === tab.id).length;
                    if (tab.id !== 'all' && count === 0) return null;
                    const active = categoryFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`catalog-filter-pill ${active ? 'is-active' : ''}`}
                        onClick={() => setCategoryFilter(tab.id)}
                      >
                        {tab.label} ({count})
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="catalog-view-toggle"
                  onClick={() => setIsCatalogGrid((prev) => !prev)}
                  aria-pressed={isCatalogGrid}
                >
                  {isCatalogGrid ? (
                    <>
                      <GalleryHorizontalEnd size={14} aria-hidden="true" />
                      <span>Mode geser</span>
                    </>
                  ) : (
                    <>
                      <Grid2X2 size={14} aria-hidden="true" />
                      <span>Lihat semua</span>
                    </>
                  )}
                </button>
              </div>

              {isCatalogGrid ? (
                <div className="catalog-product-grid-all">
                  {filteredCatalog.map((item) => renderProductCard(item))}
                </div>
              ) : (
                <HorizontalScrollRail
                  title="Varian ukuran dan kategori"
                  subtitle="Tolong geser ke samping untuk melihat seluruh pricelist resmi."
                  ariaLabel="Pilihan varian ukuran dan produk"
                  trackClassName="hscroll-track-products"
                  resetKey={categoryFilter}
                  scrollStep={272}
                >
                  {filteredCatalog.map((item) => renderProductCard(item))}
                </HorizontalScrollRail>
              )}

              {mobilePinnedBarNode}

              <details open style={{ marginTop: 20, borderTop: '1px solid var(--border-soft)', paddingTop: 16 }} className="order-customize-panel">
                <summary style={{ cursor: 'pointer', color: 'var(--cocoa)', fontSize: 14, fontWeight: 800, listStylePosition: 'inside' }}>
                  <span className="customize-summary-title">
                    <span className="inline-icon-chip" aria-hidden="true"><Sparkles size={14} /></span>
                    Sesuaikan detail {selectedProduct?.name || 'pesananmu'}
                  </span>
                  <span className="customize-summary-hint">Tolong lengkapi pilihan bentuk kue, rasa, biaya desain, tulisan, dan foto referensi</span>
                </summary>

                {selectedProduct?.category === 'Cake' && (
                  <div className="field" style={{ marginTop: 16 }}>
                    <label className="field-label">Bentuk Kue</label>
                    <div className="shape-pill-row" role="group" aria-label="Pilihan bentuk kue">
                      {CAKE_SHAPES.map((item) => {
                        const isSelected = shape === item.name;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`shape-choice-pill ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => setShape(item.name)}
                            aria-pressed={isSelected}
                          >
                            <span>{item.name}</span>
                            {isSelected && <Check size={14} aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                    <div className="field-hint">Tersedia pilihan bentuk Circle (Bulat) atau Heart (Hati).</div>
                  </div>
                )}

                <div className="field" style={{ marginTop: 16 }}>
                  <HorizontalScrollRail
                    title={selectedProduct?.category === 'Mentai Cake' ? 'Pilihan Topping Mentai' : 'Pilihan Varian Rasa'}
                    subtitle={`Tolong geser dan sentuh varian favoritmu. Harga dasar saat ini: ${formatRupiah(basePriceCalculated)}.`}
                    ariaLabel="Pilihan varian rasa atau topping"
                    trackClassName="hscroll-track-flavors"
                    resetKey={selectedProduct?.category}
                    scrollStep={240}
                  >
                    {flavorOptions.map((f) => {
                      const isSelected = flavorObj.id === f.id;
                      const feeNumber =
                        selectedProduct?.category === 'Mentai Cake'
                          ? f.isChicken
                            ? Number(selectedProduct?.chickenExtra || 0)
                            : 0
                          : Number(f.extraFee || 0);
                      const feeTag = feeNumber > 0 ? `+${formatRupiah(feeNumber)}` : 'Termasuk harga dasar';
                      return (
                        <button
                          key={f.id}
                          type="button"
                          className={`flavor-variant-card ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => setFlavorId(f.id)}
                          aria-pressed={isSelected}
                        >
                          <div className="flavor-variant-head">
                            <strong>{f.name.replace(/\s*\(\+Rp[^)]+\)/, '')}</strong>
                            <span className={`flavor-fee-badge ${feeNumber > 0 ? 'has-extra' : ''}`}>
                              {feeTag}
                            </span>
                          </div>
                          <span className="flavor-variant-note">{f.note}</span>
                        </button>
                      );
                    })}
                  </HorizontalScrollRail>
                </div>

                <div className="field" style={{ marginTop: 16 }}>
                  <label className="field-label">Tingkat Kerumitan Desain (Biaya desain di luar harga dasar)</label>
                  <div className="grid-3" style={{ gap: 10 }}>
                    {COMPLEXITY_OPTIONS.map((item) => {
                      const isSelected = complexity.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`storefront-choice-card ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => setComplexity(item)}
                          aria-pressed={isSelected}
                        >
                          <div>
                            <strong style={{ display: 'block', color: 'var(--cocoa)', fontSize: 13 }}>{item.title}</strong>
                            <span style={{ display: 'block', marginTop: 3, color: 'var(--text-muted)', fontSize: 11, lineHeight: 1.4 }}>
                              {item.desc}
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
                    <label className="field-label">Tulisan pada Kue atau Cookie</label>
                    <input type="text" className="input" placeholder="Happy Birthday!" value={cakeText} onChange={(e) => setCakeText(e.target.value)} maxLength={45} />
                    <div className="field-hint" style={{ textAlign: 'right' }}>{cakeText.length} / 45 karakter</div>
                  </div>
                  <div className="field">
                    <label className="field-label">Unggah Gambar Referensi (Opsional)</label>
                    <input
                      type="file"
                      className="input"
                      accept="image/*"
                      onChange={handleReferenceImageUpload}
                      style={{ padding: '9px 10px', fontSize: 12 }}
                    />
                    <div className="field-hint">Hasil dekorasi handmade tidak bisa seratus persen sama dengan foto referensi. Maksimal 8 MB.</div>
                    {referenceImageUrl && (
                      <div className="reference-preview-card conditional-reveal">
                        <img src={referenceImageUrl} alt="Pratinjau gambar referensi kue" decoding="async" />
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
                  <HorizontalScrollRail
                    title="Galeri Inspirasi Desain dari Katalog"
                    subtitle="Tolong geser ke samping lalu klik foto apabila ingin dijadikan referensi desain."
                    ariaLabel="Galeri inspirasi desain katalog Cakevelys"
                    trackClassName="hscroll-track-presets"
                    scrollStep={320}
                  >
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
                              draggable={false}
                              style={{ objectPosition: item.pos }}
                            />
                            {isSelected && (
                              <span className="catalog-check-badge" style={{ width: 24, height: 24, top: 8, right: 8, fontSize: 11 }} aria-hidden="true">
                                <Check size={12} strokeWidth={3} />
                              </span>
                            )}
                          </div>
                          <span className="preset-ref-label">{item.label}</span>
                        </button>
                      );
                    })}
                  </HorizontalScrollRail>
                </div>
              </details>
            </Card>
          )}

        {currentStep === 2 && (
          <Card
            title="Jadwal, pengiriman, dan lokasi ambil di tempat"
            subtitle="Tolong lakukan pemesanan maksimal satu hari sebelum acara. Pemesanan di hari yang sama mengikuti stok dan slot yang tersedia."
          >
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="field">
                <label className="field-label">Tanggal Pengiriman atau Pengambilan</label>
                <input
                  type="date"
                  className="input"
                  value={deliveryDate}
                  min={today}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
                {isSameDay && (
                  <div
                    className="conditional-reveal"
                    style={{ marginTop: 6, padding: '8px 10px', background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', borderRadius: 8, fontSize: 12, color: 'var(--warning-text)', fontWeight: 600 }}
                  >
                    ⚡ <strong>Pemesanan di Hari yang Sama:</strong> Menyesuaikan ketersediaan stok dan kapasitas dapur. Tolong pilih jam minimal 3 jam dari sekarang.
                  </div>
                )}
              </div>

              <div className="field">
                <label className="field-label">Estimasi Jam Ambil atau Kirim</label>
                <select className="select" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)}>
                  <option value="10:00">10.00 WIB (Pagi)</option>
                  <option value="11:30">11.30 WIB (Siang)</option>
                  <option value="13:00">13.00 WIB (Siang)</option>
                  <option value="15:00">15.00 WIB (Sore)</option>
                  <option value="17:00">17.00 WIB (Sore)</option>
                  <option value="19:00">19.00 WIB (Malam)</option>
                </select>
                <div className="field-hint">Tersedia pengambilan langsung di tempat atau pengiriman Ojol (Shopee Express, Gosend, atau Grab).</div>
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
                        ? `Slot Tanggal ${formatDateId(deliveryDate)} Telah Penuh`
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
              <label className="field-label">Pilihan Pengiriman atau Ambil di Tempat</label>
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
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>Ambil langsung di {pickupCity}</div>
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
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>Disarankan untuk Cake 16 cm ke atas dan Mentai 14 cm</div>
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
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>Shopee Express, Gosend, atau Grab</div>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {isLargeSizeWarning && (
              <div className="alert alert-warning conditional-reveal" style={{ marginTop: 12 }} role="status">
                <div>
                  <div className="alert-title">Tolong Perhatikan Saran Pengiriman</div>
                  <div>
                    Untuk Cake ukuran <strong>16 cm ke atas</strong> dan Mentai Cake ukuran <strong>14 cm</strong>, tolong gunakan <strong>Ojol Mobil atau Self Pick Up</strong>. Apabila tetap menggunakan pengiriman motor, segala kerusakan berada di luar tanggung jawab kami.
                  </div>
                </div>
              </div>
            )}

            <div className="location-pickup-box" style={{ marginTop: 16 }}>
              <div className="location-pickup-title">
                <MapPin size={16} color="var(--primary)" /> Alamat Toko dan Titik Ambil di Tempat
              </div>
              <p>
                <strong>{pickupCity}.</strong> Tolong cek kata kunci <strong>&ldquo;Cakevelys&rdquo;</strong> pada Google Maps untuk petunjuk arah menuju toko.
              </p>
              <a
                href={pickupMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ width: 'fit-content', textDecoration: 'none' }}
              >
                Buka Lokasi Cakevelys di Google Maps <ExternalLink size={13} />
              </a>
            </div>

            {deliveryMethod !== 'pickup' && (
              <div className="field conditional-reveal" style={{ marginTop: 16 }}>
                <label className="field-label">Alamat Lengkap Tujuan Pengiriman *</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Tolong isi nama jalan, nomor rumah, RT dan RW, kelurahan, kecamatan, kota, serta patokan lokasi."
                />
                <div className="field-hint">Tolong pastikan pin alamat sudah sesuai agar kurir Shopee Express, Gosend, atau Grab mudah menemukan tujuan.</div>
              </div>
            )}
          </Card>
        )}

        {currentStep === 3 && (
          <Card
            title="Tambahan dekorasi dan data pemesan"
            subtitle="Tolong isi data pemesan dengan lengkap. Perubahan desain tidak dapat dilakukan saat hari pengerjaan."
          >
            <div className="field">
              <HorizontalScrollRail
                title="Pilih Add Ons Tambahan (Opsional)"
                subtitle="Tolong geser ke samping untuk melihat foto serta harga tambahan dekorasi."
                ariaLabel="Pilihan tambahan dekorasi kue"
                trackClassName="hscroll-track-addons"
                scrollStep={240}
              >
                {ADDON_OPTIONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  const totalItemCost = addon.perPcs ? addon.price * Math.max(1, candleQty) : addon.price;
                  return (
                    <div
                      key={addon.id}
                      className={`addon-rail-card ${checked ? 'is-selected' : ''}`}
                    >
                      <button
                        type="button"
                        className="addon-rail-toggle"
                        onClick={() => handleToggleAddon(addon.id)}
                        aria-pressed={checked}
                      >
                        <div className="addon-rail-media">
                          <img
                            src={addon.imageUrl}
                            alt={addon.name}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            style={{ objectPosition: addon.pos }}
                          />
                          {checked && (
                            <span className="catalog-check-badge" style={{ width: 26, height: 26, top: 8, right: 8 }} aria-hidden="true">
                              <Check size={13} strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <div className="addon-rail-body">
                          <strong>{addon.name}</strong>
                          <span>{addon.note}</span>
                          <div className="addon-rail-footer">
                            <b>+{formatRupiah(totalItemCost)}</b>
                            <span className={`addon-state-pill ${checked ? 'is-selected' : ''}`}>
                              {checked ? 'Dipilih' : 'Pilih'}
                            </span>
                          </div>
                        </div>
                      </button>

                      {addon.perPcs && checked && (
                        <div className="candle-qty-stepper conditional-reveal" data-no-drag>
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
                            <strong
                              key={candleQty}
                              className="qty-digit-pop"
                              style={{ minWidth: 24, textAlign: 'center', fontSize: 13 }}
                            >
                              {candleQty}
                            </strong>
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
              </HorizontalScrollRail>
            </div>

            <div className="field" style={{ marginTop: 14 }}>
              <label className="field-label">Pesan Kartu Ucapan (Gratis di setiap pembelian)</label>
              <input
                type="text"
                className="input"
                placeholder="Tolong tulis pesan untuk dicetak pada kartu ucapan gratis..."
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
                <label className="field-label">Username Instagram</label>
                <input
                  type="text"
                  className="input"
                  placeholder="@cakevelys"
                  value={customerInstagram}
                  onChange={(e) => setCustomerInstagram(e.target.value)}
                />
                <div className="field-hint">Boleh diisi atau dikosongkan. Pemesanan juga terhubung lewat DM Instagram @cakevelys.</div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="storefront-wa-input">Nomor WhatsApp Aktif *</label>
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
                    ✓ Nomor WhatsApp valid ({customerPhone.length} digit angka).
                  </div>
                ) : (
                  <div id="storefront-wa-help" className="field-hint">
                    Tolong isi menggunakan angka 0 sampai 9 saja, tanpa huruf, spasi, atau simbol.
                  </div>
                )}
              </div>
            </div>

            <div className="field" style={{ marginTop: 12 }}>
              <label className="field-label">Catatan Tambahan untuk Baker atau Kurir</label>
              <textarea
                className="textarea"
                rows={2}
                placeholder="Tolong tulis catatan warna krim, permintaan khusus, atau petunjuk kurir..."
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
              />
            </div>
          </Card>
        )}

        {currentStep === 4 && (
          <Card
            title="Periksa pesanan dan ketentuan pemesanan"
            subtitle="Tolong periksa seluruh rincian pesanan beserta ketentuan resmi Cakevelys sebelum membayar."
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
                  {selectedProduct?.name}
                  {selectedProduct?.category === 'Cake' ? `, bentuk ${shape}` : ''}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Varian: {flavorObj.name}. Tulisan: &ldquo;{cakeText.trim() || 'Tanpa tulisan'}&rdquo;. Gratis pisau kue dan kartu ucapan.
                </div>
                <div style={{ fontSize: 12, color: 'var(--cocoa-soft)', marginTop: 3 }}>
                  Pemesan: <strong>{customerName.trim()}</strong> ({customerPhone.trim()}) · Jadwal: {formatDateId(deliveryDate)} pukul {deliveryTime.replace(':', '.')} WIB.
                </div>
              </div>
            </div>

            <div style={{ background: 'var(--bg-canvas)', borderRadius: 12, padding: 16, border: '1px solid var(--border-soft)' }}>
              <h4 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5, color: 'var(--cocoa-soft)', marginBottom: 12 }}>
                Ringkasan pembayaran
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
                <div className="row-between">
                  <span>1. Harga Dasar Menu ({selectedProduct?.name}, varian {flavorObj.name})</span>
                  <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(basePriceCalculated)}</strong>
                </div>
                <div className="row-between">
                  <span>2. Biaya Desain ({complexity.title})</span>
                  <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(designFee)}</strong>
                </div>
                <div className="row-between">
                  <span>3. Biaya Pengiriman ({deliveryMethod === 'pickup' ? `Self Pick Up di ${pickupCity}` : deliveryMethod === 'ojol_motor' ? 'Ojol Motor' : 'Ojol Mobil'})</span>
                  <strong style={{ color: 'var(--cocoa)' }}>{formatRupiah(deliveryFee)}</strong>
                </div>
                <div className="row-between">
                  <span>4. Tambahan Dekorasi ({selectedAddons.length} pilihan) serta Gratis Pisau dan Kartu Ucapan</span>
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
              <strong>Ketahanan Penyimpanan Produk:</strong> Cake bertahan kurang lebih 5 hari di dalam kulkas, Cookies bertahan 2 minggu di dalam kulkas, dan Mentai Cake bertahan 1 hari di suhu ruang atau 2 hari di dalam kulkas.
            </div>

            <div style={{ marginTop: 14, padding: 14, background: 'var(--bg-blush)', borderRadius: 10, border: '1px solid var(--primary-soft)' }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--primary)', marginBottom: 6 }}>
                Wajib Dibaca: Ketentuan Pemesanan Cakevelys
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
                  Saya telah membaca, memahami, dan menyetujui seluruh ketentuan pemesanan Cakevelys di atas (komitmen pesanan, pembayaran penuh tanpa pengembalian dana, tidak menerima perubahan desain saat hari pengerjaan, dan ketentuan pengiriman).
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
        </div>
      </div>

      <div className="row-between wizard-nav-bar" style={{ paddingTop: 8 }}>
        <Button type="button" variant="secondary" onClick={handlePreviousStep} disabled={currentStep === 1}>
          Kembali
        </Button>
        {currentStep < 4 && (
          <Button type="button" variant="primary" onClick={handleNextStep}>
            {nextStepCtaLabel} <span aria-hidden="true">→</span>
          </Button>
        )}
      </div>
    </form>
  );
}
