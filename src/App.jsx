import React, { useState } from 'react';
import { StoreProvider } from './context/StoreContext';
import Layout from './components/Layout';
import DashboardPage from './features/dashboard/DashboardPage';
import SettingsPage from './features/settings/SettingsPage';
import StorefrontPage from './features/storefront/StorefrontPage';
import OrdersAdminPage from './features/orders-admin/OrdersAdminPage';
import CrmPage from './features/crm/CrmPage';
import ScmPage from './features/scm/ScmPage';
import FinancePage from './features/finance/FinancePage';

const ADMIN_PAGE_ORDER = ['dashboard', 'orders-admin', 'crm', 'scm', 'finance', 'settings'];

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [pageDirection, setPageDirection] = useState('forward');

  const handleNavigate = (nextPage) => {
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
      if (isShellSwitch && typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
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
        return <SettingsPage />;
      case 'storefront':
        return <StorefrontPage onBackToAdmin={() => handleNavigate('dashboard')} />;
      case 'orders-admin':
        return <OrdersAdminPage />;
      case 'crm':
        return <CrmPage />;
      case 'scm':
        return <ScmPage />;
      case 'finance':
        return <FinancePage />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <StoreProvider>
      {activePage === 'storefront' ? (
        renderPage()
      ) : (
        <Layout activePage={activePage} pageDirection={pageDirection} onNavigate={handleNavigate}>
          {renderPage()}
        </Layout>
      )}
    </StoreProvider>
  );
}
