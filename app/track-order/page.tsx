'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Search, MapPin, Package, Clock, Phone, AlertCircle, RefreshCw, Leaf } from 'lucide-react';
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

function TrackingForm() {
  const searchParams = useSearchParams();
  const [orderNumberInput, setOrderNumberInput] = useState('');
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrder = async (orderNum: string, isPoll = false) => {
    if (!orderNum) return;
    if (isPoll) setRefreshing(true);
    else setLoading(true);
    
    setError('');

    try {
      const { data, error: dbError } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', orderNum.trim().toUpperCase())
        .maybeSingle();

      if (dbError) throw dbError;

      if (!data) {
        const { getMockOrders } = require('@/lib/mockDb');
        const localOrders = getMockOrders();
        const found = localOrders.find((o: any) => o.order_number === orderNum.trim().toUpperCase());
        if (found) {
          setOrder(found);
        } else {
          setError(`Order ${orderNum.trim().toUpperCase()} not found. Please verify your order number.`);
          setOrder(null);
        }
      } else {
        setOrder(data);
      }
    } catch (err) {
      console.warn('Error tracking order from database, trying mock fallback:', err);
      try {
        const { getMockOrders } = require('@/lib/mockDb');
        const localOrders = getMockOrders();
        const found = localOrders.find((o: any) => o.order_number === orderNum.trim().toUpperCase());
        if (found) {
          setOrder(found);
        } else {
          setError(`Order ${orderNum.trim().toUpperCase()} not found. Please verify your order number.`);
        }
      } catch {
        setError('An error occurred while retrieving order details.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Check URL query parameters on mount
  useEffect(() => {
    const num = searchParams?.get('number');
    if (num) {
      setOrderNumberInput(num);
      fetchOrder(num);
    }
  }, [searchParams]);

  // Set up auto polling if order is active
  useEffect(() => {
    if (!order) return;
    
    // Stop polling if order has reached final terminal status
    const isTerminal = 
      order.order_status === 'served' || 
      order.order_status === 'delivered' || 
      order.order_status === 'ready_for_pickup'; // For takeaway, customer picks it up so ready_for_pickup is practically the end state on dashboard
    
    if (isTerminal) return;

    const interval = setInterval(() => {
      fetchOrder(order.order_number, true);
    }, 10000);

    return () => clearInterval(interval);
  }, [order]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderNumberInput.trim()) {
      fetchOrder(orderNumberInput);
    }
  };

  const getSteps = (source: string) => {
    switch (source) {
      case 'dine_in':
        return {
          keys: ['received', 'preparing', 'ready', 'served'],
          labels: ['Received', 'Preparing', 'Ready to Serve', 'Served'],
        };
      case 'takeaway':
        return {
          keys: ['received', 'preparing', 'ready_for_pickup'],
          labels: ['Received', 'Preparing', 'Ready for Pickup'],
        };
      case 'delivery':
      default:
        return {
          keys: ['received', 'preparing', 'out_for_delivery', 'delivered'],
          labels: ['Received', 'Preparing', 'Out for Delivery', 'Delivered'],
        };
    }
  };

  const steps = order ? getSteps(order.order_source) : null;
  const currentStatusIndex = order && steps ? steps.keys.indexOf(order.order_status) : -1;

  return (
    <div className="space-y-8">
      {/* Search Bar */}
      <form onSubmit={handleSubmit} className="bg-surface p-6 rounded-3xl border border-green-100 max-w-xl mx-auto shadow-sm">
        <h2 className="font-poppins font-semibold text-text text-lg mb-4 text-center">Track your food in real-time</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={orderNumberInput}
            onChange={(e) => setOrderNumberInput(e.target.value)}
            placeholder="Enter Order Number (e.g. VT1234)"
            className="input-field uppercase flex-1"
          />
          <button
            type="submit"
            disabled={loading || !orderNumberInput.trim()}
            className="btn-primary px-6 flex items-center gap-2"
          >
            <Search className="w-5 h-5" />
            <span className="hidden sm:inline">Track</span>
          </button>
        </div>
      </form>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-accent-green border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="max-w-md mx-auto p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl flex gap-3 items-center">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Tracking Details */}
      {order && !loading && steps && (
        <div className="card p-6 md:p-8 max-w-2xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-green-50 pb-4 gap-3">
            <div>
              <p className="text-xs text-muted font-medium uppercase tracking-wider">Tracking Order</p>
              <h3 className="font-poppins font-bold text-xl text-accent-green">{order.order_number}</h3>
            </div>
            <button
              type="button"
              onClick={() => fetchOrder(order.order_number, true)}
              disabled={refreshing}
              className="flex items-center gap-1.5 text-xs font-semibold text-accent-green hover:underline disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>

          {/* Details Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm bg-surface p-4 rounded-2xl border border-green-100">
            <div className="space-y-2">
              <p className="text-text"><span className="font-semibold">Customer:</span> {order.customer_name}</p>
              <p className="text-text"><span className="font-semibold">Order Source:</span> {
                order.order_source === 'dine_in' ? `Dine-in (Table ${order.table_number})` :
                order.order_source === 'takeaway' ? 'Takeaway' : 'Delivery'
              }</p>
            </div>
            <div className="space-y-2">
              <p className="text-text"><span className="font-semibold">Payment Status:</span> <span className="capitalize">{order.payment_status}</span></p>
              <p className="text-text"><span className="font-semibold">Placed at:</span> {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>

          {/* Stepper Status */}
          <div className="space-y-4">
            <h4 className="font-poppins font-bold text-base text-text">Progress Timeline</h4>

            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-4 pt-4">
              <div className="hidden md:block absolute left-8 right-8 top-8 h-1 bg-green-100 -z-10">
                <div
                  className="h-full bg-accent-green transition-all duration-500"
                  style={{
                    width: `${
                      currentStatusIndex <= 0
                        ? 0
                        : (currentStatusIndex / (steps.keys.length - 1)) * 100
                    }%`,
                  }}
                />
              </div>

              {steps.keys.map((key, idx) => {
                const isCompleted = idx < currentStatusIndex;
                const isActive = idx === currentStatusIndex;

                return (
                  <div key={key} className="flex md:flex-col items-center gap-4 md:gap-2 flex-1 w-full md:text-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all duration-300 ${
                        isCompleted
                          ? 'bg-accent-green border-accent-green text-white shadow-md'
                          : isActive
                          ? 'bg-white border-accent-green text-accent-green ring-4 ring-green-100 shadow-md animate-pulse-soft'
                          : 'bg-white border-green-200 text-muted'
                      }`}
                    >
                      {isCompleted ? '✓' : idx + 1}
                    </div>

                    <div>
                      <p
                        className={`font-poppins font-semibold text-sm transition-colors duration-300 ${
                          isActive
                            ? 'text-accent-green font-bold'
                            : isCompleted
                            ? 'text-text font-medium'
                            : 'text-muted'
                        }`}
                      >
                        {steps.labels[idx]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Items Summary */}
          <div className="pt-4 border-t border-green-50 space-y-3">
            <h4 className="font-poppins font-semibold text-sm text-text">Ordered Items</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-xs">
                  <div>
                    <p className="font-medium text-text">{item.name} <span className="text-muted">x{item.quantity}</span></p>
                    {item.selectedAddOns?.length > 0 && (
                      <p className="text-[10px] text-accent-green">+{item.selectedAddOns.join(', ')}</p>
                    )}
                  </div>
                  <span className="font-semibold text-text">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-poppins font-bold text-sm text-text pt-2 border-t border-green-50">
              <span>Total Paid</span>
              <span className="text-accent-green">₹{order.total}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1 pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center space-y-3 mb-10">
            <h1 className="font-poppins font-bold text-3xl md:text-4xl text-text">Track Your Order</h1>
            <p className="text-muted max-w-md mx-auto">
              Follow your meal&apos;s journey from our organic kitchen straight to your table or doorstep.
            </p>
          </div>

          <Suspense fallback={
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-accent-green border-t-transparent rounded-full animate-spin" />
            </div>
          }>
            <TrackingForm />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
