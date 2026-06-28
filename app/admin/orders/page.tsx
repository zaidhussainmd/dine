'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { AdminNavbar } from '@/components/AdminNavbar';
import { Footer } from '@/components/Footer';
import { RefreshCw, ChevronDown, ChevronUp, User, Phone, MapPin, Tag, Wifi } from 'lucide-react';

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
  customer_email: string | null;
  items: OrderItem[];
  subtotal: number;
  delivery_charge: number;
  discount_amount: number;
  total: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  delivery_address: {
    address: string;
    city: string;
    state: string;
    pinCode: string;
  } | null;
  created_at: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'dine_in' | 'takeaway' | 'delivery'>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
  const [newOrderFlash, setNewOrderFlash] = useState(false);

  const fetchOrders = useCallback(async (showIndicator = false) => {
    if (showIndicator) setRefreshing(true);
    else setLoading(true);

    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!data || data.length === 0) {
        const { getMockOrders } = require('@/lib/mockDb');
        const mockOrders = getMockOrders();
        setOrders((prev) => {
          if (mockOrders.length > prev.length) {
            setNewOrderFlash(true);
            setTimeout(() => setNewOrderFlash(false), 3000);
          }
          return mockOrders;
        });
      } else {
        setOrders((prev) => {
          if (data.length > prev.length) {
            setNewOrderFlash(true);
            setTimeout(() => setNewOrderFlash(false), 3000);
          }
          return data;
        });
      }
    } catch (err) {
      console.warn('Error fetching orders, using mock fallback:', err);
      try {
        const { getMockOrders } = require('@/lib/mockDb');
        setOrders(getMockOrders());
      } catch {
        setOrders([]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLastRefreshed(new Date());
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    // Poll every 5 seconds for near-real-time updates
    const interval = setInterval(() => fetchOrders(true), 5000);

    // Listen for cross-tab localStorage changes (new orders from customer browser)
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'verdant_table_mock_orders') {
        fetchOrders(true);
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorage);
    };
  }, [fetchOrders]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (targetOrder) {
        const { updateMockOrderStatus } = require('@/lib/mockDb');
        updateMockOrderStatus(targetOrder.order_number, newStatus);
      }

      const response = await fetch('/api/admin/update-order-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          status: newStatus,
        }),
      });

      // Update local state directly
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status: newStatus } : o))
      );
    } catch (err: any) {
      console.warn('Error updating status, updating locally instead:', err);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status: newStatus } : o))
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'all') return true;
    return order.order_source === activeTab;
  });

  const getStatusOptions = (source: string) => {
    switch (source) {
      case 'dine_in':
        return [
          { value: 'received', label: 'Received' },
          { value: 'preparing', label: 'Preparing' },
          { value: 'ready', label: 'Ready' },
          { value: 'served', label: 'Served' },
        ];
      case 'takeaway':
        return [
          { value: 'received', label: 'Received' },
          { value: 'preparing', label: 'Preparing' },
          { value: 'ready_for_pickup', label: 'Ready for Pickup' },
        ];
      case 'delivery':
      default:
        return [
          { value: 'received', label: 'Received' },
          { value: 'preparing', label: 'Preparing' },
          { value: 'out_for_delivery', label: 'Out for Delivery' },
          { value: 'delivered', label: 'Delivered' },
        ];
    }
  };

  const toggleExpand = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AdminNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full space-y-6">

        {/* New Order Flash Banner */}
        {newOrderFlash && (
          <div className="flex items-center gap-3 px-5 py-3 bg-accent-green text-white rounded-2xl shadow-lg animate-slide-down font-semibold text-sm">
            <span className="text-lg">🔔</span>
            <span>New order received!</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-poppins font-bold text-3xl text-text">Live Orders</h1>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-green opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent-green"></span>
                </span>
                <span className="text-xs font-semibold text-accent-green">Auto-updating every 5s</span>
              </div>
              <span className="text-muted text-xs">
                Last updated: {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          </div>
          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="btn-secondary px-4 py-2 text-sm flex items-center gap-1.5 self-start sm:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Now'}</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-green-100 pb-px overflow-x-auto">
          {['all', 'dine_in', 'takeaway', 'delivery'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`whitespace-nowrap px-6 py-3 font-semibold border-b-2 transition-all duration-200 ${
                activeTab === tab
                  ? 'border-accent-green text-accent-green'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              {tab === 'all' && `All Orders (${orders.length})`}
              {tab === 'dine_in' && `Dine-In (${orders.filter(o => o.order_source === 'dine_in').length})`}
              {tab === 'takeaway' && `Takeaway (${orders.filter(o => o.order_source === 'takeaway').length})`}
              {tab === 'delivery' && `Delivery (${orders.filter(o => o.order_source === 'delivery').length})`}
            </button>
          ))}
        </div>

        {/* Orders Table/List */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card p-6 h-16 animate-pulse bg-green-50" />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="card text-center py-16 bg-surface p-8 border border-green-100 max-w-md mx-auto">
            <p className="text-muted">No orders found under this tab.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const isExpanded = expandedOrderId === order.id;
              const statusOptions = getStatusOptions(order.order_source);

              return (
                <div
                  key={order.id}
                  className={`card border transition-all duration-200 ${
                    isExpanded ? 'border-accent-green ring-1 ring-accent-green' : 'border-green-100'
                  }`}
                >
                  {/* Summary Bar */}
                  <div
                    onClick={() => toggleExpand(order.id)}
                    className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-surface/30 select-none"
                  >
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="font-poppins font-bold text-lg text-accent-green">
                        {order.order_number}
                      </span>
                      {order.order_source === 'dine_in' ? (
                        <span className="badge-green">Table {order.table_number}</span>
                      ) : (
                        <span className="badge-blue capitalize">{order.order_source}</span>
                      )}
                      <span className="font-semibold text-text">{order.customer_name}</span>
                      <span className="text-xs text-muted">
                        {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-6" onClick={(e) => e.stopPropagation()}>
                      <div className="font-bold text-text text-base">₹{order.total}</div>

                      {/* Dropdown status update */}
                      <div className="relative">
                        <select
                          value={order.order_status}
                          disabled={updatingId === order.id}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="bg-surface text-text font-semibold px-3 py-2 rounded-xl text-xs border border-green-200 focus:outline-none focus:ring-2 focus:ring-accent-green cursor-pointer uppercase"
                        >
                          {statusOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        onClick={() => toggleExpand(order.id)}
                        className="p-1 text-muted hover:text-text"
                        aria-label={isExpanded ? 'Collapse' : 'Expand'}
                      >
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Details Panel */}
                  {isExpanded && (
                    <div className="border-t border-green-50 p-6 bg-surface/10 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                        {/* Contact details */}
                        <div className="space-y-3">
                          <h4 className="font-poppins font-bold text-text uppercase tracking-wider text-xs">Customer Details</h4>
                          <div className="space-y-2 text-muted">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-accent-green" />
                              <span className="text-text font-medium">{order.customer_name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-accent-green" />
                              <span>{order.customer_phone}</span>
                            </div>
                            {order.customer_email && (
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-accent-green">@</span>
                                <span>{order.customer_email}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Delivery address / Time */}
                        <div className="space-y-3">
                          <h4 className="font-poppins font-bold text-text uppercase tracking-wider text-xs">Order Context</h4>
                          <div className="space-y-2 text-muted">
                            <p><span className="font-semibold text-text">Source:</span> <span className="capitalize">{order.order_source}</span></p>
                            {order.order_source === 'dine_in' && (
                              <p><span className="font-semibold text-text">Serving Table:</span> {order.table_number}</p>
                            )}
                            {order.order_source === 'delivery' && order.delivery_address && (
                              <div className="flex gap-2">
                                <MapPin className="w-4 h-4 text-accent-green flex-shrink-0 mt-0.5" />
                                <div>
                                  <p className="text-text font-medium">{order.delivery_address.address}</p>
                                  <p>{order.delivery_address.city}, {order.delivery_address.state} - {order.delivery_address.pinCode}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Payment details */}
                        <div className="space-y-3">
                          <h4 className="font-poppins font-bold text-text uppercase tracking-wider text-xs">Payment Information</h4>
                          <div className="space-y-2 text-muted">
                            <p><span className="font-semibold text-text">Method:</span> <span className="capitalize">{order.payment_method.replace(/_/g, ' ')}</span></p>
                            <p>
                              <span className="font-semibold text-text">Status:</span>{' '}
                              <span className={`inline-flex px-2 py-0.5 text-xs font-bold rounded-md capitalize ${
                                order.payment_status === 'paid' ? 'bg-green-100 text-green-800' :
                                order.payment_status === 'pay_at_table' ? 'bg-blue-100 text-blue-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {order.payment_status.replace(/_/g, ' ')}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Items table */}
                      <div className="space-y-3">
                        <h4 className="font-poppins font-bold text-text uppercase tracking-wider text-xs">Ordered Items</h4>
                        <div className="border border-green-50 rounded-xl overflow-hidden bg-white">
                          <table className="min-w-full divide-y divide-green-50 text-left text-xs">
                            <thead className="bg-surface text-text font-poppins font-semibold">
                              <tr>
                                <th className="px-4 py-3">Item Name</th>
                                <th className="px-4 py-3">Add-Ons</th>
                                <th className="px-4 py-3 text-center">Qty</th>
                                <th className="px-4 py-3 text-right">Price</th>
                                <th className="px-4 py-3 text-right">Subtotal</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-green-50 bg-white">
                              {order.items.map((item, idx) => (
                                <tr key={idx} className="hover:bg-surface/20">
                                  <td className="px-4 py-3 font-semibold text-text">{item.name}</td>
                                  <td className="px-4 py-3">
                                    {item.selectedAddOns?.length > 0 ? (
                                      <div className="flex flex-wrap gap-1">
                                        {item.selectedAddOns.map((addon) => (
                                          <span key={addon} className="bg-green-50 text-accent-green px-1.5 py-0.5 rounded border border-green-100 text-[10px]">
                                            {addon}
                                          </span>
                                        ))}
                                      </div>
                                    ) : (
                                      <span className="text-muted italic">None</span>
                                    )}
                                  </td>
                                  <td className="px-4 py-3 text-center font-medium text-text">{item.quantity}</td>
                                  <td className="px-4 py-3 text-right">₹{item.price}</td>
                                  <td className="px-4 py-3 text-right font-bold text-text">₹{item.price * item.quantity}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Summary financials */}
                      <div className="flex justify-end pt-4 border-t border-green-50">
                        <div className="w-64 space-y-2 text-sm text-right">
                          <div className="flex justify-between text-muted">
                            <span>Subtotal:</span>
                            <span className="font-semibold text-text">₹{order.subtotal}</span>
                          </div>
                          {order.discount_amount > 0 && (
                            <div className="flex justify-between text-accent-green font-semibold">
                              <span className="flex items-center gap-1 justify-end">
                                <Tag className="w-4 h-4" />
                                <span>Discount:</span>
                              </span>
                              <span>-₹{order.discount_amount}</span>
                            </div>
                          )}
                          {order.delivery_charge > 0 && (
                            <div className="flex justify-between text-muted">
                              <span>Delivery Charge:</span>
                              <span className="font-semibold text-text">₹{order.delivery_charge}</span>
                            </div>
                          )}
                          <div className="flex justify-between font-poppins font-bold text-base border-t border-green-100 pt-2 text-text">
                            <span>Grand Total:</span>
                            <span className="text-accent-green">₹{order.total}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
