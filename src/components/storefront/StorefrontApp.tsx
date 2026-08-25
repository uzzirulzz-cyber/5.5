import React from 'react';
import { StorefrontProvider, useStorefront } from './StorefrontContext';
import { StorefrontHeader } from './StorefrontHeader';
import { StorefrontFooter } from './StorefrontFooter';
import { StorefrontCartDrawer } from './StorefrontCartDrawer';
import { StorefrontQuickViewModal } from './StorefrontQuickViewModal';
import { StorefrontAuthModal } from './StorefrontAuthModal';
import { StorefrontHomeView } from './views/StorefrontHomeView';
import { StorefrontShopView } from './views/StorefrontShopView';
import { StorefrontProductDetailView } from './views/StorefrontProductDetailView';
import { StorefrontCartView } from './views/StorefrontCartView';
import { StorefrontCheckoutView } from './views/StorefrontCheckoutView';
import { StorefrontOrderConfirmationView } from './views/StorefrontOrderConfirmationView';
import { StorefrontAccountView } from './views/StorefrontAccountView';
import { StorefrontOrderTrackingView } from './views/StorefrontOrderTrackingView';
import { StorefrontSupportView } from './views/StorefrontSupportView';
import { StorefrontProductCard } from './StorefrontProductCard';
import { Product, CMSConfig } from '../../types';
import { Heart, Sparkles, Flame } from 'lucide-react';

interface StorefrontAppProps {
  products: Product[];
  cmsConfig?: CMSConfig;
  onSwitchToAdmin: () => void;
}

const StorefrontMainRouter: React.FC<{
  products: Product[];
  cmsConfig?: CMSConfig;
}> = ({ products, cmsConfig }) => {
  const { page, setPage, wishlistIds } = useStorefront();

  const renderContent = () => {
    switch (page) {
      case 'home':
        return <StorefrontHomeView products={products} cmsConfig={cmsConfig} />;
      case 'shop':
        return <StorefrontShopView products={products} />;
      case 'product_detail':
        return <StorefrontProductDetailView products={products} />;
      case 'cart':
        return <StorefrontCartView />;
      case 'checkout':
        return <StorefrontCheckoutView />;
      case 'order_confirmation':
        return <StorefrontOrderConfirmationView />;
      case 'account':
        return <StorefrontAccountView />;
      case 'tracking':
        return <StorefrontOrderTrackingView />;
      case 'support':
        return <StorefrontSupportView />;
      case 'wishlist': {
        const wishlistProducts = products.filter(p => wishlistIds.includes(p.id));
        return (
          <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
                  <Heart className="w-5 h-5 fill-red-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-white">Your Saved Wishlist</h1>
                  <p className="text-xs text-slate-400">{wishlistProducts.length} items saved for quick checkout</p>
                </div>
              </div>
            </div>
            {wishlistProducts.length === 0 ? (
              <div className="p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-3">
                <Heart className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-white font-bold text-sm">Your wishlist is empty</p>
                <button onClick={() => setPage('shop')} className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl">
                  Discover Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {wishlistProducts.map(p => (
                  <StorefrontProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        );
      }
      case 'deals': {
        const dealProducts = products.filter(p => (p.salePrice && p.salePrice < p.price) || p.category === 'Smart Projectors');
        return (
          <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
              <div className="p-2.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
                <Flame className="w-5 h-5 fill-red-400" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">Flash Deals & Limited-Time Discounts</h1>
                <p className="text-xs text-slate-400">Exclusive coupon pricing and high-margin hardware offers</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {dealProducts.map(p => (
                <StorefrontProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        );
      }
      default:
        return <StorefrontHomeView products={products} cmsConfig={cmsConfig} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050811] text-slate-100 font-sans selection:bg-blue-600 selection:text-white">
      <StorefrontHeader products={products} cmsConfig={cmsConfig} />
      <main className="flex-1">
        {renderContent()}
      </main>
      <StorefrontFooter cmsConfig={cmsConfig} />
      <StorefrontCartDrawer />
      <StorefrontQuickViewModal />
      <StorefrontAuthModal />
    </div>
  );
};

export const StorefrontApp: React.FC<StorefrontAppProps> = ({
  products,
  cmsConfig,
  onSwitchToAdmin,
}) => {
  return (
    <StorefrontProvider onSwitchToAdmin={onSwitchToAdmin} products={products}>
      <StorefrontMainRouter products={products} cmsConfig={cmsConfig} />
    </StorefrontProvider>
  );
};
