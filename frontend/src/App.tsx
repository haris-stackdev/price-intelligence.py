import { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import SearchPage from './pages/SearchPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import HistoryPage from './pages/HistoryPage';
import AlertsPage from './pages/AlertsPage';
import StoresPage from './pages/StoresPage';

type Page = 'dashboard' | 'search' | 'products' | 'product-detail' | 'history' | 'alerts' | 'stores';

export default function App() {
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

  const handleSelectProduct = (id: number) => {
    setSelectedProductId(id);
    setActivePage('product-detail');
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <DashboardPage />;
      case 'search': return <SearchPage />;
      case 'products': return <ProductsPage onSelectProduct={handleSelectProduct} />;
      case 'product-detail':
        return selectedProductId ? (
          <ProductDetailPage
            productId={selectedProductId}
            onBack={() => setActivePage('products')}
          />
        ) : null;
      case 'history': return <HistoryPage />;
      case 'alerts': return <AlertsPage />;
      case 'stores': return <StoresPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar
        activePage={activePage === 'product-detail' ? 'products' : activePage}
        setActivePage={(p) => setActivePage(p as Page)}
      />
      <main className="ml-60 min-h-screen">
        <div className="max-w-6xl mx-auto px-8 py-8">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
