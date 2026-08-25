import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, ProductVariant, Customer, Order, Coupon, CartItem, Currency, StorefrontPage } from '../../types';

interface StorefrontContextType {
  page: StorefrontPage;
  setPage: (page: StorefrontPage) => void;
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedProductSlug: string | null;
  setSelectedProductSlug: (slug: string | null) => void;
  selectedOrder: Order | null;
  setSelectedOrder: (order: Order | null) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  usdToPkrRate: number;
  formatPrice: (amountInUsd: number) => string;
  cart: CartItem[];
  addToCart: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  updateCartQty: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  cartSubtotalUsd: number;
  cartTotalCount: number;
  appliedCoupon: Coupon | null;
  couponDiscountUsd: number;
  applyCoupon: (coupon: Coupon, discountUsd: number) => void;
  removeCoupon: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  customer: Customer | null;
  loginCustomer: (cust: Customer) => void;
  logoutCustomer: () => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  navigateToProduct: (slugOrId: string) => void;
  navigateToCategory: (category: string) => void;
  navigateToShop: (filterCategory?: string) => void;
  onSwitchToAdmin: () => void;
}

const StorefrontContext = createContext<StorefrontContextType | undefined>(undefined);

export const StorefrontProvider: React.FC<{
  children: React.ReactNode;
  onSwitchToAdmin: () => void;
  products: Product[];
}> = ({ children, onSwitchToAdmin, products }) => {
  const [page, setPage] = useState<StorefrontPage>('home');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProductSlug, setSelectedProductSlug] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [currency, setCurrency] = useState<Currency>(() => {
    return (localStorage.getItem('pb_currency') as Currency) || 'PKR';
  });
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponDiscountUsd, setCouponDiscountUsd] = useState<number>(0);

  const currencyRates: Record<Currency, number> = { PKR: 280, USD: 1, AED: 3.6725, GBP: 0.79 };
  const usdToPkrRate = currencyRates.PKR;

  // Cart state with localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('pb_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Wishlist state with localStorage
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('pb_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Customer state with localStorage
  const [customer, setCustomer] = useState<Customer | null>(() => {
    try {
      const saved = localStorage.getItem('pb_customer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    localStorage.setItem('pb_currency', currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('pb_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('pb_wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  useEffect(() => {
    if (customer) {
      localStorage.setItem('pb_customer', JSON.stringify(customer));
    } else {
      localStorage.removeItem('pb_customer');
    }
  }, [customer]);

  const formatPrice = (amountInUsd: number) => {
    const amount = amountInUsd * currencyRates[currency];
    const symbols: Record<Currency, string> = { PKR: 'Rs ', USD: '$', AED: 'AED ', GBP: '£' };
    return `${symbols[currency]}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const addToCart = (product: Product, variant?: ProductVariant, quantity = 1) => {
    const selectedVariant = variant || product.variants?.[0];
    const unitPrice = selectedVariant?.salePrice || selectedVariant?.price || product.salePrice || product.price;
    const variantId = selectedVariant?.id || 'std';
    const variantName = selectedVariant?.name || 'Standard';
    const duration = selectedVariant?.duration || 'Standard';
    const maxStock = selectedVariant?.stock ?? product.stock;

    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.productId === product.id && item.variantId === variantId);
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = Math.min(updated[existingIndex].quantity + quantity, maxStock > 0 ? maxStock : 999);
        updated[existingIndex] = { ...updated[existingIndex], quantity: newQty };
        return updated;
      } else {
        const newItem: CartItem = {
          productId: product.id,
          productTitle: product.title,
          productSlug: product.slug,
          productImage: product.images?.[0] || 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=400',
          variantId,
          variantName,
          duration,
          price: unitPrice,
          salePrice: selectedVariant?.salePrice || product.salePrice,
          quantity: Math.min(quantity, maxStock > 0 ? maxStock : 999),
          sku: selectedVariant?.sku || product.sku,
          isDigital: product.isDigital,
          maxStock,
        };
        return [...prev, newItem];
      }
    });

    setIsCartDrawerOpen(true);
  };

  const updateCartQty = (productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setCart(prev =>
      prev.map(item => {
        if (item.productId === productId && item.variantId === variantId) {
          const clamped = Math.min(quantity, item.maxStock > 0 ? item.maxStock : 999);
          return { ...item, quantity: clamped };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setCart(prev => prev.filter(item => !(item.productId === productId && item.variantId === variantId)));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    setCouponDiscountUsd(0);
  };

  const applyCoupon = (coupon: Coupon, discountUsd: number) => {
    setAppliedCoupon(coupon);
    setCouponDiscountUsd(discountUsd);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscountUsd(0);
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const isInWishlist = (productId: string) => wishlistIds.includes(productId);

  const loginCustomer = (cust: Customer) => {
    setCustomer(cust);
    setIsAuthModalOpen(false);
  };

  const logoutCustomer = () => {
    setCustomer(null);
  };

  const cartSubtotalUsd = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartTotalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navigateToProduct = (slugOrId: string) => {
    const prod = products.find(p => p.slug === slugOrId || p.id === slugOrId);
    if (prod) {
      setSelectedProductSlug(prod.slug);
      setPage('product_detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToCategory = (category: string) => {
    setActiveCategory(category);
    setPage('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToShop = (filterCategory?: string) => {
    if (filterCategory) setActiveCategory(filterCategory);
    setPage('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <StorefrontContext.Provider
      value={{
        page,
        setPage,
        activeCategory,
        setActiveCategory,
        searchQuery,
        setSearchQuery,
        selectedProductSlug,
        setSelectedProductSlug,
        selectedOrder,
        setSelectedOrder,
        currency,
        setCurrency,
        usdToPkrRate,
        formatPrice,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartSubtotalUsd,
        cartTotalCount,
        appliedCoupon,
        couponDiscountUsd,
        applyCoupon,
        removeCoupon,
        wishlistIds,
        toggleWishlist,
        isInWishlist,
        customer,
        loginCustomer,
        logoutCustomer,
        quickViewProduct,
        setQuickViewProduct,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        navigateToProduct,
        navigateToCategory,
        navigateToShop,
        onSwitchToAdmin,
      }}
    >
      {children}
    </StorefrontContext.Provider>
  );
};

export const useStorefront = () => {
  const context = useContext(StorefrontContext);
  if (!context) {
    throw new Error('useStorefront must be used within a StorefrontProvider');
  }
  return context;
};
