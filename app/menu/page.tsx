'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { StickyCartBar } from '@/components/StickyCartBar';
import { MenuItemCard } from '@/components/MenuItemCard';
import { useCart } from '@/components/CartContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MOCK_MENU_ITEMS } from '@/lib/mockDb';

const CATEGORIES = ['Bowls', 'Smoothies', 'Sandwiches', 'Mains', 'Beverages'];

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  available_addons: Array<{ name: string; price: number }>;
  in_stock: boolean;
}

export default function MenuPage() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const { orderSource, tableNumber, mounted, itemCount } = useCart();

  // Redirect dine-in users back to their active table menu
  useEffect(() => {
    if (mounted && orderSource === 'dine_in' && tableNumber) {
      router.push(`/order/table/${tableNumber}`);
    }
  }, [mounted, orderSource, tableNumber, router]);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const { data, error } = await supabase
          .from('menu_items')
          .select('*')
          .eq('in_stock', true)
          .order('category')
          .order('name');

        if (error) throw error;
        if (!data || data.length === 0) {
          setMenuItems(MOCK_MENU_ITEMS);
        } else {
          setMenuItems(data);
        }
      } catch (err) {
        console.warn('Error fetching from Supabase, falling back to mock menu:', err);
        setMenuItems(MOCK_MENU_ITEMS);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  // Show spinner during hydration to prevent mismatch flashes
  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-accent-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!orderSource || (orderSource !== 'takeaway' && orderSource !== 'delivery')) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="text-center px-4">
          <h1 className="font-poppins font-bold text-2xl text-text mb-4">Select Order Type First</h1>
          <p className="text-muted mb-6">Please choose Takeaway or Delivery from the homepage to browse the menu.</p>
          <Link href="/" className="btn-primary">Back to Homepage</Link>
        </div>
      </div>
    );
  }

  const filteredItems = menuItems.filter((item) => item.category === activeCategory);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 pt-16 pb-28">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="font-poppins font-bold text-3xl text-text">Our Menu</h1>
              <p className="text-muted mt-1">
                {orderSource === 'takeaway' ? '🛍️ Takeaway' : '🚚 Delivery'} • Freshly prepared for you
              </p>
            </div>
            <Link
              href="/cart"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface hover:bg-green-100 transition-colors"
            >
              <span className="font-medium text-text">View Cart</span>
              {mounted && itemCount > 0 && (
                <span className="bg-accent-green text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide" role="tablist" aria-label="Menu categories">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                role="tab"
                aria-selected={activeCategory === category}
                className={`whitespace-nowrap px-5 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                  activeCategory === category
                    ? 'bg-accent-green text-white shadow-md'
                    : 'bg-surface text-muted hover:bg-green-100 hover:text-text'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-green-100" />
                  <div className="p-4 space-y-3">
                    <div className="h-6 bg-green-100 rounded w-3/4" />
                    <div className="h-4 bg-green-100 rounded w-full" />
                    <div className="h-4 bg-green-100 rounded w-2/3" />
                    <div className="h-8 bg-green-100 rounded w-1/3 mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </div>
          )}

          {filteredItems.length === 0 && !loading && (
            <div className="text-center py-12">
              <p className="text-muted">No items available in this category.</p>
            </div>
          )}
        </div>
      </main>

      <StickyCartBar />
      <Footer />
    </div>
  );
}