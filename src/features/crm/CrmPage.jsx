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
import { isBentoVariant } from '../../utils/uiVariant';
import AnimatedNumber from '../../components/AnimatedNumber';
import SegmentedControl from '../../components/SegmentedControl';

export default function CrmPage({ onNavigate, navContext, onClearNavContext }) {
  const {
    currentTenant,
    customers,
    orders,
    complaints,
    addCustomer,
    createComplaint,
    resolveComplaint,
  } = useStore();

  const isBentoAdmin = isBentoVariant();
  const [crmTab, setCrmTab] = useState('directory');
  const [query, setQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
  const [complaintDialogOpen, setComplaintDialogOpen] = useState(false);
  const [complaintCustomerId, setComplaintCustomerId] = useState('');
  const [complaintOrderId, setComplaintOrderId] = useState('');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!navContext) return;
    if (navContext.customerId) {
      setSelectedCustomerId(navContext.customerId);
    }
    if (navContext.openComplaintForm) {
      setCrmTab('complaints');
      setComplaintCustomerId(navContext.customerId || '');
      setComplaintOrderId(navContext.orderId || '');
      setComplaintDialogOpen(true);
    } else if (navContext.orderCode) {
      setCrmTab('complaints');
      window.setTimeout(() => {
        document.getElementById('daftar-komplain')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
    onClearNavContext?.();
  }, [navContext, onClearNavContext]);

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
    setComplaintOrderId('');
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
    <div className={`stack-md ${isBentoAdmin ? 'cb-admin-page' : ''}`.trim()}>
      <PageHeader
        title={isBentoAdmin ? 'Pelanggan' : 'Pelanggan & Komplain Produksi'}
        subtitle={
          isBentoAdmin
            ? 'Direktori pelanggan & tindak lanjut komplain'
            : `Riwayat belanja dan penanganan komplain untuk ${currentTenant.name}.`
        }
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

      {!isBentoAdmin && (
        <AlertBanner
          tone="info"
          title="Terhubung langsung dengan halaman Komplain Pelanggan & menu Pesanan"
          description="Laporan kendala yang dikirim pelanggan dari menu Komplain di website otomatis masuk ke daftar di bawah. Penyelesaian Buat Ulang atau Refund 20% langsung terhubung ke Pesanan & QRIS serta Keuangan."
        />
      )}

      <div className={isBentoAdmin ? 'cb-admin-grid' : 'grid-4'}>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label={isBentoAdmin ? 'Pelanggan' : 'Total Pelanggan'}
            value={stats.customers}
            hint={isBentoAdmin ? undefined : 'Tercatat di sistem'}
            icon={isBentoAdmin ? undefined : <Users size={17} />}
          />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label={isBentoAdmin ? 'Order Lunas' : 'Pesanan Lunas'}
            value={stats.paidOrders}
            hint={isBentoAdmin ? undefined : 'Riwayat belanja aktif'}
            icon={isBentoAdmin ? undefined : <ShoppingBag size={17} />}
          />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label={isBentoAdmin ? 'Total Belanja' : 'Total Penjualan'}
            value={<AnimatedNumber value={stats.spending} format={formatRupiah} />}
            hint={isBentoAdmin ? undefined : 'Dari pesanan Lunas'}
            icon={isBentoAdmin ? undefined : <Wallet size={17} />}
          />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label={isBentoAdmin ? 'Komplain Aktif' : 'Komplain Terbuka'}
            value={stats.openComplaints}
            hint={isBentoAdmin ? undefined : 'Perlu ditindaklanjuti'}
            icon={isBentoAdmin ? undefined : <MessageSquareWarning size={17} />}
          />
        </div>
      </div>

      {isBentoAdmin && (
        <div className="cb-segmented-wrap">
          <SegmentedControl
            ariaLabel="Tampilan pelanggan dan komplain"
            value={crmTab}
            onChange={setCrmTab}
            options={[
              { id: 'directory', label: `Direktori Pelanggan (${customers.length})` },
              { id: 'complaints', label: `Komplain (${complaints.length})` },
            ]}
          />
        </div>
      )}

      {(!isBentoAdmin || crmTab === 'directory') && (
        <div key="crm-directory" className={isBentoAdmin ? 'cb-admin-grid cb-tab-panel' : 'grid-2'}>
          <div className={isBentoAdmin ? 'cb-admin-span-5' : undefined}>
            <CustomerList
              customers={customers}
              orders={orders}
              query={query}
              onQueryChange={setQuery}
              selectedId={selectedCustomerId}
              onSelect={setSelectedCustomerId}
              onAdd={() => setCustomerDialogOpen(true)}
            />
          </div>
          <div className={isBentoAdmin ? 'cb-admin-span-7' : undefined}>
            <CustomerDetail
              customer={selectedCustomer}
              orders={orders}
              complaints={complaints}
              onComplain={handleOpenComplaint}
            />
          </div>
        </div>
      )}

      {(!isBentoAdmin || crmTab === 'directory') && customers.length === 0 && (
        <div className="card">
          <EmptyState
            title="Belum ada pelanggan"
            description="Tambahkan pelanggan pertama untuk mulai mencatat riwayat belanja dan komplain."
            action={<Button onClick={() => setCustomerDialogOpen(true)}>Tambah Pelanggan</Button>}
          />
        </div>
      )}

      {(!isBentoAdmin || crmTab === 'complaints') && (
        <div key="crm-complaints" id="daftar-komplain" className={isBentoAdmin ? 'cb-tab-panel' : undefined}>
          <ComplaintList
            complaints={complaints}
            minimal={isBentoAdmin}
            onResolve={handleResolveComplaint}
            onViewOrder={(orderCode) => onNavigate?.('orders-admin', { orderCode })}
          />
        </div>
      )}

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
        initialOrderId={complaintOrderId}
        onClose={() => setComplaintDialogOpen(false)}
        onSubmit={handleCreateComplaint}
      />
    </div>
  );
}
