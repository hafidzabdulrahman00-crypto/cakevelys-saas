import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquareWarning, ShoppingBag, Users, Wallet } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  AlertBanner,
  Button,
  EmptyState,
  PageHeader,
  StatCard,
  formatRupiah,
} from '../../components/ui';
import CustomerDetail from './components/CustomerDetail';
import CustomerFormDialog from './components/CustomerFormDialog';
import CustomerList from './components/CustomerList';
import ComplaintFormDialog from './components/ComplaintFormDialog';
import ComplaintList from './components/ComplaintList';

export default function CrmPage() {
  const {
    currentTenant,
    customers,
    orders,
    complaints,
    addCustomer,
    createComplaint,
    resolveComplaint,
  } = useStore();

  const [query, setQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
  const [complaintDialogOpen, setComplaintDialogOpen] = useState(false);
  const [complaintCustomerId, setComplaintCustomerId] = useState('');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (customers.length === 0) {
      setSelectedCustomerId('');
      return;
    }
    if (!customers.some((customer) => customer.id === selectedCustomerId)) {
      setSelectedCustomerId(customers[0].id);
    }
  }, [customers, selectedCustomerId]);

  const selectedCustomer = useMemo(
    () => customers.find((customer) => customer.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );

  const stats = useMemo(() => {
    const paidOrders = orders.filter((order) => order.paymentStatus === 'paid');
    return {
      customers: customers.length,
      paidOrders: paidOrders.length,
      spending: paidOrders.reduce((sum, order) => sum + (Number(order.pricing?.total) || 0), 0),
      openComplaints: complaints.filter((complaint) => complaint.status === 'open').length,
    };
  }, [customers, orders, complaints]);

  const notify = (title, description, tone = 'success') => setNotice({ title, description, tone });

  const handleAddCustomer = (payload) => {
    const created = addCustomer(payload);
    setCustomerDialogOpen(false);
    setSelectedCustomerId(created.id);
    setQuery('');
    notify('Pelanggan tersimpan', `${created.name} beserta catatan preferensi/alergi berhasil ditambahkan.`);
  };

  const handleOpenComplaint = (customer) => {
    setComplaintCustomerId(customer?.id || selectedCustomerId || '');
    setComplaintDialogOpen(true);
  };

  const handleCreateComplaint = (payload) => {
    const created = createComplaint(payload);
    setComplaintDialogOpen(false);
    notify(
      'Komplain tercatat',
      `${created.orderCode} menempel pada ID pesanan ${created.orderId}. ${
        payload.resolutionType === 'refund_20' ? `Kompensasi ${formatRupiah(created.compensationAmount)} akan masuk rekap keuangan.` : 'Penyelesaian: buat ulang produk.'
      }`
    );
  };

  const handleResolveComplaint = (complaintId, note) => {
    const target = complaints.find((complaint) => complaint.id === complaintId);
    if (!target || target.status === 'resolved') return;

    // Patch hanya memakai field yang sudah ada di skema StoreContext.
    const patch = { status: 'resolved' };
    if (note.trim()) {
      patch.description = `${target.description}\n\n[Tindak lanjut: ${note.trim()}]`;
    }

    resolveComplaint(complaintId, patch);
    notify('Komplain ditutup', `Kasus ${target.orderCode || target.id} telah ditandai selesai.`);
  };

  return (
    <div className="stack-md">
      <PageHeader
        title="CRM — Pelanggan & Komplain Produksi"
        subtitle={`Riwayat belanja dan penanganan komplain untuk ${currentTenant.name}.`}
        module="CRM • Anggota 3"
        actions={
          <>
            <Button size="sm" variant="secondary" onClick={() => handleOpenComplaint(selectedCustomer)}>
              <MessageSquareWarning size={14} /> Buat Komplain
            </Button>
            <Button size="sm" onClick={() => setCustomerDialogOpen(true)}>
              <Users size={14} /> Tambah Pelanggan
            </Button>
          </>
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

      <AlertBanner
        tone="warning"
        title="Pemisahan Alur: Pembatalan vs Komplain"
        description="Pelanggan tidak memiliki tombol Cancel/Refund untuk pesanan lunas. Komplain kesalahan produksi dicatat di sini dengan opsi Buat Ulang atau Refund 20%."
      />

      <div className="grid-4">
        <StatCard label="Total Pelanggan" value={stats.customers} hint="Data fiktif simulasi" icon={<Users size={17} />} />
        <StatCard label="Pesanan Lunas" value={stats.paidOrders} hint="Riwayat belanja aktif" icon={<ShoppingBag size={17} />} />
        <StatCard
          label="Total Penjualan"
          value={formatRupiah(stats.spending)}
          hint="Dari pesanan Lunas"
          icon={<Wallet size={17} />}
        />
        <StatCard
          label="Komplain Terbuka"
          value={stats.openComplaints}
          hint="Perlu ditindaklanjuti"
          icon={<MessageSquareWarning size={17} />}
        />
      </div>

      <div className="grid-2">
        <CustomerList
          customers={customers}
          orders={orders}
          query={query}
          onQueryChange={setQuery}
          selectedId={selectedCustomerId}
          onSelect={setSelectedCustomerId}
          onAdd={() => setCustomerDialogOpen(true)}
        />
        <CustomerDetail
          customer={selectedCustomer}
          orders={orders}
          complaints={complaints}
          onComplain={handleOpenComplaint}
        />
      </div>

      {customers.length === 0 && (
        <div className="card">
          <EmptyState
            title="Belum ada pelanggan"
            description="Tambahkan pelanggan simulasi pertama untuk mulai mencatat riwayat belanja dan komplain."
            action={<Button onClick={() => setCustomerDialogOpen(true)}>Tambah Pelanggan</Button>}
          />
        </div>
      )}

      <ComplaintList complaints={complaints} onResolve={handleResolveComplaint} />

      <CustomerFormDialog
        open={customerDialogOpen}
        onClose={() => setCustomerDialogOpen(false)}
        onSubmit={handleAddCustomer}
      />
      <ComplaintFormDialog
        open={complaintDialogOpen}
        orders={orders}
        customers={customers}
        initialCustomerId={complaintCustomerId}
        onClose={() => setComplaintDialogOpen(false)}
        onSubmit={handleCreateComplaint}
      />
    </div>
  );
}
