import React from 'react';
import { BagDrawer } from './components/BagDrawer';
import { BackofficeView } from './components/BackofficeView';
import { CheckoutView } from './components/CheckoutView';
import { ProductDetailView } from './components/ProductDetailView';
import { StorefrontView } from './components/StorefrontView';
import { StoreProvider, useStore } from './context/StoreContext';

const AppRouter: React.FC = () => {
  const { view } = useStore();

  return (
    <>
      {view === 'storefront' && <StorefrontView />}
      {view === 'product-detail' && <ProductDetailView />}
      {view === 'checkout' && <CheckoutView />}
      {view === 'backoffice' && <BackofficeView />}
      <BagDrawer />
    </>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
