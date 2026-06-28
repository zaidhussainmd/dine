'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCart } from './CartContext';

export function StickyCartBar() {
  const { itemCount, total, mounted, orderSource } = useCart();

  if (!mounted || itemCount === 0) return null;

  return (
    <Link
      href="/cart"
      className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-green-100 shadow-xl animate-slide-up"
      aria-label={`View cart: ${itemCount} items, ₹${total}`}
    >
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-green flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="font-medium text-text text-sm">
              {itemCount} item{itemCount !== 1 ? 's' : ''} in cart
            </p>
            <p className="text-xs font-semibold text-accent-green">₹{total}</p>
          </div>
        </div>
        <span className="btn-primary px-5 py-2 text-sm whitespace-nowrap">
          View Cart
        </span>
      </div>
    </Link>
  );
}