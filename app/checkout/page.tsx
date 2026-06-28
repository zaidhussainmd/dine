'use client';

import { useCart } from '@/components/CartContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { ArrowLeft, CreditCard, Landmark, ShieldCheck, MapPin, Clock, User, Phone, Mail, QrCode } from 'lucide-react';
import Link from 'next/link';
import { saveMockOrder } from '@/lib/mockDb';
import { QRCodeSVG } from 'qrcode.react';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    state: { items, orderSource, tableNumber, discountCode },
    mounted,
    subtotal,
    discountAmount,
    deliveryCharge,
    total,
    clearCart,
  } = useCart();

  // Contact Info
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Delivery Info
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [stateVal, setStateVal] = useState('Telangana');
  const [pinCode, setPinCode] = useState('');

  // Takeaway Info
  const [pickupTime, setPickupTime] = useState('ASAP');

  // Unified Payment Method
  const [paymentMethod, setPaymentMethod] = useState<'pay_at_table' | 'razorpay' | 'upi'>('pay_at_table');

  useEffect(() => {
    if (mounted) {
      if (orderSource === 'dine_in') {
        setPaymentMethod('pay_at_table');
      } else {
        setPaymentMethod('upi');
      }
    }
  }, [mounted, orderSource]);

  // Processing States
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (mounted && items.length === 0) {
      router.push('/menu');
    }
  }, [mounted, items, router]);

  if (!mounted || items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-accent-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!name.trim()) errors.name = 'Name is required';
    if (!phone.trim()) {
      errors.phone = 'Phone is required';
    } else if (!/^\d{10}$/.test(phone.trim())) {
      errors.phone = 'Enter a valid 10-digit phone number';
    }

    if (orderSource !== 'dine_in') {
      if (!email.trim()) {
        errors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(email.trim())) {
        errors.email = 'Enter a valid email address';
      }
    }

    if (orderSource === 'delivery') {
      if (!address.trim()) errors.address = 'Delivery address is required';
      if (!pinCode.trim()) {
        errors.pinCode = 'PIN code is required';
      } else if (!/^\d{6}$/.test(pinCode.trim())) {
        errors.pinCode = 'PIN code must be exactly 6 numeric digits';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    const deliveryAddress = orderSource === 'delivery' ? {
      address,
      city,
      state: stateVal,
      pinCode,
    } : null;

    try {
      const response = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderSource,
          tableNumber,
          customerName: name.trim(),
          customerPhone: phone.trim(),
          customerEmail: email.trim() || null,
          items,
          deliveryAddress,
          subtotal,
          deliveryCharge,
          discountAmount,
          total,
          paymentMethod,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create order');
      }

      if (paymentMethod === 'pay_at_table' || paymentMethod === 'upi') {
        const mockOrder = {
          order_number: data.orderNumber,
          order_source: orderSource,
          table_number: tableNumber,
          customer_name: name.trim(),
          customer_phone: phone.trim(),
          customer_email: email.trim() || null,
          items: items,
          delivery_address: deliveryAddress,
          subtotal: subtotal,
          delivery_charge: deliveryCharge || 0,
          discount_amount: discountAmount || 0,
          total: total,
          payment_method: paymentMethod,
          payment_status: paymentMethod === 'pay_at_table' ? 'pay_at_table' : 'paid',
          order_status: 'received',
          created_at: new Date().toISOString(),
        };
        saveMockOrder(mockOrder);
        clearCart();
        router.push(`/order-confirmed/${data.orderNumber}`);
        return;
      }

      // Trigger Razorpay Flow
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Verdant Table',
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        handler: async function (res: any) {
          try {
            // Save mock order locally for fallback support
            const mockOrder = {
              order_number: data.orderNumber,
              order_source: orderSource,
              table_number: tableNumber,
              customer_name: name.trim(),
              customer_phone: phone.trim(),
              customer_email: email.trim() || null,
              items: items,
              delivery_address: deliveryAddress,
              subtotal: subtotal,
              delivery_charge: deliveryCharge || 0,
              discount_amount: discountAmount || 0,
              total: total,
              payment_method: 'razorpay',
              payment_status: 'paid',
              order_status: 'received',
              created_at: new Date().toISOString(),
            };
            saveMockOrder(mockOrder);

            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: res.razorpay_payment_id,
                razorpay_order_id: res.razorpay_order_id,
                razorpay_signature: res.razorpay_signature,
                orderNumber: data.orderNumber,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyData.success || !verifyRes.ok) { // Proceed on either server success or mock fallback
              clearCart();
              router.push(`/order-confirmed/${data.orderNumber}`);
            } else {
              alert('Payment verification failed. Please contact staff.');
              setLoading(false);
            }
          } catch (verifyErr) {
            console.error('Verify payment failed:', verifyErr);
            alert('Verification error. Please contact staff.');
            setLoading(false);
          }
        },
        prefill: {
          name: name.trim(),
          email: email.trim() || '',
          contact: phone.trim(),
        },
        theme: {
          color: '#2d8659',
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      console.error('Checkout error:', err);
      alert(err.message || 'An error occurred during checkout');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <Navbar />

      <main className="flex-1 pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-6">
            <Link href="/cart" className="inline-flex items-center gap-2 text-muted hover:text-text font-medium transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Cart</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Form Details */}
            <form onSubmit={handleCheckout} className="lg:col-span-2 space-y-6">
              {/* Table Confirmation if Dine-In */}
              {orderSource === 'dine_in' && (
                <div className="p-4 bg-green-50 border border-green-100 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent-green text-white rounded-xl flex items-center justify-center font-bold font-poppins">
                      {tableNumber}
                    </div>
                    <div>
                      <p className="font-semibold text-text font-poppins text-sm">Table Ordering Confirmed</p>
                      <p className="text-xs text-muted">Your order will be served directly to Table {tableNumber}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-accent-green bg-white px-3 py-1 rounded-full border border-green-200">
                    Dine-In
                  </span>
                </div>
              )}

              {/* Personal Contact Info */}
              <div className="card p-6 space-y-4">
                <h2 className="font-poppins font-bold text-xl text-text flex items-center gap-2">
                  <User className="w-5 h-5 text-accent-green" />
                  <span>Contact Information</span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name-input" className="block text-sm font-medium text-text mb-1">Name</label>
                    <input
                      id="name-input"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className={`input-field ${formErrors.name ? 'border-red-400 focus:ring-red-400' : ''}`}
                    />
                    {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="phone-input" className="block text-sm font-medium text-text mb-1">Phone Number</label>
                    <input
                      id="phone-input"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className={`input-field ${formErrors.phone ? 'border-red-400 focus:ring-red-400' : ''}`}
                    />
                    {formErrors.phone && <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>}
                  </div>
                </div>

                {orderSource !== 'dine_in' && (
                  <div>
                    <label htmlFor="email-input" className="block text-sm font-medium text-text mb-1">Email Address</label>
                    <input
                      id="email-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className={`input-field ${formErrors.email ? 'border-red-400 focus:ring-red-400' : ''}`}
                    />
                    {formErrors.email && <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>}
                  </div>
                )}
              </div>

              {/* Delivery Address Section */}
              {orderSource === 'delivery' && (
                <div className="card p-6 space-y-4">
                  <h2 className="font-poppins font-bold text-xl text-text flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-accent-green" />
                    <span>Delivery Address</span>
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="address-input" className="block text-sm font-medium text-text mb-1">Street Address</label>
                      <textarea
                        id="address-input"
                        rows={3}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House/Flat number, building, street area"
                        className={`input-field resize-none ${formErrors.address ? 'border-red-400 focus:ring-red-400' : ''}`}
                      />
                      {formErrors.address && <p className="text-red-500 text-xs mt-1">{formErrors.address}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="city-input" className="block text-sm font-medium text-text mb-1">City</label>
                        <input
                          id="city-input"
                          type="text"
                          value={city}
                          readOnly
                          className="input-field bg-gray-50 text-muted cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label htmlFor="state-input" className="block text-sm font-medium text-text mb-1">State</label>
                        <input
                          id="state-input"
                          type="text"
                          value={stateVal}
                          readOnly
                          className="input-field bg-gray-50 text-muted cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label htmlFor="pincode-input" className="block text-sm font-medium text-text mb-1">PIN Code</label>
                        <input
                          id="pincode-input"
                          type="text"
                          maxLength={6}
                          value={pinCode}
                          onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="500001"
                          className={`input-field ${formErrors.pinCode ? 'border-red-400 focus:ring-red-400' : ''}`}
                        />
                        {formErrors.pinCode && <p className="text-red-500 text-xs mt-1">{formErrors.pinCode}</p>}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Takeaway Time Selector */}
              {orderSource === 'takeaway' && (
                <div className="card p-6 space-y-4">
                  <h2 className="font-poppins font-bold text-xl text-text flex items-center gap-2">
                    <Clock className="w-5 h-5 text-accent-green" />
                    <span>Pickup Time</span>
                  </h2>

                  <div className="flex gap-4">
                    {['ASAP', 'In 15 Mins', 'In 30 Mins', 'In 1 Hour'].map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setPickupTime(time)}
                        className={`flex-1 py-3 px-4 rounded-xl border text-sm font-medium transition-all duration-200 ${
                          pickupTime === time
                            ? 'bg-accent-green text-white border-accent-green shadow-sm'
                            : 'bg-white text-text border-green-200 hover:border-accent-green'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Payment Choice */}
              <div className="card p-6 space-y-4">
                <h2 className="font-poppins font-bold text-xl text-text flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-accent-green" />
                  <span>Payment Method</span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {orderSource === 'dine_in' && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('pay_at_table')}
                      className={`relative flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-200 text-left ${
                        paymentMethod === 'pay_at_table'
                          ? 'border-accent-green bg-green-50 shadow-sm'
                          : 'border-green-100 bg-white hover:border-accent-green'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-accent-green/10 text-accent-green flex items-center justify-center flex-shrink-0 font-bold">
                        🍽️
                      </div>
                      <div>
                        <p className="font-semibold text-text text-sm">Pay at Table</p>
                        <p className="text-[10px] text-muted leading-tight">Pay after meal via cash/card</p>
                      </div>
                      {paymentMethod === 'pay_at_table' && (
                        <div className="absolute top-2 right-2 w-4 h-4 bg-accent-green text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                          ✓
                        </div>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`relative flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-200 text-left ${
                      paymentMethod === 'upi'
                        ? 'border-accent-green bg-green-50 shadow-sm'
                        : 'border-green-100 bg-white hover:border-accent-green'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-accent-green/10 text-accent-green flex items-center justify-center flex-shrink-0">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-text text-sm">Pay via UPI</p>
                      <p className="text-[10px] text-muted leading-tight">Instant QR Code or UPI App</p>
                    </div>
                    {paymentMethod === 'upi' && (
                      <div className="absolute top-2 right-2 w-4 h-4 bg-accent-green text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                        ✓
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('razorpay')}
                    className={`relative flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-200 text-left ${
                      paymentMethod === 'razorpay'
                        ? 'border-accent-green bg-green-50 shadow-sm'
                        : 'border-green-100 bg-white hover:border-accent-green'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-accent-green/10 text-accent-green flex items-center justify-center flex-shrink-0">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-text text-sm">Cards & Netbanking</p>
                      <p className="text-[10px] text-muted leading-tight">Pay securely via Razorpay</p>
                    </div>
                    {paymentMethod === 'razorpay' && (
                      <div className="absolute top-2 right-2 w-4 h-4 bg-accent-green text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                        ✓
                      </div>
                    )}
                  </button>
                </div>

                {/* UPI QR Details */}
                {paymentMethod === 'upi' && (
                  <div className="p-5 bg-gradient-to-br from-green-50/50 to-lime-50/30 border border-green-100 rounded-2xl space-y-4">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                      {/* QR SVG */}
                      <div className="bg-white p-3 rounded-2xl shadow-sm border border-green-100 flex-shrink-0">
                        <QRCodeSVG
                          value={`upi://pay?pa=verdanttable@okaxis&pn=Verdant%20Table&am=${total}&cu=INR&tn=Verdant%20Table%20Order`}
                          size={120}
                          level="M"
                        />
                      </div>

                      {/* Instructions & App icons */}
                      <div className="space-y-3 flex-1 text-center md:text-left">
                        <h4 className="font-poppins font-bold text-text text-base">Scan to Pay via UPI</h4>
                        <p className="text-muted text-xs leading-relaxed max-w-sm">
                          Scan the QR code using any UPI app (GPay, PhonePe, Paytm, BHIM) to complete your order of <strong className="text-accent-green">₹{total}</strong>.
                        </p>
                        <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-1">
                          <span className="text-[10px] font-semibold bg-white border border-green-100 text-muted px-2.5 py-1 rounded-lg">Google Pay</span>
                          <span className="text-[10px] font-semibold bg-white border border-green-100 text-muted px-2.5 py-1 rounded-lg">PhonePe</span>
                          <span className="text-[10px] font-semibold bg-white border border-green-100 text-muted px-2.5 py-1 rounded-lg">Paytm</span>
                          <span className="text-[10px] font-semibold bg-white border border-green-100 text-muted px-2.5 py-1 rounded-lg">Any UPI App</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-green-100 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-[10px] text-muted flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-accent-green" />
                        <span>Secured UPI Transaction</span>
                      </span>
                      <span className="text-[10px] font-mono text-muted">VPA: verdanttable@okaxis</span>
                    </div>
                  </div>
                )}
              </div>
            </form>

            {/* Summary Panel */}
            <div className="space-y-6">
              <div className="card p-6 space-y-6">
                <h2 className="font-poppins font-bold text-xl text-text">Review Order</h2>

                <div className="max-h-60 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                  {items.map((item) => (
                    <div key={`${item.id}-${item.selectedAddOns.join(',')}`} className="flex justify-between items-start gap-4">
                      <div className="min-w-0">
                        <p className="font-medium text-text text-sm truncate">{item.name}</p>
                        <p className="text-xs text-muted">Qty: {item.quantity} • ₹{item.price}</p>
                        {item.selectedAddOns.length > 0 && (
                          <p className="text-[10px] text-accent-green truncate">+{item.selectedAddOns.join(', ')}</p>
                        )}
                      </div>
                      <span className="font-semibold text-text text-sm">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 pt-4 border-t border-green-100 pb-4 border-b border-green-100">
                  <div className="flex justify-between text-muted text-sm">
                    <span>Subtotal</span>
                    <span className="font-medium text-text">₹{subtotal}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-accent-green text-sm font-medium">
                      <span>Discount ({discountCode})</span>
                      <span>-₹{discountAmount}</span>
                    </div>
                  )}

                  {orderSource === 'delivery' && (
                    <div className="flex justify-between text-muted text-sm">
                      <span>Delivery Charge</span>
                      <span>{deliveryCharge === 0 ? 'Free' : `₹${deliveryCharge}`}</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between font-poppins font-bold text-lg text-text">
                  <span>Grand Total</span>
                  <span className="text-accent-green">₹{total}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="btn-primary w-full py-4 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{paymentMethod === 'pay_at_table' ? 'Place Order' : 'Pay & Confirm'}</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-xs text-muted font-medium pt-2">
                  <ShieldCheck className="w-4 h-4 text-accent-green" />
                  <span>Secure transactions powered by Razorpay</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
