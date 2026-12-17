import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Heart, Search, ShoppingBag } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { authFetch } from '../lib/authClient';
import { SHOP_CATEGORIES, type StoreProduct } from '../data/catalog';

export const ShopPage: React.FC<{ productSlug?: string; navigate: (path: string) => void }> = ({
  productSlug,
  navigate,
}) => {
  const {
    isAuthenticated,
    isProfileComplete,
    openAuthModal,
    refreshUserDoc,
    refreshCatalog,
    products,
    setProducts,
    cart,
    addToCart,
    clearCart,
    settings,
    notify,
  } = useApp();

  const checkoutInit = new URLSearchParams(window.location.search).get('checkout') === '1';

  const [category, setCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  // Checkout state
  const [showCheckout, setShowCheckout] = useState(checkoutInit);
  const [shippingAddress, setShippingAddress] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; description: string; discountInr: number } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'razorpay' | 'cod'>('cod');
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setWishlistIds([]);
      return;
    }
    (async () => {
      try {
        const res = await authFetch('/api/account/wishlists');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.productIds)) setWishlistIds(data.productIds);
        }
      } catch {
        // Silent
      }
    })();
  }, [isAuthenticated]);

  const toggleWishlist = async (productId: string) => {
    if (!isAuthenticated) {
      openAuthModal('register');
      return;
    }
    try {
      const res = await authFetch('/api/account/wishlists/toggle', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Wishlist update failed.');
      if (Array.isArray(data.productIds)) setWishlistIds(data.productIds);
      notify(data.saved ? 'Saved to wishlist.' : 'Removed from wishlist.', data.saved ? 'success' : 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to update wishlist.', 'error');
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isActive) return false;
      if (category !== 'All' && p.category !== category) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => (a.discountPriceInr ?? a.priceInr) - (b.discountPriceInr ?? b.priceInr));
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => (b.discountPriceInr ?? b.priceInr) - (a.discountPriceInr ?? a.priceInr));
    }
    return list;
  }, [products, category, searchTerm, sortBy]);

  const subtotalInr = cart.reduce(
    (acc, item) => acc + (item.product.discountPriceInr ?? item.product.priceInr) * item.quantity,
    0,
  );

  const handleApplyCoupon = async () => {
    const clean = couponCode.trim().toUpperCase();
    if (!clean) {
      setAppliedCoupon(null);
      setCouponError(null);
      return;
    }
    setValidatingCoupon(true);
    setCouponError(null);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean, subtotalInr }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setAppliedCoupon(null);
        setCouponError(data.error || 'Invalid coupon code.');
      } else {
        setAppliedCoupon({
          code: data.code,
          description: data.description,
          discountInr: data.discountInr,
        });
        notify(`Coupon ${data.code} applied (-₹${data.discountInr})!`, 'success');
      }
    } catch {
      setCouponError('Unable to validate coupon right now.');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const discountInr = appliedCoupon ? appliedCoupon.discountInr : 0;
  const taxableInr = Math.max(0, subtotalInr - discountInr);
  const taxInr = Math.round((taxableInr * settings.gstPercent) / 100);
  const shippingInr = subtotalInr >= 1500 || subtotalInr === 0 ? 0 : 80;
  const totalInr = taxableInr + taxInr + shippingInr;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isProfileComplete) {
      notify('Please register or complete your phone number before placing an order.', 'info');
      openAuthModal(isAuthenticated ? 'complete' : 'register');
      return;
    }
    if (cart.length === 0) return;
    setPlacingOrder(true);

    try {
      if (paymentMethod === 'razorpay') {
        const rzpRes = await authFetch('/api/payments/create-order', {
          method: 'POST',
          body: JSON.stringify({
            amountPaise: totalInr * 100,
            purpose: 'store_order',
            receiptId: `DM-${String(Date.now()).slice(-6)}`,
          }),
        });
        const rzpData = await rzpRes.json();
        if (!rzpRes.ok) {
          throw new Error(
            rzpData.error ||
              'Razorpay credentials are not configured on the server. Use Wallet or Cash on Delivery, or configure Razorpay keys.',
          );
        }
      }

      const apiRes = await authFetch('/api/account/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((i) => ({ productId: i.product.id, qty: i.quantity })),
          shippingAddress: shippingAddress.trim(),
          couponCode: appliedCoupon?.code || undefined,
          paymentMethod,
        }),
      });
      const apiData = await apiRes.json();
      if (!apiRes.ok) {
        throw new Error(apiData.error || 'Unable to place order.');
      }

      const createdOrder = apiData.order;

      // Update local stock display immediately
      setProducts((prev) =>
        prev.map((prod) => {
          const ordered = cart.find((c) => c.product.id === prod.id);
          return ordered ? { ...prod, stock: Math.max(0, prod.stock - ordered.quantity) } : prod;
        }),
      );

      await Promise.all([refreshUserDoc(), refreshCatalog()]);
      clearCart();
      setAppliedCoupon(null);
      setCouponCode('');
      setShowCheckout(false);
      notify(`Order ${createdOrder.orderNumber} placed successfully! View tracking & invoice in My Account.`, 'success');
      navigate('/dashboard');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to complete checkout.', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  const detailProduct = productSlug
    ? products.find((p) => p.slug === productSlug && p.isActive)
    : undefined;

  if (productSlug && detailProduct && !showCheckout) {
    const unit = detailProduct.discountPriceInr ?? detailProduct.priceInr;
    const wished = wishlistIds.includes(detailProduct.id);
    const related = products.filter((p) => p.id !== detailProduct.id && p.isActive).slice(0, 3);
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E54]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#641E16]"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              navigate('/shop');
            }}
            className="hover:text-[#641E16]"
          >
            Spiritual Store
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#641E16]">{detailProduct.name}</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              navigate('/shop');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D35400] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Spiritual Remedies</span>
          </a>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCheckout(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#D35400] text-white text-xs font-semibold rounded-lg"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Checkout ({cart.reduce((a, b) => a + b.quantity, 0)} items)</span>
            </button>
          )}
        </div>

        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 relative">
            <img
              src={detailProduct.imageUrl}
              alt={detailProduct.name}
              className="w-full h-80 object-cover rounded-xl border border-[#E5D5B8]"
            />
            <button
              type="button"
              onClick={() => toggleWishlist(detailProduct.id)}
              aria-label="Toggle wishlist"
              className={`absolute top-3 right-3 p-2.5 rounded-full bg-white/95 border border-[#E5D5B8] ${
                wished ? 'text-[#B03A2E]' : 'text-[#6B5E54]'
              }`}
            >
              <Heart className="w-4 h-4" fill={wished ? 'currentColor' : 'none'} />
            </button>
          </div>
          <div className="md:col-span-7 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">
              {detailProduct.category} · SKU {detailProduct.sku}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] text-balance">
              {detailProduct.name}
            </h1>
            <div className="flex items-baseline gap-3">
              <span className="font-mono tabular-nums text-2xl font-bold text-[#29231F]">
                ₹{unit.toLocaleString('en-IN')}
              </span>
              {detailProduct.discountPriceInr && (
                <span className="text-sm line-through text-[#8A7B6D] font-mono tabular-nums">
                  ₹{detailProduct.priceInr.toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-xs font-semibold text-[#1E6B3A]">
                {detailProduct.stock > 0 ? `${detailProduct.stock} in stock` : 'Out of stock'}
              </span>
            </div>
            <p className="text-sm text-[#4B3F36] leading-relaxed">{detailProduct.description}</p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FFFDF9] border border-[#EFE3CE] rounded-xl p-4">
              <div>
                <dt className="font-semibold text-[#641E16]">Material</dt>
                <dd className="text-[#4B3F36]">{detailProduct.material}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#641E16]">Origin</dt>
                <dd className="text-[#4B3F36]">{detailProduct.origin}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#641E16]">Weight &amp; Dimensions</dt>
                <dd className="text-[#4B3F36]">{detailProduct.weight} · {detailProduct.dimensions}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#641E16]">Shipping &amp; Returns</dt>
                <dd className="text-[#4B3F36]">{detailProduct.shippingInfo} {detailProduct.returnPolicy}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={detailProduct.stock <= 0}
                onClick={() => addToCart(detailProduct, 1)}
                className="px-6 py-3 bg-[#641E16] hover:bg-[#D35400] text-white text-sm font-semibold rounded-xl disabled:opacity-40 transition-colors"
              >
                Add to Cart
              </button>
              <button
                type="button"
                disabled={detailProduct.stock <= 0}
                onClick={() => {
                  addToCart(detailProduct, 1);
                  setShowCheckout(true);
                }}
                className="px-6 py-3 border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] text-sm font-semibold rounded-xl disabled:opacity-40 transition-colors"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">Related Sacred Remedies</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((rel) => (
              <a
                key={rel.id}
                href={`/shop/${rel.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/shop/${rel.slug}`);
                }}
                className="bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-2xl overflow-hidden flex flex-col transition-colors"
              >
                <img src={rel.imageUrl} alt={rel.name} className="w-full h-44 object-cover" />
                <div className="p-4 space-y-1">
                  <div className="text-xs font-semibold text-[#D35400]">{rel.category}</div>
                  <div className="font-display text-lg font-bold text-[#641E16]">{rel.name}</div>
                  <div className="font-mono text-sm font-bold text-[#29231F]">
                    ₹{(rel.discountPriceInr ?? rel.priceInr).toLocaleString('en-IN')}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
            Sacred Remedies & Ritual Supplies · Pan-India & Global Dispatch
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">Vedic Spiritual Store</h1>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCheckout((v) => !v)}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 bg-[#D35400] hover:bg-[#641E16] text-white text-sm font-semibold rounded-lg"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{showCheckout ? 'Back to Store' : `Checkout (${cart.reduce((a, b) => a + b.quantity, 0)} items)`}</span>
          </button>
        )}
      </div>

      {showCheckout && cart.length > 0 ? (
        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">Shipping & Payment</h2>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Delivery Address</label>
              <textarea
                required
                rows={3}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Full recipient name, street/sector, city, state, PIN code, phone..."
                className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                  Promo Coupon Code (Try VEDA10)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter coupon code"
                    className="flex-1 min-w-0 px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg uppercase font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={validatingCoupon}
                    className="shrink-0 min-h-[40px] px-4 py-2 bg-[#D35400] hover:bg-[#641E16] text-white text-xs font-semibold rounded-lg"
                  >
                    {validatingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
                {couponError && <p className="text-[11px] text-[#B03A2E] mt-1">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-[11px] text-[#1E6B3A] mt-1">
                    {appliedCoupon.code}: {appliedCoupon.description}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
                >
                  <option value="cod">Cash on Delivery (COD)</option>
                  <option value="wallet">Dasha Marg Wallet</option>
                  <option value="razorpay">Razorpay Online Gateway</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={placingOrder}
              className="w-full py-3 bg-[#641E16] hover:bg-[#D35400] text-white font-semibold rounded-lg text-sm"
            >
              {placingOrder ? 'Placing Order...' : `Confirm Order · ₹${totalInr.toLocaleString('en-IN')}`}
            </button>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4 h-fit">
            <h3 className="font-display text-2xl font-bold text-[#641E16]">Order Summary</h3>
            <div className="space-y-2 text-sm">
              {cart.map((item) => (
                <div key={item.product.id} className="flex justify-between">
                  <span className="text-[#4B3F36]">
                    {item.product.name} × {item.quantity}
                  </span>
                  <span className="font-mono tabular-nums font-semibold">
                    ₹{((item.product.discountPriceInr ?? item.product.priceInr) * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#F2E6D0] space-y-1.5 text-xs text-[#6B5E54]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">₹{subtotalInr.toLocaleString('en-IN')}</span>
              </div>
              {discountInr > 0 && appliedCoupon && (
                <div className="flex justify-between text-[#1E6B3A]">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span className="font-mono tabular-nums">-₹{discountInr.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>GST ({settings.gstPercent}%)</span>
                <span className="font-mono tabular-nums">₹{taxInr.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping (Free over ₹1,500)</span>
                <span className="font-mono tabular-nums">{shippingInr === 0 ? 'Free' : `₹${shippingInr}`}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#641E16] pt-2 border-t border-[#E8DAC3]">
                <span>Total</span>
                <span className="font-mono tabular-nums">₹{totalInr.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {SHOP_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                    category === cat ? 'bg-[#641E16] text-white border-[#641E16]' : 'bg-white text-[#4B3F36] border-[#E5D5B8]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#8A7B6D] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search items..."
                  className="w-full pl-8 pr-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg bg-white"
              >
                <option value="default">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-8 text-center text-sm text-[#6B5E54]">
              No products currently listed in this category. Check back soon or browse All categories.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p) => {
                const unit = p.discountPriceInr ?? p.priceInr;
                const wished = wishlistIds.includes(p.id);
                return (
                  <div key={p.id} className="bg-white border border-[#E5D5B8] rounded-2xl overflow-hidden flex flex-col">
                    <div className="h-56 bg-[#FFFDF9] relative">
                      <a
                        href={`/shop/${p.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/shop/${p.slug}`);
                        }}
                        className="block w-full h-full"
                      >
                        <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(p.id);
                        }}
                        aria-label="Toggle wishlist"
                        className={`absolute top-3 right-3 p-2 rounded-full bg-white/90 border border-[#E5D5B8] ${
                          wished ? 'text-[#B03A2E]' : 'text-[#6B5E54]'
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={wished ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="text-xs font-semibold text-[#D35400]">
                          {p.category} · SKU {p.sku}
                        </div>
                        <a
                          href={`/shop/${p.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/shop/${p.slug}`);
                          }}
                          className="block text-left font-display text-xl font-bold text-[#641E16] hover:text-[#D35400] mt-0.5"
                        >
                          {p.name}
                        </a>
                        <p className="text-xs text-[#6B5E54] mt-1 line-clamp-2">{p.description}</p>
                      </div>
                      <div className="pt-3 border-t border-[#F2E6D0] flex items-center justify-between">
                        <div>
                          <span className="font-mono tabular-nums font-bold text-[#29231F]">
                            ₹{unit.toLocaleString('en-IN')}
                          </span>
                          {p.discountPriceInr && (
                            <span className="ml-2 text-xs line-through text-[#8A7B6D]">
                              ₹{p.priceInr.toLocaleString('en-IN')}
                            </span>
                          )}
                          <div className="text-[11px] text-[#6B5E54]">
                            {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={p.stock <= 0}
                          onClick={() => addToCart(p, 1)}
                          className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#641E16] hover:bg-[#D35400] text-white rounded-lg disabled:opacity-40 shrink-0"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
