import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CAKEVELYS_LOCATION, createInitialSeedData, PRODUCT_TIME_ESTIMATES } from '../data/seedData';
import { CAKEVELYS_OFFICIAL_QRIS, isDemoQris } from '../utils/qris';
import {
  clearVendorSession,
  createDefaultVendorAccounts,
  createDefaultVouchers,
  DEFAULT_OWNER_AUTH_HASH,
  loadVendorSession,
  sha256VendorSecret,
  verifyLocalSecretHash,
  verifyVendorLoginLocal,
} from '../utils/vendorAuth';

const STORAGE_KEY = 'cakevelys_saas_state_v2';
const REMOVED_TENANT_ID = 'tenant-melati-demo';
const StoreContext = createContext(null);

function stripRemovedTenants(rawState) {
  if (!rawState || typeof rawState !== 'object') return rawState;
  const tenants = Array.isArray(rawState.tenants)
    ? rawState.tenants
        .filter((t) => t.id !== REMOVED_TENANT_ID && t.slug !== 'dapur-melati')
        .map((t) =>
          t.id === 'tenant-cakevelys-demo' && isDemoQris(t.staticQrisString)
            ? { ...t, staticQrisString: CAKEVELYS_OFFICIAL_QRIS }
            : t
        )
    : [];
  const nextActive =
    tenants.some((t) => t.id === rawState.activeTenantId)
      ? rawState.activeTenantId
      : tenants[0]?.id || 'tenant-cakevelys-demo';
  const filterByBiz = (list) =>
    Array.isArray(list) ? list.filter((item) => item.businessId !== REMOVED_TENANT_ID) : [];
  return {
    ...rawState,
    activeTenantId: nextActive,
    tenants,
    customers: filterByBiz(rawState.customers),
    orders: filterByBiz(rawState.orders),
    complaints: filterByBiz(rawState.complaints),
    suppliers: filterByBiz(rawState.suppliers),
    inventory: filterByBiz(rawState.inventory),
    purchases: filterByBiz(rawState.purchases),
  };
}

function loadLocalFallbackState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSeedData();
    const parsed = stripRemovedTenants(JSON.parse(raw));
    if (!parsed || !Array.isArray(parsed.tenants) || parsed.tenants.length === 0) {
      return createInitialSeedData();
    }
    return parsed;
  } catch {
    return createInitialSeedData();
  }
}

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function tomorrowIso() {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function estimateItemHours(category, complexity = 'sedang') {
  const table = PRODUCT_TIME_ESTIMATES[category] || PRODUCT_TIME_ESTIMATES.Cake;
  return table[complexity] || 2;
}

async function apiRequest(path, options = {}) {
  const session = loadVendorSession();
  const headers = {
    'Content-Type': 'application/json',
    ...(session?.token ? { 'X-Vendor-Token': session.token } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(path, {
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({ ok: false }));
  if (!res.ok || !data.ok) {
    if (res.status === 401 && !path.startsWith('/api/vendor/login') && typeof window !== 'undefined') {
      clearVendorSession();
      window.dispatchEvent(new CustomEvent('cv-vendor-unauthorized'));
    }
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.retryAfterSec = Number(data.retryAfterSec) || 0;
    err.lockedUntil = Number(data.lockedUntil) || 0;
    throw err;
  }
  return data;
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadLocalFallbackState);
  const [storageMode, setStorageMode] = useState('connecting'); // 'd1' | 'local' | 'connecting'
  const [syncError, setSyncError] = useState('');

  // Muat data dari Cloudflare Workers + D1 (/api/bootstrap) saat aplikasi dibuka
  useEffect(() => {
    let active = true;
    apiRequest('/api/bootstrap')
      .then((data) => {
        if (!active) return;
        setState((prev) =>
          stripRemovedTenants({
            ...prev,
            activeTenantId: data.tenants.some((t) => t.id === prev.activeTenantId && t.id !== REMOVED_TENANT_ID)
              ? prev.activeTenantId
              : data.tenants.find((t) => t.id !== REMOVED_TENANT_ID)?.id || 'tenant-cakevelys-demo',
            tenants: data.tenants,
            customers: data.customers,
            orders: data.orders,
            complaints: data.complaints,
            suppliers: data.suppliers,
            inventory: data.inventory,
            purchases: data.purchases,
          })
        );
        setStorageMode('d1');
        setSyncError('');
      })
      .catch(() => {
        if (!active) return;
        setStorageMode('local');
      });

    return () => {
      active = false;
    };
  }, []);

  // Simpan salinan lokal sebagai fallback offline
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan jika browser memblokir localStorage
    }
  }, [state]);

  const currentTenant = useMemo(() => {
    const found = state.tenants.find((t) => t.id === state.activeTenantId) || state.tenants[0];
    if (!found) return createInitialSeedData().tenants[0];
    const isCakevelys = found.slug === 'cakevelys';
    return {
      ...found,
      instagram: found.instagram || String(found.instagramHandle || 'cakevelys').replace(/^@/, ''),
      city: found.city || (isCakevelys ? CAKEVELYS_LOCATION.city : 'Semarang'),
      pickupAddress: found.pickupAddress || (isCakevelys ? CAKEVELYS_LOCATION.pickupAddress : 'Studio Toko'),
      mapsUrl: found.mapsUrl || (isCakevelys ? CAKEVELYS_LOCATION.mapsUrl : ''),
      vouchers: Array.isArray(found.vouchers)
        ? found.vouchers
        : createDefaultVouchers(found.slug),
      vendorAccounts:
        Array.isArray(found.vendorAccounts) && found.vendorAccounts.length > 0
          ? found.vendorAccounts
          : createDefaultVendorAccounts(found.slug),
    };
  }, [state.tenants, state.activeTenantId]);

  // Helper sinkronisasi latar belakang ke Cloudflare D1 (agar UI terasa instan namun tersimpan di D1)
  const syncToD1 = (promiseFn) => {
    if (storageMode !== 'd1') return;
    promiseFn().catch((err) => {
      setSyncError(err?.message || 'Gagal menyinkronkan ke Cloudflare D1.');
    });
  };

  // Semua data disaring per businessId (isolasi Multi-Tenant SaaS)
  const orders = useMemo(
    () => state.orders.filter((o) => o.businessId === currentTenant.id),
    [state.orders, currentTenant.id]
  );
  const customers = useMemo(
    () => state.customers.filter((c) => c.businessId === currentTenant.id),
    [state.customers, currentTenant.id]
  );
  const suppliers = useMemo(
    () => state.suppliers.filter((s) => s.businessId === currentTenant.id),
    [state.suppliers, currentTenant.id]
  );
  const inventory = useMemo(
    () => state.inventory.filter((i) => i.businessId === currentTenant.id),
    [state.inventory, currentTenant.id]
  );
  const purchases = useMemo(
    () => state.purchases.filter((p) => p.businessId === currentTenant.id),
    [state.purchases, currentTenant.id]
  );
  const complaints = useMemo(
    () => state.complaints.filter((c) => c.businessId === currentTenant.id),
    [state.complaints, currentTenant.id]
  );

  const getOrderEstimatedHours = (items = []) =>
    items.reduce(
      (sum, item) => sum + (Number(item.estimatedHours) || estimateItemHours(item.category, item.complexity)),
      0
    );

  const getDailyLoad = (dateStr) => {
    const activeOrders = orders.filter((o) => o.deliveryDate === dateStr && o.paymentStatus !== 'expired');
    const paidOrders = activeOrders.filter((o) => o.paymentStatus === 'paid');
    const totalHours = activeOrders.reduce((sum, o) => sum + getOrderEstimatedHours(o.items), 0);
    const maxOrders = Number(currentTenant.maxOrdersPerDay) || 5;
    const maxHours = Number(currentTenant.maxHoursPerDay) || 9;
    const remainingSlots = Math.max(0, maxOrders - activeOrders.length);
    const isFull = activeOrders.length >= maxOrders || totalHours >= maxHours;
    const isWarning = !isFull && (activeOrders.length >= maxOrders - 1 || totalHours >= maxHours * 0.8);

    return {
      date: dateStr,
      orderCount: activeOrders.length,
      paidOrderCount: paidOrders.length,
      maxOrders,
      remainingSlots,
      totalHours: Number(totalHours.toFixed(1)),
      maxHours,
      isFull,
      isWarning,
    };
  };

  const getAlerts = () => {
    const alerts = [];
    const today = todayIso();
    const tomorrow = tomorrowIso();

    const waitingVerify = orders.filter((o) => o.paymentStatus === 'waiting_verification');
    if (waitingVerify.length > 0) {
      alerts.push({
        id: 'alert-verify',
        tone: 'info',
        module: 'ERP',
        title: `${waitingVerify.length} pesanan menunggu verifikasi pembayaran QRIS`,
        description: `Kode: ${waitingVerify.map((o) => o.orderCode).join(', ')}. Segera cek mutasi & klik Verifikasi Lunas.`,
        targetPage: 'orders-admin',
      });
    }

    const pendingPay = orders.filter((o) => o.paymentStatus === 'pending_payment');
    if (pendingPay.length > 0) {
      alerts.push({
        id: 'alert-pending',
        tone: 'warning',
        module: 'ERP',
        title: `${pendingPay.length} pesanan belum dibayar`,
        description: `Kode: ${pendingPay.map((o) => o.orderCode).join(', ')}. Belum masuk jadwal produksi sampai lunas.`,
        targetPage: 'orders-admin',
      });
    }

    const sameDayActive = orders.filter(
      (o) => o.isSameDay && o.orderStatus !== 'completed' && o.paymentStatus !== 'expired'
    );
    if (sameDayActive.length > 0) {
      alerts.push({
        id: 'alert-sameday',
        tone: 'warning',
        module: 'ERP',
        title: `${sameDayActive.length} pesanan Same-Day hari ini`,
        description: `Pastikan waktu pengerjaan minimal 3 jam sebelum jam antar (${sameDayActive
          .map((o) => `${o.orderCode} jam ${o.deliveryTime}`)
          .join(', ')}).`,
        targetPage: 'orders-admin',
      });
    }

    [today, tomorrow].forEach((d) => {
      const load = getDailyLoad(d);
      if (load.isFull || load.isWarning) {
        alerts.push({
          id: `alert-cap-${d}`,
          tone: load.isFull ? 'danger' : 'warning',
          module: 'ERP',
          title: `Jadwal ${d === today ? 'hari ini' : 'besok'} ${load.isFull ? 'penuh' : 'padat'}`,
          description: `Tercatat ${load.orderCount}/${load.maxOrders} pesanan dengan estimasi ${load.totalHours}/${load.maxHours} jam kerja.`,
          targetPage: 'orders-admin',
        });
      }
    });

    const lowStock = inventory.filter((i) => Number(i.currentStock) <= Number(i.minThreshold));
    if (lowStock.length > 0) {
      alerts.push({
        id: 'alert-stock',
        tone: 'danger',
        module: 'SCM',
        title: `${lowStock.length} bahan baku menipis (sisa <= batas minimum)`,
        description: `Bahan: ${lowStock.map((i) => `${i.name} (sisa ${i.currentStock} ${i.unit})`).join(', ')}. Ingat estimasi kirim pemasok online 3–4 hari.`,
        targetPage: 'scm',
      });
    }

    const openComplaints = complaints.filter((c) => c.status === 'open');
    if (openComplaints.length > 0) {
      alerts.push({
        id: 'alert-complaints',
        tone: 'danger',
        module: 'CRM',
        title: `${openComplaints.length} komplain menunggu tindak lanjut`,
        description: `Pesanan: ${openComplaints.map((c) => c.orderCode || c.orderId).join(', ')}. Buka menu Pelanggan & Komplain untuk menindaklanjuti.`,
        targetPage: 'crm',
      });
    }

    return alerts;
  };

  const getMonthlyFinanceSummary = () => {
    const completedOrders = orders.filter((o) => o.paymentStatus === 'paid' && o.orderStatus === 'completed');
    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
    const totalSalesCompleted = completedOrders.reduce((sum, o) => sum + (Number(o.pricing?.total) || 0), 0);
    const totalSalesPaid = paidOrders.reduce((sum, o) => sum + (Number(o.pricing?.total) || 0), 0);
    const averageOrderValue =
      completedOrders.length > 0 ? Math.round(totalSalesCompleted / completedOrders.length) : 0;

    const totalMaterialExpense = purchases
      .filter((p) => p.status === 'received')
      .reduce((sum, p) => sum + (Number(p.totalCost) || 0), 0);

    const totalComplaintCompensation = complaints
      .filter((c) => c.resolutionType === 'refund_20')
      .reduce((sum, c) => sum + (Number(c.compensationAmount) || 0), 0);

    const overheadEstimate = Number(currentTenant.monthlyOverheadEstimate) || 0;
    const estimatedNetCashflow =
      totalSalesCompleted - totalMaterialExpense - totalComplaintCompensation - overheadEstimate;

    return {
      completedOrderCount: completedOrders.length,
      paidOrderCount: paidOrders.length,
      totalSalesCompleted,
      totalSalesPaid,
      averageOrderValue,
      totalMaterialExpense,
      totalComplaintCompensation,
      overheadEstimate,
      estimatedNetCashflow,
    };
  };

  // === AKSI ANGGOTA 1 (SaaS & Pengaturan Toko) ===
  const switchTenant = (tenantId) => {
    setState((prev) => ({ ...prev, activeTenantId: tenantId }));
  };

  const switchRole = (role) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  };

  const updateTenantSettings = (patch, targetTenantId = currentTenant.id) => {
    const tenantId = targetTenantId || currentTenant.id;
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => (t.id === tenantId ? { ...t, ...patch } : t)),
    }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/settings`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      })
    );
  };

  // === AKSI VOUCHER PROMO (ON/OFF, TAMBAH, KUOTA) ===
  const addPromoVoucher = ({ code, percent, maxQuota, label }) => {
    const cleanedCode = String(code || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    if (cleanedCode.length < 3) {
      return { ok: false, error: 'Kode voucher minimal 3 karakter huruf/angka.' };
    }
    const existingList = Array.isArray(currentTenant.vouchers) ? currentTenant.vouchers : [];
    if (existingList.some((v) => String(v.code || '').toUpperCase() === cleanedCode)) {
      return { ok: false, error: `Kode voucher "${cleanedCode}" sudah ada.` };
    }
    const pct = Math.min(90, Math.max(1, Number(percent) || 10));
    const quota = Math.max(1, Number(maxQuota) || 10);
    const created = {
      id: `vch-${Date.now()}`,
      code: cleanedCode,
      percent: pct,
      maxQuota: quota,
      usedCount: 0,
      active: true,
      label: String(label || '').trim() || `Diskon ${pct}% subtotal produk`,
    };
    const nextVouchers = [created, ...existingList];
    updateTenantSettings({ vouchers: nextVouchers });
    return { ok: true, voucher: created };
  };

  const togglePromoVoucher = (voucherId) => {
    const existingList = Array.isArray(currentTenant.vouchers) ? currentTenant.vouchers : [];
    const nextVouchers = existingList.map((v) =>
      v.id === voucherId ? { ...v, active: !v.active } : v
    );
    updateTenantSettings({ vouchers: nextVouchers });
  };

  const updatePromoVoucher = (voucherId, patch) => {
    const existingList = Array.isArray(currentTenant.vouchers) ? currentTenant.vouchers : [];
    const nextVouchers = existingList.map((v) => {
      if (v.id !== voucherId) return v;
      const nextQuota = patch.maxQuota !== undefined ? Math.max(1, Number(patch.maxQuota) || 1) : v.maxQuota;
      const nextUsed = patch.usedCount !== undefined ? Math.max(0, Number(patch.usedCount) || 0) : v.usedCount;
      const nextPct = patch.percent !== undefined ? Math.min(90, Math.max(1, Number(patch.percent) || 1)) : v.percent;
      return { ...v, ...patch, maxQuota: nextQuota, usedCount: nextUsed, percent: nextPct };
    });
    updateTenantSettings({ vouchers: nextVouchers });
  };

  const deletePromoVoucher = (voucherId) => {
    const existingList = Array.isArray(currentTenant.vouchers) ? currentTenant.vouchers : [];
    const nextVouchers = existingList.filter((v) => v.id !== voucherId);
    updateTenantSettings({ vouchers: nextVouchers });
  };

  // === AKSI AUTENTIKASI & AKUN VENDOR (SERVER-SIDE D1 + FALLBACK LOKAL) ===
  const syncVendorAccountsState = (tenantId, nextAccounts) => {
    if (!Array.isArray(nextAccounts)) return;
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) =>
        t.id === tenantId ? { ...t, vendorAccounts: nextAccounts } : t
      ),
    }));
  };

  const verifyActiveVendorSession = async () => {
    const localSess = loadVendorSession();
    if (!localSess?.token) return null;
    if (storageMode !== 'd1') return localSess;
    try {
      const data = await apiRequest('/api/vendor/session');
      return {
        ...localSess,
        ...data.session,
        token: localSess.token,
      };
    } catch {
      clearVendorSession();
      return null;
    }
  };

  const authenticateVendor = async ({ tenantId = currentTenant.id, identifier, password }) => {
    if (storageMode !== 'local') {
      try {
        const data = await apiRequest('/api/vendor/login', {
          method: 'POST',
          body: JSON.stringify({ businessId: tenantId, identifier, password }),
        });
        return { ok: true, session: data.session };
      } catch (err) {
        return {
          ok: false,
          error: err?.message || 'Gagal memverifikasi login vendor.',
          retryAfterSec: err?.retryAfterSec || 0,
          lockedUntil: err?.lockedUntil || 0,
        };
      }
    }
    const target = state.tenants.find((t) => t.id === tenantId) || currentTenant;
    return verifyVendorLoginLocal(target, identifier, password);
  };

  const registerVendorWithAuthCode = async ({
    tenantId = currentTenant.id,
    displayName,
    username,
    password,
    role = 'admin',
    authCode,
  }) => {
    if (storageMode !== 'local') {
      try {
        const data = await apiRequest('/api/vendor/register', {
          method: 'POST',
          body: JSON.stringify({
            businessId: tenantId,
            displayName,
            username,
            password,
            role,
            authCode,
          }),
        });
        if (Array.isArray(data.vendorAccounts)) {
          syncVendorAccountsState(tenantId, data.vendorAccounts);
        }
        return { ok: true, session: data.session };
      } catch (err) {
        return {
          ok: false,
          error: err?.message || 'Gagal mendaftarkan akun vendor.',
          retryAfterSec: err?.retryAfterSec || 0,
          lockedUntil: err?.lockedUntil || 0,
        };
      }
    }

    const target = state.tenants.find((t) => t.id === tenantId) || currentTenant;
    const storedAuthHash = target.ownerAuthHash || DEFAULT_OWNER_AUTH_HASH;
    const codeOk = await verifyLocalSecretHash(String(authCode || '').trim().toUpperCase(), storedAuthHash);
    if (!codeOk) {
      return { ok: false, error: 'Kode otorisasi pemilik toko tidak valid.' };
    }
    const createdRes = await registerVendorAccount({ tenantId, displayName, username, password, role });
    if (!createdRes.ok) return createdRes;
    return {
      ok: true,
      session: {
        token: `local_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
        accountId: createdRes.account.id || createdRes.account.accountId,
        username: createdRes.account.username,
        displayName: createdRes.account.displayName,
        role: createdRes.account.role,
        businessId: tenantId,
        expiresAt: Date.now() + 12 * 60 * 60 * 1000,
      },
    };
  };

  const resetVendorPasswordWithAuthCode = async ({
    tenantId = currentTenant.id,
    identifier,
    newPassword,
    authCode,
  }) => {
    if (storageMode !== 'local') {
      try {
        const data = await apiRequest('/api/vendor/reset-password', {
          method: 'POST',
          body: JSON.stringify({
            businessId: tenantId,
            identifier,
            newPassword,
            authCode,
          }),
        });
        return { ok: true, username: data.username, displayName: data.displayName };
      } catch (err) {
        return {
          ok: false,
          error: err?.message || 'Gagal mereset kata sandi vendor.',
          retryAfterSec: err?.retryAfterSec || 0,
          lockedUntil: err?.lockedUntil || 0,
        };
      }
    }

    const target = state.tenants.find((t) => t.id === tenantId) || currentTenant;
    const storedAuthHash = target.ownerAuthHash || DEFAULT_OWNER_AUTH_HASH;
    const codeOk = await verifyLocalSecretHash(String(authCode || '').trim().toUpperCase(), storedAuthHash);
    if (!codeOk) {
      return { ok: false, error: 'Kode otorisasi pemilik toko tidak valid.' };
    }
    const idClean = String(identifier || '').trim().toLowerCase();
    const passClean = String(newPassword || '');
    if (passClean.length < 6) {
      return { ok: false, error: 'Kata sandi baru minimal 6 karakter.' };
    }
    const existingAccounts = Array.isArray(target.vendorAccounts) ? target.vendorAccounts : createDefaultVendorAccounts();
    const matched = existingAccounts.find(
      (acc) =>
        String(acc.username || '').trim().toLowerCase() === idClean ||
        (acc.alias && String(acc.alias).trim().toLowerCase() === idClean)
    );
    if (!matched) {
      return { ok: false, error: 'Akun vendor tersebut belum terdaftar di toko ini.' };
    }
    const nextHash = await sha256VendorSecret(passClean);
    const nextAccounts = existingAccounts.map((acc) =>
      acc.id === matched.id ? { ...acc, passwordHash: nextHash } : acc
    );
    syncVendorAccountsState(target.id, nextAccounts);
    return { ok: true, username: matched.username, displayName: matched.displayName };
  };

  const logoutVendorSession = async () => {
    try {
      if (storageMode !== 'local') {
        await apiRequest('/api/vendor/logout', { method: 'POST' });
      }
    } catch {
      // ignore logout network errors
    } finally {
      clearVendorSession();
    }
  };

  const registerVendorAccount = async ({
    tenantId = currentTenant.id,
    displayName,
    username,
    password,
    role = 'admin',
  }) => {
    if (storageMode !== 'local') {
      try {
        const data = await apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/vendor-accounts`, {
          method: 'POST',
          body: JSON.stringify({
            action: 'create',
            displayName,
            username,
            password,
            role,
          }),
        });
        syncVendorAccountsState(tenantId, data.vendorAccounts);
        return { ok: true, account: data.account };
      } catch (err) {
        return { ok: false, error: err?.message || 'Gagal menambah akun vendor.' };
      }
    }

    const target = state.tenants.find((t) => t.id === tenantId) || currentTenant;
    const cleanName = String(displayName || '').trim();
    const cleanUser = String(username || '').trim().toLowerCase();
    const cleanPass = String(password || '');
    if (cleanName.length < 2) {
      return { ok: false, error: 'Nama vendor minimal 2 huruf.' };
    }
    if (cleanUser.length < 4 || /\s/.test(cleanUser)) {
      return { ok: false, error: 'Username/email minimal 4 karakter tanpa spasi.' };
    }
    if (cleanPass.length < 6) {
      return { ok: false, error: 'Kata sandi vendor minimal 6 karakter.' };
    }

    const existingAccounts =
      Array.isArray(target.vendorAccounts) && target.vendorAccounts.length > 0
        ? target.vendorAccounts
        : createDefaultVendorAccounts();

    if (
      existingAccounts.some(
        (acc) =>
          String(acc.username || '').toLowerCase() === cleanUser ||
          (acc.alias && String(acc.alias).toLowerCase() === cleanUser)
      )
    ) {
      return { ok: false, error: `Username "${cleanUser}" sudah terdaftar pada toko ini.` };
    }

    const created = {
      id: `vacc-${Date.now()}`,
      username: cleanUser,
      alias: '',
      displayName: cleanName,
      role: role === 'owner' ? 'owner' : 'admin',
      active: true,
      passwordHash: await sha256VendorSecret(cleanPass),
    };
    syncVendorAccountsState(target.id, [...existingAccounts, created]);
    return {
      ok: true,
      account: {
        id: created.id,
        accountId: created.id,
        username: created.username,
        displayName: created.displayName,
        role: created.role,
        businessId: target.id,
      },
    };
  };

  const changeVendorAccountPassword = async ({ accountId, newPassword }) => {
    const cleanPass = String(newPassword || '');
    if (cleanPass.length < 6) {
      return { ok: false, error: 'Kata sandi baru minimal 6 karakter.' };
    }
    if (storageMode !== 'local') {
      try {
        const data = await apiRequest(`/api/tenant/${encodeURIComponent(currentTenant.id)}/vendor-accounts`, {
          method: 'POST',
          body: JSON.stringify({ action: 'change-password', accountId, newPassword: cleanPass }),
        });
        syncVendorAccountsState(currentTenant.id, data.vendorAccounts);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Gagal mengubah kata sandi akun.' };
      }
    }
    const nextHash = await sha256VendorSecret(cleanPass);
    const existingAccounts = Array.isArray(currentTenant.vendorAccounts) ? currentTenant.vendorAccounts : [];
    syncVendorAccountsState(
      currentTenant.id,
      existingAccounts.map((acc) => (acc.id === accountId ? { ...acc, passwordHash: nextHash } : acc))
    );
    return { ok: true };
  };

  const toggleVendorAccount = async (accountId) => {
    if (storageMode !== 'local') {
      try {
        const data = await apiRequest(`/api/tenant/${encodeURIComponent(currentTenant.id)}/vendor-accounts`, {
          method: 'POST',
          body: JSON.stringify({ action: 'toggle', accountId }),
        });
        syncVendorAccountsState(currentTenant.id, data.vendorAccounts);
        return { ok: true };
      } catch (err) {
        setSyncError(err?.message || 'Gagal mengubah status akun vendor.');
        return { ok: false, error: err?.message };
      }
    }
    const existingAccounts = Array.isArray(currentTenant.vendorAccounts) ? currentTenant.vendorAccounts : [];
    syncVendorAccountsState(
      currentTenant.id,
      existingAccounts.map((acc) => (acc.id === accountId ? { ...acc, active: acc.active === false } : acc))
    );
    return { ok: true };
  };

  const deleteVendorAccount = async (accountId) => {
    if (storageMode !== 'local') {
      try {
        const data = await apiRequest(`/api/tenant/${encodeURIComponent(currentTenant.id)}/vendor-accounts`, {
          method: 'POST',
          body: JSON.stringify({ action: 'delete', accountId }),
        });
        syncVendorAccountsState(currentTenant.id, data.vendorAccounts);
        return { ok: true };
      } catch (err) {
        setSyncError(err?.message || 'Gagal menghapus akun vendor.');
        return { ok: false, error: err?.message };
      }
    }
    const existingAccounts = Array.isArray(currentTenant.vendorAccounts) ? currentTenant.vendorAccounts : [];
    const nextAccounts = existingAccounts.filter((acc) => acc.id !== accountId);
    if (nextAccounts.length === 0) return { ok: false, error: 'Minimal 1 akun aktif.' };
    syncVendorAccountsState(currentTenant.id, nextAccounts);
    return { ok: true };
  };

  const rotateOwnerAuthCode = async ({ currentPassword, newAuthCode }) => {
    const cleanNew = String(newAuthCode || '').trim().toUpperCase();
    if (cleanNew.length < 6) {
      return { ok: false, error: 'Kode otorisasi baru minimal 6 karakter.' };
    }
    if (storageMode !== 'local') {
      try {
        await apiRequest(`/api/tenant/${encodeURIComponent(currentTenant.id)}/vendor-accounts`, {
          method: 'POST',
          body: JSON.stringify({
            action: 'rotate-auth-code',
            currentPassword,
            newAuthCode: cleanNew,
          }),
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Gagal memperbarui kode otorisasi.' };
      }
    }
    const nextHash = await sha256VendorSecret(cleanNew);
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) =>
        t.id === currentTenant.id ? { ...t, ownerAuthHash: nextHash } : t
      ),
    }));
    return { ok: true };
  };

  const resetDemoData = () => {
    const fresh = createInitialSeedData();
    setState(fresh);
    syncToD1(async () => {
      const data = await apiRequest('/api/reset-demo', { method: 'POST' });
      setState((prev) =>
        stripRemovedTenants({
          ...prev,
          activeTenantId: data.tenants[0]?.id || 'tenant-cakevelys-demo',
          tenants: data.tenants,
          customers: data.customers,
          orders: data.orders,
          complaints: data.complaints,
          suppliers: data.suppliers,
          inventory: data.inventory,
          purchases: data.purchases,
        })
      );
    });
  };

  // === AKSI ANGGOTA 2 (Portal Pelanggan / Storefront) ===
  const createCustomerOrder = (payload) => {
    const tenantId = currentTenant.id;
    const orderNum = state.orders.filter((o) => o.businessId === tenantId).length + 1;
    const prefix = currentTenant.slug === 'cakevelys' ? 'CV' : 'TM';
    const orderCode = `${prefix}-2026-${String(orderNum).padStart(3, '0')}`;
    const orderId = `ord-${Date.now()}`;

    let resolvedCustomerId = payload.customerId;
    let newCustomer = null;

    if (!resolvedCustomerId) {
      const existing = state.customers.find(
        (c) =>
          c.businessId === tenantId &&
          ((payload.customerPhone && payload.customerPhone !== '-' && c.phone === payload.customerPhone) ||
            (payload.customerInstagram && payload.customerInstagram !== '-' && c.instagramHandle.toLowerCase() === String(payload.customerInstagram).toLowerCase()))
      );
      if (existing) {
        resolvedCustomerId = existing.id;
      } else {
        resolvedCustomerId = `cust-${Date.now()}`;
        newCustomer = {
          id: resolvedCustomerId,
          businessId: tenantId,
          name: payload.customerName,
          instagramHandle: payload.customerInstagram || '-',
          phone: payload.customerPhone || '-',
          notes: payload.customerNotes || '',
        };
      }
    }

    const basePrice = Number(payload.pricing?.basePrice) || 0;
    const designFee = Number(payload.pricing?.designFee) || 0;
    const deliveryFee = Number(payload.pricing?.deliveryFee) || 0;
    const addonsFee = Number(payload.pricing?.addonsFee) || 0;
    const discountAmount = Math.max(0, Number(payload.pricing?.discountAmount) || 0);
    const voucherCode = String(payload.pricing?.voucherCode || '').trim().toUpperCase();
    const total = Math.max(0, basePrice + designFee + deliveryFee + addonsFee - discountAmount);

    const normalizedItems = (payload.items || []).map((item) => ({
      ...item,
      inscription: item.inscription || item.cakeText || '',
      cakeText: item.cakeText || item.inscription || '',
      estimatedHours: Number(item.estimatedHours) || estimateItemHours(item.category, item.complexity),
    }));

    const newOrder = {
      id: orderId,
      orderCode,
      businessId: tenantId,
      customerId: resolvedCustomerId,
      customerName: payload.customerName,
      customerInstagram: payload.customerInstagram || '-',
      customerPhone: payload.customerPhone || '',
      deliveryAddress: payload.deliveryAddress || '',
      deliveryDate: payload.deliveryDate,
      deliveryTime: payload.deliveryTime || '13:00',
      deliveryMethod: payload.deliveryMethod || 'Kurir Instant',
      isSameDay: payload.deliveryDate === todayIso(),
      items: normalizedItems,
      referenceImageUrl: payload.referenceImageUrl || '',
      pricing: { basePrice, designFee, deliveryFee, addonsFee, discountAmount, voucherCode, total },
      paymentStatus: 'pending_payment',
      paymentDeadline: payload.paymentDeadline || `${todayIso()} 23:59`,
      paymentProofName: '',
      orderStatus: 'unprocessed',
      rescheduleHistory: [],
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      tenants: voucherCode
        ? prev.tenants.map((t) => {
            if (t.id !== tenantId) return t;
            const list = Array.isArray(t.vouchers) ? t.vouchers : createDefaultVouchers(t.slug);
            return {
              ...t,
              vouchers: list.map((v) =>
                String(v.code || '').toUpperCase() === voucherCode
                  ? { ...v, usedCount: (Number(v.usedCount) || 0) + 1 }
                  : v
              ),
            };
          })
        : prev.tenants,
      customers: newCustomer ? [newCustomer, ...prev.customers] : prev.customers,
      orders: [newOrder, ...prev.orders],
    }));

    syncToD1(async () => {
      const data = await apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/orders`, {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          id: orderId,
          orderCode,
          items: normalizedItems,
          pricing: newOrder.pricing,
          paymentDeadline: newOrder.paymentDeadline,
        }),
      });
      if (data?.order) {
        setState((prev) => ({
          ...prev,
          tenants: Array.isArray(data.vouchers)
            ? prev.tenants.map((t) => (t.id === tenantId ? { ...t, vouchers: data.vouchers } : t))
            : prev.tenants,
          customers:
            data.customer && !prev.customers.some((c) => c.id === data.customer.id)
              ? [
                  data.customer,
                  ...prev.customers.filter((c) => c.id !== resolvedCustomerId),
                ]
              : prev.customers,
          orders: prev.orders.map((o) => (o.id === orderId ? data.order : o)),
        }));
      }
    });

    return newOrder;
  };

  const uploadPaymentProof = (orderId, proofName) => {
    const tenantId = currentTenant.id;
    const finalName = proofName || 'bukti-qris-unggah.jpg';
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.businessId === tenantId
          ? { ...o, paymentProofName: finalName, paymentStatus: 'waiting_verification' }
          : o
      ),
    }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/orders/${encodeURIComponent(orderId)}/payment-proof`, {
        method: 'PATCH',
        body: JSON.stringify({ proofName: finalName }),
      })
    );
  };

  const getOrderPhone = (order) => {
    if (!order) return '';
    if (order.customerPhone) return String(order.customerPhone);
    const cust = customers.find((c) => c.id === order.customerId);
    return cust?.phone ? String(cust.phone) : '';
  };

  const trackOrderByCode = (orderCode, phoneLast4 = '', bypassPhoneCheck = false) => {
    const cleaned = String(orderCode || '').trim().toUpperCase();
    if (!cleaned) return null;
    const found = orders.find((o) => o.orderCode.toUpperCase() === cleaned) || null;
    if (!found || bypassPhoneCheck) return found;

    const rawPhone = getOrderPhone(found).replace(/\D/g, '');
    if (!rawPhone) return found;
    const cleanLast4 = String(phoneLast4 || '').replace(/\D/g, '').slice(-4);
    if (cleanLast4.length < 4 || rawPhone.slice(-4) !== cleanLast4) {
      return null;
    }
    return found;
  };

  // === AKSI ANGGOTA 3 (Order Admin & CRM) ===
  const verifyOrderPayment = (orderId) => {
    const tenantId = currentTenant.id;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.businessId === tenantId
          ? { ...o, paymentStatus: 'paid', verifiedAt: new Date().toISOString() }
          : o
      ),
    }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/orders/${encodeURIComponent(orderId)}/verify`, {
        method: 'PATCH',
      })
    );
  };

  const markOrderExpired = (orderId) => {
    const tenantId = currentTenant.id;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.businessId === tenantId && o.paymentStatus !== 'paid'
          ? { ...o, paymentStatus: 'expired' }
          : o
      ),
    }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/orders/${encodeURIComponent(orderId)}/expire`, {
        method: 'PATCH',
      })
    );
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    const tenantId = currentTenant.id;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.businessId === tenantId ? { ...o, orderStatus: nextStatus } : o
      ),
    }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ nextStatus }),
      })
    );
  };

  const rescheduleOrder = (orderId, newDate, reason = '') => {
    const tenantId = currentTenant.id;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId || o.businessId !== tenantId) return o;
        return {
          ...o,
          deliveryDate: newDate,
          isSameDay: newDate === todayIso(),
          rescheduleHistory: [
            ...(o.rescheduleHistory || []),
            { fromDate: o.deliveryDate, toDate: newDate, reason, changedAt: new Date().toISOString() },
          ],
        };
      }),
    }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/orders/${encodeURIComponent(orderId)}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({ newDate, reason }),
      })
    );
  };

  const addCustomer = (payload) => {
    const tenantId = currentTenant.id;
    const newCust = {
      id: `cust-${Date.now()}`,
      businessId: tenantId,
      name: payload.name,
      instagramHandle: payload.instagramHandle || '-',
      phone: payload.phone || '-',
      notes: payload.notes || '',
    };
    setState((prev) => ({ ...prev, customers: [newCust, ...prev.customers] }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/customers`, {
        method: 'POST',
        body: JSON.stringify(newCust),
      })
    );
    return newCust;
  };

  const createComplaint = (payload) => {
    const tenantId = currentTenant.id;
    const newCmp = {
      id: `cmp-${Date.now()}`,
      businessId: tenantId,
      orderId: payload.orderId,
      orderCode: payload.orderCode,
      customerId: payload.customerId,
      customerName: payload.customerName,
      category: payload.category,
      description: payload.description,
      resolutionType: payload.resolutionType,
      compensationAmount: Number(payload.compensationAmount) || 0,
      status: payload.status || 'open',
      createdAt: todayIso(),
    };
    setState((prev) => ({ ...prev, complaints: [newCmp, ...prev.complaints] }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/complaints`, {
        method: 'POST',
        body: JSON.stringify(newCmp),
      })
    );
    return newCmp;
  };

  const resolveComplaint = (complaintId, patch = {}) => {
    const tenantId = currentTenant.id;
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === complaintId && c.businessId === tenantId ? { ...c, ...patch, status: 'resolved' } : c
      ),
    }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/complaints/${encodeURIComponent(complaintId)}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      })
    );
  };

  // === AKSI ANGGOTA 4 (SCM & Keuangan) ===
  const addSupplier = (payload) => {
    const tenantId = currentTenant.id;
    const newSup = {
      id: `sup-${Date.now()}`,
      businessId: tenantId,
      name: payload.name,
      channel: payload.channel || 'offline',
      leadTimeDays: Number(payload.leadTimeDays) || 0,
      isBackup: Boolean(payload.isBackup),
      contact: payload.contact || '-',
      notes: payload.notes || '',
    };
    setState((prev) => ({ ...prev, suppliers: [newSup, ...prev.suppliers] }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/suppliers`, {
        method: 'POST',
        body: JSON.stringify(newSup),
      })
    );
    return newSup;
  };

  const addInventoryItem = (payload) => {
    const tenantId = currentTenant.id;
    const newItem = {
      id: `inv-${Date.now()}`,
      businessId: tenantId,
      name: payload.name,
      unit: payload.unit || 'pcs',
      currentStock: Number(payload.currentStock) || 0,
      minThreshold: Number(payload.minThreshold) || 1,
      primarySupplierId: payload.primarySupplierId || '',
      backupSupplierId: payload.backupSupplierId || '',
    };
    setState((prev) => ({ ...prev, inventory: [newItem, ...prev.inventory] }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/inventory`, {
        method: 'POST',
        body: JSON.stringify(newItem),
      })
    );
    return newItem;
  };

  const adjustStockManual = (itemId, newQty) => {
    const tenantId = currentTenant.id;
    const qty = Math.max(0, Number(newQty) || 0);
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) => (i.id === itemId && i.businessId === tenantId ? { ...i, currentStock: qty } : i)),
    }));
    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/inventory/${encodeURIComponent(itemId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ currentStock: qty }),
      })
    );
  };

  const createPurchase = (payload) => {
    const tenantId = currentTenant.id;
    const newPur = {
      id: `pur-${Date.now()}`,
      businessId: tenantId,
      supplierId: payload.supplierId,
      supplierName: payload.supplierName,
      date: payload.date || todayIso(),
      receiptNumber: payload.receiptNumber || '-',
      items: payload.items || [],
      totalCost: Number(payload.totalCost) || 0,
      status: payload.status || 'ordered',
    };

    setState((prev) => {
      let nextInventory = prev.inventory;
      if (newPur.status === 'received') {
        nextInventory = prev.inventory.map((inv) => {
          const match = newPur.items.find((it) => it.inventoryId === inv.id);
          return match ? { ...inv, currentStock: Number(inv.currentStock) + Number(match.qty || 0) } : inv;
        });
      }
      return {
        ...prev,
        purchases: [newPur, ...prev.purchases],
        inventory: nextInventory,
      };
    });

    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/purchases`, {
        method: 'POST',
        body: JSON.stringify(newPur),
      })
    );
    return newPur;
  };

  const markPurchaseReceived = (purchaseId) => {
    const tenantId = currentTenant.id;
    setState((prev) => {
      const target = prev.purchases.find((p) => p.id === purchaseId && p.businessId === tenantId);
      if (!target || target.status === 'received') return prev;
      const nextInventory = prev.inventory.map((inv) => {
        const match = (target.items || []).find((it) => it.inventoryId === inv.id);
        return match ? { ...inv, currentStock: Number(inv.currentStock) + Number(match.qty || 0) } : inv;
      });
      return {
        ...prev,
        purchases: prev.purchases.map((p) => (p.id === purchaseId ? { ...p, status: 'received' } : p)),
        inventory: nextInventory,
      };
    });

    syncToD1(() =>
      apiRequest(`/api/tenant/${encodeURIComponent(tenantId)}/purchases/${encodeURIComponent(purchaseId)}/receive`, {
        method: 'PATCH',
      })
    );
  };

  const value = {
    storageMode,
    syncError,
    tenants: state.tenants,
    currentTenant,
    currentRole: state.activeRole,
    orders,
    customers,
    suppliers,
    inventory,
    purchases,
    complaints,
    getOrderEstimatedHours,
    getDailyLoad,
    getAlerts,
    getMonthlyFinanceSummary,
    getOrderPhone,
    trackOrderByCode,
    switchTenant,
    switchRole,
    updateTenantSettings,
    addPromoVoucher,
    togglePromoVoucher,
    updatePromoVoucher,
    deletePromoVoucher,
    verifyActiveVendorSession,
    authenticateVendor,
    registerVendorWithAuthCode,
    resetVendorPasswordWithAuthCode,
    logoutVendorSession,
    registerVendorAccount,
    changeVendorAccountPassword,
    toggleVendorAccount,
    deleteVendorAccount,
    rotateOwnerAuthCode,
    resetDemoData,
    createCustomerOrder,
    uploadPaymentProof,
    verifyOrderPayment,
    markOrderExpired,
    updateOrderStatus,
    rescheduleOrder,
    addCustomer,
    createComplaint,
    resolveComplaint,
    addSupplier,
    addInventoryItem,
    adjustStockManual,
    createPurchase,
    markPurchaseReceived,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore harus dipakai di dalam StoreProvider.');
  return ctx;
}
