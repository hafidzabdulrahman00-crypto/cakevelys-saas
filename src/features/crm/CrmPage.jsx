import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { PageHeader, Badge } from '../../components/ui';
import CustomerList from './CustomerList';
import ComplaintModule from './ComplaintModule';
import CustomerFormModal from './CustomerFormModal';
import ComplaintFormModal from './ComplaintFormModal';

/**
 * WILAYAH EKSKLUSIF ANGGOTA 3 (Branch: feat/orders-crm)
 * Folder: src/features/crm/
 *
 * Mengelola Database Pelanggan, Riwayat Belanja Otomatis, dan Penanganan Komplain Kesalahan Produksi.
 */
export default function CrmPage({ initialTab = 'customers', preselectedOrder = null }) {
  const {
    currentTenant,
    customers,
    orders,
    complaints,
    addCustomer,
    createComplaint,
    resolveComplaint,
  } = useStore();

  const [activeTab, setActiveTab] = useState(initialTab); // 'customers' | 'complaints'
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(Boolean(preselectedOrder));

  const openComplaintsCount = complaints.filter((c) => c.status === 'open').length;

  return (
    <div className="stack-md">
      <PageHeader
        title="CRM — Data Pelanggan & Komplain Produksi"
        subtitle={`Database pelanggan, preferensi & alergi, riwayat transaksi, serta penanganan komplain produksi ${currentTenant.name}.`}
        module="CRM • Wilayah Anggota 3"
      />

      {/* Navigasi Tab CRM */}
      <div
        style={{
          display: 'flex',
          gap: 10,
          borderBottom: '2px solid var(--border-soft)',
          paddingBottom: 4,
          overflowX: 'auto',
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('customers')}
          style={{
            background: 'none',
            border: 'none',
            padding: '10px 16px',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'inherit',
            color: activeTab === 'customers' ? 'var(--primary)' : 'var(--cocoa-soft)',
            borderBottom: activeTab === 'customers' ? '3px solid var(--primary)' : '3px solid transparent',
            marginBottom: -6,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span>👥 Database Pelanggan ({customers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('complaints')}
          style={{
            background: 'none',
            border: 'none',
            padding: '10px 16px',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'inherit',
            color: activeTab === 'complaints' ? 'var(--primary)' : 'var(--cocoa-soft)',
            borderBottom: activeTab === 'complaints' ? '3px solid var(--primary)' : '3px solid transparent',
            marginBottom: -6,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span>⚠️ Komplain Kesalahan Produksi</span>
          {openComplaintsCount > 0 ? (
            <Badge tone="danger">{openComplaintsCount} Open</Badge>
          ) : (
            <Badge tone="neutral">{complaints.length}</Badge>
          )}
        </button>
      </div>

      {/* Konten Tab Aktif */}
      {activeTab === 'customers' ? (
        <CustomerList
          customers={customers}
          orders={orders}
          onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
        />
      ) : (
        <ComplaintModule
          complaints={complaints}
          onResolveComplaint={resolveComplaint}
          onOpenCreateModal={() => setIsComplaintModalOpen(true)}
        />
      )}

      {/* Modal Tambah Pelanggan / Catatan Alergi */}
      <CustomerFormModal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
        onAddCustomer={addCustomer}
      />

      {/* Modal Formulir Komplain Produksi */}
      <ComplaintFormModal
        isOpen={isComplaintModalOpen}
        onClose={() => setIsComplaintModalOpen(false)}
        orders={orders}
        onCreateComplaint={createComplaint}
        initialOrder={preselectedOrder}
      />
    </div>
  );
}
