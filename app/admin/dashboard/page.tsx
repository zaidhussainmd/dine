'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { AdminNavbar } from '@/components/AdminNavbar';
import { Footer } from '@/components/Footer';
import { ShoppingBag, TrendingUp, Users, Clock, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  selectedAddOns: string[];
}

interface OrderData {
  id: string;
  order_number: string;
  order_source: 'dine_in' | 'takeaway' | 'delivery';
  table_number: string | null;
  customer_name: string;
  customer_phone: string;
  items: OrderItem[];
  total: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  created_at: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    todayOrdersCount: 0,
    pendingOrdersCount: 0,
    todayRevenue: 0,
    activeTablesCount: 0,
  });
  const [recentOrders, setRecentOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const fetchDashboardData = useCallback(async () => {
    try {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      // Fetch today's orders
      let todayOrders: any[] = [];
      let pendingOrders: any[] = [];
      let activeTablesCount = 10;
      let recent: any[] = [];

      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .gte('created_at', todayStart.toISOString());
        if (!error && data && data.length > 0) todayOrders = data;
      } catch {}

      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .not('order_status', 'in', '("served","delivered")');
        if (!error && data && data.length > 0) pendingOrders = data;
      } catch {}

      try {
        const { count, error } = await supabase
          .from('tables')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true);
        if (!error && count !== null) activeTablesCount = count;
      } catch {}

      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);
        if (!error && data && data.length > 0) recent = data;
      } catch {}

      // Fallback check
      if (todayOrders.length === 0 && pendingOrders.length === 0) {
        const { getMockOrders } = require('@/lib/mockDb');
        const localOrders = getMockOrders();
        todayOrders = localOrders.filter((o: any) => new Date(o.created_at) >= todayStart);
        pendingOrders = localOrders.filter((o: any) => !['served', 'delivered'].includes(o.order_status));
        recent = [...localOrders].sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 10);
      }

      // Calculate Revenue (paid/dine_in pay_at_table orders)
      const revenue = todayOrders.reduce((sum, order) => {
        const isPaid = order.payment_status === 'paid' || order.payment_status === 'pay_at_table';
        return isPaid ? sum + Number(order.total) : sum;
      }, 0);

      const pendingCount = pendingOrders.length;

      setStats({
        todayOrdersCount: todayOrders.length,
        pendingOrdersCount: pendingCount,
        todayRevenue: Math.round(revenue),
        activeTablesCount: activeTablesCount,
      });

      setRecentOrders(recent);
      setLastRefreshed(new Date());
    } catch (err) {
      console.warn('Error fetching dashboard stats, using mock fallback:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    // Refresh every 5 seconds
    const interval = setInterval(fetchDashboardData, 5000);

    // React to cross-tab new orders immediately
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'verdant_table_mock_orders') fetchDashboardData();
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorage);
    };
  }, [fetchDashboardData]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AdminNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full space-y-8">
        <div>
          <h1 className="font-poppins font-bold text-3xl text-text">Dashboard</h1>
          <div className="flex items-center gap-3 mt-1">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-green opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent-green"></span>
              </span>
              <span className="text-xs font-semibold text-accent-green">Live — auto-updates every 5s</span>
            </div>
            <span className="text-muted text-xs">
              Last updated: {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card p-6 h-28 animate-pulse bg-green-50" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Today's Revenue */}
            <div className="card p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-muted">Today&apos;s Revenue</p>
                <p className="font-poppins font-bold text-2xl text-accent-green">₹{stats.todayRevenue}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 text-accent-green rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            {/* Today's Orders */}
            <div className="card p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-muted">Today&apos;s Orders</p>
                <p className="font-poppins font-bold text-2xl text-text">{stats.todayOrdersCount}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 text-accent-green rounded-2xl flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
            </div>

            {/* Pending Orders */}
            <div className="card p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-muted">Pending Orders</p>
                <p className="font-poppins font-bold text-2xl text-text">{stats.pendingOrdersCount}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 text-warning rounded-2xl flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
            </div>

            {/* Active Tables */}
            <div className="card p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-muted">Active Tables</p>
                <p className="font-poppins font-bold text-2xl text-text">{stats.activeTablesCount}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 text-accent-green rounded-2xl flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </div>
        )}

        {/* Recent Orders log */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-poppins font-bold text-xl text-text">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="flex items-center gap-1.5 text-sm font-semibold text-accent-green hover:underline"
            >
              <span>View All Orders</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="card overflow-x-auto border border-green-100 shadow-sm">
            <table className="min-w-full divide-y divide-green-50 text-left text-sm">
              <thead className="bg-surface font-poppins font-semibold text-text">
                <tr>
                  <th className="px-6 py-4">Order #</th>
                  <th className="px-6 py-4">Source</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-green-50 bg-white">
                {loading ? (
                  [...Array(3)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4 h-12 bg-green-50/50" colSpan={6} />
                    </tr>
                  ))
                ) : recentOrders.length === 0 ? (
                  <tr>
                    <td className="px-6 py-12 text-center text-muted" colSpan={6}>
                      No orders placed today yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-surface/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-accent-green">
                        {order.order_number}
                      </td>
                      <td className="px-6 py-4">
                        {order.order_source === 'dine_in' ? (
                          <span className="badge-green">Table {order.table_number}</span>
                        ) : (
                          <span className="badge-blue capitalize">{order.order_source}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-medium text-text">
                        {order.customer_name}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                          order.order_status === 'served' || order.order_status === 'delivered' || order.order_status === 'ready_for_pickup'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-orange-100 text-warning'
                        }`}>
                          {order.order_status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          order.payment_status === 'paid'
                            ? 'bg-green-100 text-green-800'
                            : order.payment_status === 'pay_at_table'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {order.payment_status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-text">
                        ₹{order.total}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
