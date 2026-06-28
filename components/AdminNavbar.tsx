'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { LayoutDashboard, ShoppingBag, ClipboardList, Tablet, LogOut, Leaf } from 'lucide-react';
import { useEffect, useState } from 'react';

export function AdminNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Auth gate check
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const isMockLoggedIn = typeof window !== 'undefined' && localStorage.getItem('vt_admin_logged_in') === 'true';
      if (!session && !isMockLoggedIn) {
        router.push('/admin');
      } else {
        setCheckingAuth(false);
      }
    };
    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('vt_admin_logged_in');
    }
    router.push('/admin');
  };

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'Live Orders', icon: ClipboardList },
    { href: '/admin/menu', label: 'Menu Items', icon: ShoppingBag },
    { href: '/admin/tables', label: 'Manage Tables', icon: Tablet },
  ];

  if (checkingAuth) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <header className="bg-white border-b border-green-100 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent-green text-white flex items-center justify-center">
              <Leaf className="w-5 h-5" />
            </div>
            <span className="font-poppins font-bold text-lg text-text">VT Staff Portal</span>
          </div>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-green-50 text-accent-green'
                      : 'text-muted hover:text-text hover:bg-surface'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden flex justify-around border-t border-green-50 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 text-[10px] font-medium p-1 transition-colors ${
                  isActive ? 'text-accent-green' : 'text-muted hover:text-text'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label.split(' ')[0]}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
