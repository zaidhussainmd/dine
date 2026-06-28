'use client';

import { useCart } from '@/components/CartContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Leaf, Tag, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const router = useRouter();
  const {
    state: { items, orderSource, tableNumber, discountCode, discountType, discountValue },
    mounted,
    subtotal,
    discountAmount,
    deliveryCharge,
    total,
    updateQuantity,
    removeItem,
    applyDiscount,
    removeDiscount,
  } = useCart();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState(false);
  const [validatingPromo, setValidatingPromo] = useState(false);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;

    setValidatingPromo(true);
    setPromoError('');
    setPromoSuccess(false);

    try {
      const { data, error } = await supabase
        .from('discount_codes')
        .select('*')
        .eq('code', promoInput.trim().toUpperCase())
        .eq('active', true)
        .single();

      if (error || !data) {
        setPromoError('Invalid or expired discount code');
        removeDiscount();
      } else {
        // Apply the discount using the context actions
        applyDiscount(data.code, Number(data.value), data.type as 'percentage' | 'fixed');
        setPromoSuccess(true);
      }
    } catch (err) {
      console.error('Error applying promo:', err);
      setPromoError('Error validating promo code');
    } finally {
      setValidatingPromo(false);
    }
  };

  const handleRemovePromo = () => {
    removeDiscount();
    setPromoInput('');
    setPromoSuccess(false);
    setPromoError('');
  };

  if (!mounted) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <Leaf className="w-10 h-10 text-accent-green animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  const getMenuLink = () => {
    if (orderSource === 'dine_in' && tableNumber) {
      return `/order/table/${tableNumber}`;
    }
    return '/menu';
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1 pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="font-poppins font-bold text-3xl text-text mb-8">Your Cart</h1>

          {items.length === 0 ? (
            <div className="text-center py-16 bg-surface rounded-3xl border border-green-100 p-8 max-w-lg mx-auto space-y-6">
              <div className="w-16 h-16 bg-green-100 text-accent-green rounded-2xl flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h2 className="font-poppins font-semibold text-2xl text-text">Your cart is empty</h2>
              <p className="text-muted leading-relaxed">
                Add some of our delicious, healthy dishes to get started.
              </p>
              <Link href={getMenuLink()} className="btn-primary inline-flex items-center gap-2 px-8 py-3">
                <span>Browse Menu</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* Items List */}
              <div className="lg:col-span-2 space-y-4">
                {/* Order Type Badge */}
                <div className="flex items-center justify-between p-4 bg-surface rounded-2xl border border-green-100">
                  <div>
                    <p className="text-xs text-muted font-medium uppercase tracking-wider">Order Type</p>
                    <p className="font-poppins font-semibold text-text mt-0.5">
                      {orderSource === 'dine_in' && `🍽️ Dine-in — Table ${tableNumber}`}
                      {orderSource === 'takeaway' && '🛍️ Takeaway'}
                      {orderSource === 'delivery' && '🚚 Delivery'}
                    </p>
                  </div>
                  <Link href={getMenuLink()} className="text-accent-green font-semibold text-sm hover:underline">
                    Add Items
                  </Link>
                </div>

                <div className="divide-y divide-green-50 border border-green-100 rounded-2xl bg-white overflow-hidden">
                  {items.map((item) => (
                    <div key={`${item.id}-${item.selectedAddOns.join(',')}`} className="p-4 flex gap-4 items-center">
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-surface">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          unoptimized={true}
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1 space-y-1 min-w-0">
                        <h3 className="font-poppins font-semibold text-text text-base truncate">{item.name}</h3>
                        {item.selectedAddOns.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {item.selectedAddOns.map((addon) => (
                              <span key={addon} className="text-[10px] font-medium bg-green-50 text-accent-green border border-green-100 px-2 py-0.5 rounded-md">
                                {addon}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className="font-poppins font-bold text-accent-green text-sm pt-1">₹{item.price}</p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center border border-green-200 rounded-xl overflow-hidden">
                          <button
                            onClick={() => updateQuantity(item.id, item.selectedAddOns, item.quantity - 1)}
                            className="p-2 hover:bg-surface text-text transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center font-medium text-text text-sm">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.selectedAddOns, item.quantity + 1)}
                            className="p-2 hover:bg-surface text-text transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item.id, item.selectedAddOns)}
                          className="p-2.5 text-muted hover:text-red-500 rounded-xl hover:bg-red-50 transition-all duration-200"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="space-y-6">
                <div className="card p-6 space-y-6">
                  <h2 className="font-poppins font-bold text-xl text-text">Order Summary</h2>

                  <div className="space-y-3 pb-4 border-b border-green-100">
                    <div className="flex justify-between text-muted text-sm">
                      <span>Subtotal</span>
                      <span className="font-medium text-text">₹{subtotal}</span>
                    </div>

                    {discountAmount > 0 && (
                      <div className="flex justify-between text-accent-green text-sm">
                        <span className="flex items-center gap-1">
                          <Tag className="w-4 h-4" />
                          <span>Discount ({discountCode})</span>
                        </span>
                        <span>-₹{discountAmount}</span>
                      </div>
                    )}

                    {orderSource === 'delivery' && (
                      <div className="flex justify-between text-muted text-sm">
                        <span>Delivery Charge</span>
                        {deliveryCharge === 0 ? (
                          <span className="text-accent-green font-semibold">Free</span>
                        ) : (
                          <span className="font-medium text-text">₹{deliveryCharge}</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between font-poppins font-bold text-lg text-text">
                    <span>Total</span>
                    <span className="text-accent-green">₹{total}</span>
                  </div>

                  {/* Promo Code Form */}
                  {!discountCode ? (
                    <form onSubmit={handleApplyPromo} className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Promo code (e.g. FRESH10)"
                          className="input-field py-2 text-sm flex-1"
                        />
                        <button
                          type="submit"
                          disabled={validatingPromo || !promoInput.trim()}
                          className="btn-primary px-4 py-2 text-sm whitespace-nowrap"
                        >
                          {validatingPromo ? 'Applying...' : 'Apply'}
                        </button>
                      </div>
                      {promoError && (
                        <div className="flex items-center gap-1 text-red-500 text-xs mt-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{promoError}</span>
                        </div>
                      )}
                    </form>
                  ) : (
                    <div className="flex items-center justify-between bg-green-50 border border-green-100 p-3 rounded-xl text-accent-green text-sm">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        <div>
                          <p className="font-semibold">{discountCode}</p>
                          <p className="text-xs text-muted">
                            {discountType === 'percentage' ? `${discountValue}% off` : `₹${discountValue} off`}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleRemovePromo}
                        className="text-xs font-semibold text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  <button
                    onClick={() => router.push('/checkout')}
                    className="btn-primary w-full py-3 flex items-center justify-center gap-2"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
