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

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActivePage} />;
      case 'settings':
        return <SettingsPage />;
      case 'storefront':
        return <StorefrontPage onBackToAdmin={() => setActivePage('dashboard')} />;
      case 'orders-admin':
        return <OrdersAdminPage />;
      case 'crm':
        return <CrmPage />;
      case 'scm':
        return <ScmPage />;
      case 'finance':
        return <FinancePage />;
      default:
        return <DashboardPage onNavigate={setActivePage} />;
    }
  };

  return (
    <StoreProvider>
      {activePage === 'storefront' ? (
        renderPage()
      ) : (
        <Layout activePage={activePage} onNavigate={setActivePage}>
          {renderPage()}
        </Layout>
      )}
    </StoreProvider>
  );
}
