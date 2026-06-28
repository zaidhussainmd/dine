'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { StickyCartBar } from '@/components/StickyCartBar';
import { MenuItemCard } from '@/components/MenuItemCard';
import { useCart } from '@/components/CartContext';
import { Leaf, Phone, AlertCircle, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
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

interface TableData {
  id: string;
  table_number: string;
  is_active: boolean;
}

interface PageProps {
  params: { tableNumber: string };
}

export default function TableOrderPage({ params }: PageProps) {
  const { tableNumber } = params;
  const { setOrderSource, mounted, itemCount, total } = useCart();

  const [tableValid, setTableValid] = useState<boolean | null>(null);
  const [checkingTable, setCheckingTable] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);

  // Validate table and set order source
  useEffect(() => {
    const validateTable = async () => {
      try {
        const { data, error } = await supabase
          .from('tables')
          .select('*')
          .eq('table_number', tableNumber)
          .single();

        if (error || !data) {
          const isMockTable = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10'].includes(tableNumber.toUpperCase());
          if (isMockTable) {
            setTableValid(true);
            setOrderSource('dine_in', tableNumber.toUpperCase());
          } else {
            setTableValid(false);
          }
        } else if (!data.is_active) {
          setTableValid(false);
        } else {
          setTableValid(true);
          setOrderSource('dine_in', tableNumber);
        }
      } catch (err) {
        const isMockTable = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10'].includes(tableNumber.toUpperCase());
        if (isMockTable) {
          setTableValid(true);
          setOrderSource('dine_in', tableNumber.toUpperCase());
        } else {
          setTableValid(false);
        }
      } finally {
        setCheckingTable(false);
      }
    };

    validateTable();
  }, [tableNumber]);

  // Fetch menu items once table is validated
  useEffect(() => {
    if (tableValid === true) {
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
          console.warn('Error fetching menu from Supabase, falling back to mock menu:', err);
          setMenuItems(MOCK_MENU_ITEMS);
        } finally {
          setLoadingMenu(false);
        }
      };

      fetchMenu();
    }
  }, [tableValid]);

  if (checkingTable) {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-center items-center p-4">
        <div className="flex flex-col items-center gap-4">
          <Leaf className="w-12 h-12 text-accent-green animate-spin" />
          <p className="font-poppins font-medium text-text text-lg">Validating Table {tableNumber}...</p>
        </div>
      </div>
    );
  }

  if (tableValid === false) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="max-w-md w-full text-center space-y-6 bg-surface p-8 rounded-3xl border border-green-100 shadow-sm">
            <div className="w-16 h-16 bg-orange-100 text-warning rounded-2xl flex items-center justify-center mx-auto">
              <AlertCircle className="w-10 h-10" />
            </div>
            <h1 className="font-poppins font-bold text-2xl text-text">Invalid Table Link</h1>
            <p className="text-muted leading-relaxed">
              This table link seems invalid or inactive. Please ask our staff for assistance.
            </p>
            <div className="pt-4 border-t border-green-100 flex items-center justify-center gap-2 text-accent-green font-medium">
              <Phone className="w-5 h-5" />
              <span>Call Staff or Order at Counter</span>
            </div>
            <Link href="/" className="btn-secondary w-full block py-3">
              Go to Homepage
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const filteredItems = menuItems.filter((item) => item.category === activeCategory);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1 pt-20 pb-28">
        {/* Welcome Banner */}
        <section className="bg-gradient-to-br from-green-50 to-lime-50 py-8 px-4 border-b border-green-100">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-accent-green/10 text-accent-green rounded-2xl flex items-center justify-center flex-shrink-0">
                <Leaf className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-poppins font-bold text-2xl text-text">Welcome!</h1>
                <p className="text-muted">You&apos;re ordering for Table <span className="text-accent-green font-semibold">{tableNumber}</span></p>
              </div>
            </div>

            <Link
              href="/cart"
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white border border-green-200 hover:bg-green-50 transition-colors shadow-sm"
            >
              <span className="font-medium text-text">View Table Cart</span>
              {mounted && itemCount > 0 && (
                <span className="bg-accent-green text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>
        </section>

        {/* Menu Section */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex gap-2 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide mb-8" role="tablist" aria-label="Menu categories">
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

          {loadingMenu ? (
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

          {filteredItems.length === 0 && !loadingMenu && (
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
