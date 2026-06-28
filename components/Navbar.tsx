'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, Leaf, X, Menu } from 'lucide-react';
import { useCart } from './CartContext';
import { useState, useEffect } from 'react';

export function Navbar() {
  const pathname = usePathname();
  const { itemCount, mounted } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isDineInPage = pathname.startsWith('/order/table');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (isDineInPage) {
    const tableMatch = pathname.match(/\/order\/table\/([^/]+)/);
    const tableNumber = tableMatch ? tableMatch[1] : '';

    return (
      <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-sm shadow-md' : 'bg-white'
      }`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
              <Leaf className="w-8 h-8 text-accent-green" aria-hidden="true" />
              <span className="font-poppins font-bold text-xl text-text">Verdant Table</span>
            </Link>

            <div className="flex items-center gap-4">
              <div className="badge-green flex items-center gap-1.5">
                <Leaf className="w-4 h-4" aria-hidden="true" />
                <span>Table {tableNumber}</span>
              </div>

              {mounted && itemCount > 0 && (
                <Link
                  href="/cart"
                  className="relative p-2 rounded-xl bg-surface hover:bg-green-100 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label={`Cart with ${itemCount} items`}
                >
                  <ShoppingCart className="w-5 h-5 text-text" aria-hidden="true" />
                  <span className="absolute -top-1 -right-1 bg-accent-green text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
      scrolled ? 'bg-white/95 backdrop-blur-sm shadow-md' : 'bg-white'
    }`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
            <Leaf className="w-8 h-8 text-accent-green" aria-hidden="true" />
            <span className="font-poppins font-bold text-xl text-text">Verdant Table</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/menu"
              className={`font-medium transition-colors ${
                pathname === '/menu' ? 'text-accent-green' : 'text-muted hover:text-text'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Menu
            </Link>
            <Link
              href="/track-order"
              className={`font-medium transition-colors ${
                pathname === '/track-order' ? 'text-accent-green' : 'text-muted hover:text-text'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Track Order
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            {mounted && itemCount > 0 && (
              <Link
                href="/cart"
                className="relative p-2 rounded-xl bg-surface hover:bg-green-100 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={`Cart with ${itemCount} items`}
              >
                <ShoppingCart className="w-5 h-5 text-text" aria-hidden="true" />
                <span className="absolute -top-1 -right-1 bg-accent-green text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              </Link>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-lg hover:bg-surface transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav id="mobile-menu" className="md:hidden py-4 border-t border-green-100 animate-slide-down">
            <div className="flex flex-col gap-2">
              <Link
                href="/menu"
                className="px-4 py-3 rounded-xl text-muted hover:bg-surface hover:text-text transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Menu
              </Link>
              <Link
                href="/track-order"
                className="px-4 py-3 rounded-xl text-muted hover:bg-surface hover:text-text transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Track Order
              </Link>

            </div>
          </nav>
        )}
      </div>
    </header>
  );
}