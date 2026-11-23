import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialSeedData, PRODUCT_TIME_ESTIMATES } from '../data/seedData';

const STORAGE_KEY = 'cakevelys_saas_state_v1';
const StoreContext = createContext(null);

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSeedData();
    const parsed = JSON.parse(raw);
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

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan jika browser memblokir localStorage
    }
  }, [state]);

  const currentTenant = useMemo(
    () => state.tenants.find((t) => t.id === state.activeTenantId) || state.tenants[0],
    [state.tenants, state.activeTenantId]
  );

  // Semua data disaring per businessId (simulasi isolasi Multi-Tenant SaaS / RLS Supabase)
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
    items.reduce((sum, item) => sum + (Number(item.estimatedHours) || estimateItemHours(item.category, item.complexity)), 0);

  const getDailyLoad = (dateStr) => {
    const activeOrders = orders.filter(
      (o) => o.deliveryDate === dateStr && o.paymentStatus !== 'expired'
    );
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
        title: `${pendingPay.length} pesanan belum dibayar (pantau batas waktu bayar)`,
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
        title: `${sameDayActive.length} pesanan Same-Day aktif hari ini`,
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
          title: `Beban jadwal ${d === today ? 'Hari Ini' : 'Besok (H-1)'} ${load.isFull ? 'PENUH' : 'PADAT'}`,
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

  const updateTenantSettings = (patch) => {
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => (t.id === currentTenant.id ? { ...t, ...patch } : t)),
    }));
  };

  const resetDemoData = () => {
    const fresh = createInitialSeedData();
    setState(fresh);
  };

  // === AKSI ANGGOTA 2 (Portal Pelanggan / Storefront) ===
  const createCustomerOrder = (payload) => {
    const orderNum = state.orders.filter((o) => o.businessId === currentTenant.id).length + 1;
    const prefix = currentTenant.slug === 'cakevelys' ? 'CV' : 'TM';
    const orderCode = `${prefix}-2026-${String(orderNum).padStart(3, '0')}`;
    const orderId = `ord-${Date.now()}`;

    let resolvedCustomerId = payload.customerId;
    let newCustomer = null;

    if (!resolvedCustomerId) {
      const existing = state.customers.find(
        (c) =>
          c.businessId === currentTenant.id &&
          c.instagramHandle.toLowerCase() === String(payload.customerInstagram || '').toLowerCase()
      );
      if (existing) {
        resolvedCustomerId = existing.id;
      } else {
        resolvedCustomerId = `cust-${Date.now()}`;
        newCustomer = {
          id: resolvedCustomerId,
          businessId: currentTenant.id,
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
    const total = basePrice + designFee + deliveryFee + addonsFee;

    const normalizedItems = (payload.items || []).map((item) => ({
      ...item,
      estimatedHours: Number(item.estimatedHours) || estimateItemHours(item.category, item.complexity),
    }));

    const newOrder = {
      id: orderId,
      orderCode,
      businessId: currentTenant.id,
      customerId: resolvedCustomerId,
      customerName: payload.customerName,
      customerInstagram: payload.customerInstagram || '-',
      deliveryDate: payload.deliveryDate,
      deliveryTime: payload.deliveryTime || '13:00',
      deliveryMethod: payload.deliveryMethod || 'Kurir Instant',
      isSameDay: payload.deliveryDate === todayIso(),
      items: normalizedItems,
      referenceImageUrl: payload.referenceImageUrl || '',
      pricing: { basePrice, designFee, deliveryFee, addonsFee, total },
      paymentStatus: 'pending_payment',
      paymentDeadline: payload.paymentDeadline || `${todayIso()} 23:59`,
      paymentProofName: '',
      orderStatus: 'unprocessed',
      rescheduleHistory: [],
      createdAt: new Date().toLocaleString('id-ID'),
    };

    setState((prev) => ({
      ...prev,
      customers: newCustomer ? [newCustomer, ...prev.customers] : prev.customers,
      orders: [newOrder, ...prev.orders],
    }));

    return newOrder;
  };

  const uploadPaymentProof = (orderId, proofName) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.businessId === currentTenant.id
          ? {
              ...o,
              paymentProofName: proofName || 'bukti-qris-unggah.jpg',
              paymentStatus: 'waiting_verification',
            }
          : o
      ),
    }));
  };

  const trackOrderByCode = (orderCode) => {
    const cleaned = String(orderCode || '').trim().toUpperCase();
    if (!cleaned) return null;
    return orders.find((o) => o.orderCode.toUpperCase() === cleaned) || null;
  };

  // === AKSI ANGGOTA 3 (Order Admin & CRM) ===
  const verifyOrderPayment = (orderId) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.businessId === currentTenant.id
          ? { ...o, paymentStatus: 'paid', verifiedAt: new Date().toLocaleString('id-ID') }
          : o
      ),
    }));
  };

  const markOrderExpired = (orderId) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.businessId === currentTenant.id && o.paymentStatus !== 'paid'
          ? { ...o, paymentStatus: 'expired' }
          : o
      ),
    }));
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.businessId === currentTenant.id ? { ...o, orderStatus: nextStatus } : o
      ),
    }));
  };

  const rescheduleOrder = (orderId, newDate, reason = '') => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId || o.businessId !== currentTenant.id) return o;
        return {
          ...o,
          deliveryDate: newDate,
          isSameDay: newDate === todayIso(),
          rescheduleHistory: [
            ...(o.rescheduleHistory || []),
            {
              fromDate: o.deliveryDate,
              toDate: newDate,
              reason,
              changedAt: new Date().toLocaleString('id-ID'),
            },
          ],
        };
      }),
    }));
  };

  const addCustomer = (payload) => {
    const newCust = {
      id: `cust-${Date.now()}`,
      businessId: currentTenant.id,
      name: payload.name,
      instagramHandle: payload.instagramHandle || '-',
      phone: payload.phone || '-',
      notes: payload.notes || '',
    };
    setState((prev) => ({ ...prev, customers: [newCust, ...prev.customers] }));
    return newCust;
  };

  const createComplaint = (payload) => {
    const newCmp = {
      id: `cmp-${Date.now()}`,
      businessId: currentTenant.id,
      orderId: payload.orderId,
      orderCode: payload.orderCode,
      customerId: payload.customerId,
      customerName: payload.customerName,
      category: payload.category,
      description: payload.description,
      resolutionType: payload.resolutionType, // 'remake' | 'refund_20'
      compensationAmount: Number(payload.compensationAmount) || 0,
      status: payload.status || 'open',
      createdAt: todayIso(),
    };
    setState((prev) => ({ ...prev, complaints: [newCmp, ...prev.complaints] }));
    return newCmp;
  };

  const resolveComplaint = (complaintId, patch = {}) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === complaintId && c.businessId === currentTenant.id ? { ...c, ...patch, status: 'resolved' } : c
      ),
    }));
  };

  // === AKSI ANGGOTA 4 (SCM & Keuangan) ===
  const addSupplier = (payload) => {
    const newSup = {
      id: `sup-${Date.now()}`,
      businessId: currentTenant.id,
      name: payload.name,
      channel: payload.channel || 'offline',
      leadTimeDays: Number(payload.leadTimeDays) || 0,
      isBackup: Boolean(payload.isBackup),
      contact: payload.contact || '-',
      notes: payload.notes || '',
    };
    setState((prev) => ({ ...prev, suppliers: [newSup, ...prev.suppliers] }));
    return newSup;
  };

  const addInventoryItem = (payload) => {
    const newItem = {
      id: `inv-${Date.now()}`,
      businessId: currentTenant.id,
      name: payload.name,
      unit: payload.unit || 'pcs',
      currentStock: Number(payload.currentStock) || 0,
      minThreshold: Number(payload.minThreshold) || 1,
      primarySupplierId: payload.primarySupplierId || '',
      backupSupplierId: payload.backupSupplierId || '',
    };
    setState((prev) => ({ ...prev, inventory: [newItem, ...prev.inventory] }));
    return newItem;
  };

  const adjustStockManual = (itemId, newQty) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) =>
        i.id === itemId && i.businessId === currentTenant.id
          ? { ...i, currentStock: Math.max(0, Number(newQty) || 0) }
          : i
      ),
    }));
  };

  const createPurchase = (payload) => {
    const newPur = {
      id: `pur-${Date.now()}`,
      businessId: currentTenant.id,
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
    return newPur;
  };

  const markPurchaseReceived = (purchaseId) => {
    setState((prev) => {
      const target = prev.purchases.find((p) => p.id === purchaseId && p.businessId === currentTenant.id);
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
  };

  const value = {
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
    trackOrderByCode,
    switchTenant,
    switchRole,
    updateTenantSettings,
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
