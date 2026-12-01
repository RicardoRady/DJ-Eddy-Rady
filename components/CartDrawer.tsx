'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Minus,
  Plus,
  Trash2,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Package,
} from 'lucide-react';
import {
  collection,
  doc,
  setDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { formatPrice } from '@/lib/catalog';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { useCart, type OrderReceipt } from '@/components/providers/CartProvider';
import { useFirebase } from '@/components/providers/FirebaseProvider';

interface SavedOrderItem {
  id: string;
  orderNumber: string;
  itemSummary: string;
  totalCents: number;
  paymentMode: 'stripe' | 'sandbox';
  status: string;
  createdAtMs: number;
}

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQty,
    removeItem,
    clearCart,
    subtotalCents,
    totalCount,
    lastReceipt,
    setLastReceipt,
  } = useCart();
  const { user, authReady, showToast } = useFirebase();

  const [viewMode, setViewMode] = useState<'bag' | 'orders'>('bag');
  const [customerNameInput, setCustomerNameInput] = useState<string | null>(null);
  const [customerEmailInput, setCustomerEmailInput] = useState<string | null>(null);
  const [shippingAddress, setShippingAddress] = useState('');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [pastOrdersState, setPastOrdersState] = useState<SavedOrderItem[]>([]);

  const customerName = customerNameInput ?? user?.displayName ?? '';
  const customerEmail = customerEmailInput ?? user?.email ?? '';
  const pastOrders = user?.emailVerified ? pastOrdersState : [];

  // Listen to authenticated user's own saved merchandise orders
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      return;
    }

    const ordersQuery = query(
      collection(db, 'merch_orders'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list: SavedOrderItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
          return {
            id: d.id,
            orderNumber: String(data.orderNumber ?? ''),
            itemSummary: String(data.itemSummary ?? ''),
            totalCents: Number(data.totalCents ?? 0),
            paymentMode: data.paymentMode === 'stripe' ? 'stripe' : 'sandbox',
            status: String(data.status ?? 'confirmed'),
            createdAtMs: ts,
          };
        });
        list.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setPastOrdersState(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'merch_orders');
      }
    );

    return () => unsubscribe();
  }, [authReady, user]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (items.length === 0) {
      setCheckoutError('Your bag is empty.');
      return;
    }

    const cleanName = customerName.trim();
    const cleanEmail = customerEmail.trim();
    const cleanAddress = shippingAddress.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setCheckoutError('Please enter the recipient full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setCheckoutError('Please enter a valid email address for your receipt.');
      return;
    }
    if (cleanAddress.length < 5 || cleanAddress.length > 280) {
      setCheckoutError('Please enter your shipping street, city, and postal code.');
      return;
    }

    setProcessing(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.product.id,
            size: i.size,
            quantity: i.quantity,
          })),
          customerName: cleanName,
          customerEmail: cleanEmail,
          shippingAddress: cleanAddress,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setCheckoutError(data.error || 'Checkout validation failed.');
        return;
      }

      // Persist verified receipt to Firestore
      const orderDocId = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const ownerId = user && user.emailVerified ? user.uid : 'guest';

      try {
        await setDoc(doc(db, 'merch_orders', orderDocId), {
          orderNumber: String(data.orderNumber),
          userId: ownerId,
          customerName: cleanName,
          customerEmail: cleanEmail,
          shippingAddress: cleanAddress,
          itemSummary: String(data.itemSummary),
          itemCount: Number(data.itemCount),
          totalCents: Number(data.totalCents),
          paymentMode: data.mode === 'stripe' ? 'stripe' : 'sandbox',
          status: 'confirmed',
          createdAt: serverTimestamp(),
        });
      } catch (fsError) {
        handleFirestoreError(fsError, OperationType.CREATE, `merch_orders/${orderDocId}`);
      }

      if (
        data.mode === 'stripe' &&
        typeof data.checkoutUrl === 'string' &&
        data.checkoutUrl.startsWith('https://checkout.stripe.com/')
      ) {
        clearCart();
        window.location.assign(data.checkoutUrl);
        return;
      }

      const receipt: OrderReceipt = {
        orderNumber: String(data.orderNumber),
        customerName: cleanName,
        customerEmail: cleanEmail,
        shippingAddress: cleanAddress,
        itemSummary: String(data.itemSummary),
        itemCount: Number(data.itemCount),
        totalCents: Number(data.totalCents),
        paymentMode: 'sandbox',
        createdAtISO: String(data.validatedAt || new Date().toISOString()),
      };

      setLastReceipt(receipt);
      clearCart();
      showToast('Order Confirmed', `Order ${receipt.orderNumber} saved and confirmed.`);
    } catch (error) {
      setCheckoutError(
        error instanceof Error ? error.message : 'Unable to complete checkout right now.'
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag & Checkout"
            className="fixed top-0 right-0 bottom-0 z-[65] w-full max-w-lg bg-[#050505] border-l border-[#27272A] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#27272A] flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setViewMode('bag')}
                  className={`text-sm transition-colors ${
                    viewMode === 'bag'
                      ? 'font-bold text-white'
                      : 'font-light text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  Shopping Bag ({totalCount})
                </button>
                {user && (
                  <>
                    <span className="text-zinc-700">/</span>
                    <button
                      type="button"
                      onClick={() => setViewMode('orders')}
                      className={`text-sm transition-colors ${
                        viewMode === 'orders'
                          ? 'font-bold text-white'
                          : 'font-light text-zinc-500 hover:text-zinc-200'
                      }`}
                    >
                      My Orders ({pastOrders.length})
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="w-9 h-9 border border-[#27272A] flex items-center justify-center text-zinc-300 hover:text-white hover:border-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {viewMode === 'orders' ? (
                <div className="space-y-4">
                  {pastOrders.length === 0 ? (
                    <div className="border border-[#27272A] bg-[#0F0F11] p-8 text-center space-y-2">
                      <Package className="w-5 h-5 mx-auto text-zinc-500" />
                      <p className="text-sm font-semibold text-white">No saved orders yet</p>
                      <p className="text-xs font-light text-zinc-400">
                        Completed merchandise orders will appear here with tracking details.
                      </p>
                    </div>
                  ) : (
                    pastOrders.map((order) => (
                      <div
                        key={order.id}
                        className="border border-[#27272A] bg-[#0F0F11] p-5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-white tabular-nums">
                            {order.orderNumber}
                          </span>
                          <span className="text-zinc-400 capitalize">{order.status}</span>
                        </div>
                        <p className="text-xs font-light text-zinc-300 leading-relaxed">
                          {order.itemSummary}
                        </p>
                        <div className="flex items-center justify-between pt-2 border-t border-[#1E1E22] text-xs">
                          <span className="text-zinc-500">
                            {order.paymentMode === 'stripe' ? 'Stripe Checkout' : 'Verified Sandbox'}
                          </span>
                          <span className="font-bold text-white tabular-nums">
                            {formatPrice(order.totalCents)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : lastReceipt ? (
                <div className="border border-[#27272A] bg-[#0F0F11] p-6 space-y-5">
                  <div className="flex items-center gap-3 text-white">
                    <CheckCircle2 className="w-6 h-6 shrink-0" />
                    <div>
                      <h3 className="text-lg font-bold">Order Confirmed</h3>
                      <p className="text-xs font-light text-zinc-400">
                        Preparing shipment · Receipt saved
                      </p>
                    </div>
                  </div>

                  <div className="border border-[#27272A] bg-[#050505] p-4 space-y-2.5 text-xs">
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-500">Order Number</span>
                      <span className="font-bold text-white tabular-nums">
                        {lastReceipt.orderNumber}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-500">Recipient</span>
                      <span className="text-zinc-200">{lastReceipt.customerName}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-500">Shipping To</span>
                      <span className="text-zinc-200 text-right">{lastReceipt.shippingAddress}</span>
                    </div>
                    <div className="pt-2 border-t border-[#1E1E22] text-zinc-300 font-light">
                      {lastReceipt.itemSummary}
                    </div>
                    <div className="flex justify-between gap-4 pt-2 border-t border-[#1E1E22]">
                      <span className="text-zinc-400 font-semibold">Total Paid</span>
                      <span className="font-bold text-white tabular-nums">
                        {formatPrice(lastReceipt.totalCents)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setLastReceipt(null);
                      closeCart();
                    }}
                    className="w-full bg-white text-[#050505] py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors"
                  >
                    Continue Exploring
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="border border-[#27272A] bg-[#0F0F11] p-10 text-center space-y-3">
                  <p className="text-base font-semibold text-white">Your shopping bag is empty</p>
                  <p className="text-xs font-light text-zinc-400">
                    Add tour apparel, 180g vinyl pressings, or accessories from the monochrome
                    capsule to checkout.
                  </p>
                </div>
              ) : (
                <>
                  {/* Line Items */}
                  <div className="divide-y divide-[#27272A] border-t border-b border-[#27272A]">
                    {items.map((item) => (
                      <div key={item.key} className="py-4 flex items-start justify-between gap-4">
                        <div className="space-y-1 min-w-0">
                          <h4 className="text-sm font-bold text-white truncate">
                            {item.product.name}
                          </h4>
                          <p className="text-xs font-light text-zinc-400">
                            {item.size} · {formatPrice(item.product.priceCents)}
                          </p>

                          <div className="pt-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 border border-[#27272A] flex items-center justify-center text-zinc-300 hover:border-white hover:text-white"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-semibold tabular-nums w-6 text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 border border-[#27272A] flex items-center justify-center text-zinc-300 hover:border-white hover:text-white"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-3 shrink-0">
                          <span className="text-sm font-semibold text-white tabular-nums">
                            {formatPrice(item.product.priceCents * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.product.name}`}
                            className="text-zinc-500 hover:text-white transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Subtotal Summary */}
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-zinc-400 font-light">
                      <span>Worldwide Tracked Shipping</span>
                      <span>Complimentary</span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-[#27272A]">
                      <span>Total</span>
                      <span className="tabular-nums">{formatPrice(subtotalCents)}</span>
                    </div>
                  </div>

                  {/* Checkout Form */}
                  <form onSubmit={handleCheckout} className="space-y-4 pt-2" noValidate>
                    <div className="flex items-center gap-2 text-xs text-zinc-400 font-light">
                      <ShieldCheck className="w-4 h-4 text-white shrink-0" />
                      <span>
                        Server-verified pricing · Stripe Checkout API ready (sandbox fallback active)
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="chk-name" className="block text-xs font-semibold text-zinc-300">
                        Recipient Name
                      </label>
                      <input
                        id="chk-name"
                        type="text"
                        required
                        maxLength={100}
                        value={customerName}
                        onChange={(e) => setCustomerNameInput(e.target.value)}
                        placeholder="Jordan Rivera"
                        className="w-full bg-[#0F0F11] border border-[#27272A] px-3.5 py-2.5 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="chk-email" className="block text-xs font-semibold text-zinc-300">
                        Receipt Email
                      </label>
                      <input
                        id="chk-email"
                        type="email"
                        required
                        maxLength={160}
                        value={customerEmail}
                        onChange={(e) => setCustomerEmailInput(e.target.value)}
                        placeholder="fan@domain.com"
                        className="w-full bg-[#0F0F11] border border-[#27272A] px-3.5 py-2.5 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="chk-addr" className="block text-xs font-semibold text-zinc-300">
                        Shipping Address
                      </label>
                      <input
                        id="chk-addr"
                        type="text"
                        required
                        maxLength={280}
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="Keizersgracht 412, 1016 GC Amsterdam, NL"
                        className="w-full bg-[#0F0F11] border border-[#27272A] px-3.5 py-2.5 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white"
                      />
                    </div>

                    {checkoutError && (
                      <div
                        role="alert"
                        className="border border-zinc-600 bg-[#18181B] px-3.5 py-2.5 text-xs text-white"
                      >
                        {checkoutError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={processing}
                      className="w-full inline-flex items-center justify-center gap-2 bg-white text-[#050505] py-3.5 text-xs font-bold tracking-wide hover:bg-zinc-200 disabled:opacity-50 transition-colors"
                    >
                      <CreditCard className="w-4 h-4" />
                      {processing
                        ? 'Processing Order...'
                        : `Complete Checkout · ${formatPrice(subtotalCents)}`}
                    </button>
                  </form>
                </>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
