'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Check, Leaf, MessageSquare, RefreshCw, ShoppingBag } from 'lucide-react';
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

interface PageProps {
  params: { orderNumber: string };
}

export default function OrderConfirmedPage({ params }: PageProps) {
  const { orderNumber } = params;
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrder = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setRefreshing(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', orderNumber)
        .single();

      if (!error && data) {
        setOrder(data);
      } else {
        const { getMockOrders } = require('@/lib/mockDb');
        const localOrders = getMockOrders();
        const found = localOrders.find((o: any) => o.order_number === orderNumber);
        if (found) {
          setOrder(found);
        }
      }
    } catch (err) {
      console.warn('Error fetching order from database, trying mock fallback:', err);
      try {
        const { getMockOrders } = require('@/lib/mockDb');
        const localOrders = getMockOrders();
        const found = localOrders.find((o: any) => o.order_number === orderNumber);
        if (found) setOrder(found);
      } catch {}
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrder();

    // 10 seconds polling interval to track status updates automatically
    const interval = setInterval(() => {
      fetchOrder(true);
    }, 10000);

    return () => clearInterval(interval);
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-accent-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="max-w-md w-full text-center space-y-6 bg-surface p-8 rounded-3xl border border-green-100 shadow-sm">
            <h1 className="font-poppins font-bold text-2xl text-text">Order Not Found</h1>
            <p className="text-muted">We couldn&apos;t find an order with number {orderNumber}.</p>
            <Link href="/" className="btn-primary w-full block py-3">
              Go to Homepage
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Define steps and labels based on order source
  const getSteps = () => {
    switch (order.order_source) {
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

  const steps = getSteps();
  const currentStatusIndex = steps.keys.indexOf(order.order_status);

  // Generate estimated times
  const getEstimateText = () => {
    const orderDate = new Date(order.created_at);
    if (order.order_source === 'dine_in') {
      return 'Your freshly prepared food will be brought to your table shortly.';
    } else if (order.order_source === 'takeaway') {
      orderDate.setMinutes(orderDate.getMinutes() + 20);
      const timeStr = orderDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `Your order will be ready for pickup around ${timeStr}.`;
    } else {
      orderDate.setMinutes(orderDate.getMinutes() + 40);
      const timeStr = orderDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `Your order is on its way! Estimated delivery by ${timeStr}.`;
    }
  };

  const getWhatsAppShareLink = () => {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const text = encodeURIComponent(
      `Hi! My Verdant Table order ${order.order_number} is confirmed. Track status here: ${appUrl}/track-order?number=${order.order_number}`
    );
    return `https://wa.me/?text=${text}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1 pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-8">
          {/* Animated Success Badge */}
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 bg-green-100 rounded-full scale-110 animate-ping opacity-25" />
            <div className="w-20 h-20 bg-accent-green rounded-full flex items-center justify-center text-white shadow-lg relative z-10">
              <Check className="w-10 h-10 stroke-[3]" />
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="font-poppins font-bold text-3xl md:text-4xl text-text flex items-center justify-center gap-2">
              Order Confirmed! <Leaf className="w-7 h-7 text-accent-green fill-accent-green/20" />
            </h1>
            <p className="text-xl font-semibold text-accent-green">{order.order_number}</p>
            <p className="text-muted max-w-md mx-auto">{getEstimateText()}</p>
          </div>

          {/* Stepper Status Tracker */}
          <div className="card p-6 md:p-8 space-y-6 text-left">
            <div className="flex items-center justify-between">
              <h2 className="font-poppins font-bold text-lg text-text">Order Status</h2>
              <button
                onClick={() => fetchOrder(true)}
                disabled={refreshing}
                className="flex items-center gap-1.5 text-xs font-semibold text-accent-green hover:underline disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Refreshing...' : 'Refresh Status'}</span>
              </button>
            </div>

            {/* Stepper Visualization */}
            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-4 pt-4">
              {/* Connector Lines for Desktop */}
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
                const isPending = idx > currentStatusIndex;

                return (
                  <div key={key} className="flex md:flex-col items-center gap-4 md:gap-2 flex-1 w-full md:text-center">
                    {/* Circle Indicator */}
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

                    {/* Step Info */}
                    <div>
                      <p
                        className={`font-poppins font-semibold text-sm transition-colors duration-300 ${
                          isActive
                            ? 'text-accent-green'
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

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {order.order_source === 'dine_in' ? (
              <Link href={`/order/table/${order.table_number}`} className="btn-primary inline-flex items-center justify-center gap-2 px-8 py-3.5">
                <ShoppingBag className="w-5 h-5" />
                <span>Order More</span>
              </Link>
            ) : (
              <a
                href={getWhatsAppShareLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center justify-center gap-2 px-8 py-3.5"
              >
                <MessageSquare className="w-5 h-5" />
                <span>Share Update via WhatsApp</span>
              </a>
            )}
            <Link href="/" className="btn-secondary inline-flex items-center justify-center px-8 py-3.5">
              <span>Go to Home</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
