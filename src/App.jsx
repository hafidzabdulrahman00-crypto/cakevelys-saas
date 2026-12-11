import React, { useEffect, useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import Layout from './components/Layout';
import DashboardPage from './features/dashboard/DashboardPage';
import SettingsPage from './features/settings/SettingsPage';
import StorefrontPage from './features/storefront/StorefrontPage';
import OrdersAdminPage from './features/orders-admin/OrdersAdminPage';
import CrmPage from './features/crm/CrmPage';
import ScmPage from './features/scm/ScmPage';
import FinancePage from './features/finance/FinancePage';
import VouchersAdminPage from './features/vouchers/VouchersAdminPage';
import VendorAuthGate from './features/auth/VendorAuthGate';
import { clearVendorSession, loadVendorSession, saveVendorSession } from './utils/vendorAuth';

const ADMIN_PAGE_ORDER = ['dashboard', 'orders-admin', 'crm', 'vouchers', 'scm', 'finance', 'settings'];
const OWNER_ONLY_PAGES = new Set(['finance', 'settings']);

function AppRouter() {
  const {
    storageMode,
    currentRole,
    switchTenant,
    switchRole,
    verifyActiveVendorSession,
    logoutVendorSession,
  } = useStore();
  const [vendorSession, setVendorSession] = useState(loadVendorSession);
  const [activePage, setActivePage] = useState(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#admin') {
      return 'dashboard';
    }
    return 'storefront';
  });
  const [pageDirection, setPageDirection] = useState('forward');
  const [navContext, setNavContext] = useState(null);

  useEffect(() => {
    if (!vendorSession) return;
    if (vendorSession.businessId) switchTenant(vendorSession.businessId);
    if (vendorSession.role) switchRole(vendorSession.role);
  }, [vendorSession]);

  useEffect(() => {
    const onUnauthorized = () => {
      clearVendorSession();
      setVendorSession(null);
    };
    window.addEventListener('cv-vendor-unauthorized', onUnauthorized);
    return () => window.removeEventListener('cv-vendor-unauthorized', onUnauthorized);
  }, []);

  useEffect(() => {
    if (storageMode !== 'd1' || !vendorSession?.token) return undefined;
    let active = true;
    verifyActiveVendorSession().then((verified) => {
      if (!active) return;
      if (!verified) {
        clearVendorSession();
        setVendorSession(null);
        return;
      }
      if (
        verified.role !== vendorSession.role ||
        verified.displayName !== vendorSession.displayName ||
        verified.businessId !== vendorSession.businessId
      ) {
        saveVendorSession(verified);
        setVendorSession(verified);
      }
    });
    return () => {
      active = false;
    };
  }, [storageMode, vendorSession?.token]);

  const handleVendorAuthenticated = (session) => {
    saveVendorSession(session);
    setVendorSession(session);
    if (session?.businessId) switchTenant(session.businessId);
    if (session?.role) switchRole(session.role);
  };

  const handleVendorLogout = async () => {
    await logoutVendorSession();
    setVendorSession(null);
  };

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setActivePage((prev) => (prev === 'storefront' ? 'dashboard' : prev));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (currentRole === 'admin' && OWNER_ONLY_PAGES.has(activePage)) {
      setActivePage('dashboard');
    }
  }, [currentRole, activePage]);

  const handleNavigate = (nextPage, context = null) => {
    if (currentRole === 'admin' && OWNER_ONLY_PAGES.has(nextPage)) {
      return;
    }
    if (context) {
      setNavContext(context);
    }
    if (nextPage === activePage) return;

    const isShellSwitch = nextPage === 'storefront' || activePage === 'storefront';
    if (!isShellSwitch) {
      const prevIdx = ADMIN_PAGE_ORDER.indexOf(activePage);
      const nextIdx = ADMIN_PAGE_ORDER.indexOf(nextPage);
      if (prevIdx !== -1 && nextIdx !== -1) {
        setPageDirection(nextIdx >= prevIdx ? 'forward' : 'backward');
      } else {
        setPageDirection('forward');
      }
    }

    const commitNavigation = () => {
      if (typeof window !== 'undefined') {
        if (nextPage === 'storefront' && window.location.hash === '#admin') {
          window.history.replaceState(null, '', '#home');
        } else if (nextPage !== 'storefront' && window.location.hash !== '#admin') {
          window.history.replaceState(null, '', '#admin');
        }
        if (isShellSwitch) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }
      setActivePage(nextPage);
    };

    const canUseViewTransition =
      isShellSwitch &&
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (canUseViewTransition) {
      document.startViewTransition(() => {
        commitNavigation();
      });
    } else {
      commitNavigation();
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'settings':
        return <SettingsPage vendorSession={vendorSession} />;
      case 'vouchers':
        return <VouchersAdminPage />;
      case 'storefront':
        return <StorefrontPage onOpenVendorPortal={() => handleNavigate('dashboard')} />;
      case 'orders-admin':
        return (
          <OrdersAdminPage
            onNavigate={handleNavigate}
            navContext={navContext}
            onClearNavContext={() => setNavContext(null)}
          />
        );
      case 'crm':
        return (
          <CrmPage
            onNavigate={handleNavigate}
            navContext={navContext}
            onClearNavContext={() => setNavContext(null)}
          />
        );
      case 'scm':
        return <ScmPage />;
      case 'finance':
        return <FinancePage />;
      default:
        return <StorefrontPage onOpenVendorPortal={() => handleNavigate('dashboard')} />;
    }
  };

  if (activePage === 'storefront') {
    return renderPage();
  }

  if (!vendorSession) {
    return (
      <VendorAuthGate
        onAuthenticated={handleVendorAuthenticated}
        onBackToStore={() => handleNavigate('storefront')}
      />
    );
  }

  return (
    <Layout
      activePage={activePage}
      pageDirection={pageDirection}
      vendorSession={vendorSession}
      onVendorLogout={handleVendorLogout}
      onNavigate={handleNavigate}
    >
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
