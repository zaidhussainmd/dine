'use client';

import { useRouter } from 'next/navigation';
import { useCart } from './CartContext';
import { Package, Truck, Coffee } from 'lucide-react';
import { useState } from 'react';

const TABLES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10'];

export function OrderTypeToggle() {
  const router = useRouter();
  const { setOrderSource, orderSource, tableNumber } = useCart();
  const [showTableSelector, setShowTableSelector] = useState(false);

  const handleSelect = (source: 'takeaway' | 'delivery') => {
    setShowTableSelector(false);
    setOrderSource(source);
    router.push('/menu');
  };

  const handleDineInClick = () => {
    setShowTableSelector(true);
  };

  const handleSelectTable = (table: string) => {
    setOrderSource('dine_in', table);
    router.push(`/order/table/${table}`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-center gap-4" role="group" aria-label="Select order type">
        {/* Takeaway Button */}
        <button
          onClick={() => handleSelect('takeaway')}
          className={`relative flex flex-col items-center gap-2 px-6 py-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer min-w-[130px] ${
            orderSource === 'takeaway' && !showTableSelector
              ? 'border-accent-green bg-green-50 shadow-sm'
              : 'border-green-200 bg-white hover:border-accent-green hover:bg-green-50'
          }`}
          aria-pressed={orderSource === 'takeaway' && !showTableSelector}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-accent-green text-white">
            <Package className="w-6 h-6" aria-hidden="true" />
          </div>
          <span className="font-poppins font-semibold text-text">Takeaway</span>
          <span className="text-xs text-muted">Pick up yourself</span>
          {orderSource === 'takeaway' && !showTableSelector && (
            <div className="absolute -top-2 -right-2 w-5 h-5 bg-accent-green text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md">
              ✓
            </div>
          )}
        </button>

        {/* Delivery Button */}
        <button
          onClick={() => handleSelect('delivery')}
          className={`relative flex flex-col items-center gap-2 px-6 py-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer min-w-[130px] ${
            orderSource === 'delivery' && !showTableSelector
              ? 'border-accent-green bg-green-50 shadow-sm'
              : 'border-green-200 bg-white hover:border-accent-green hover:bg-green-50'
          }`}
          aria-pressed={orderSource === 'delivery' && !showTableSelector}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-accent-lime text-white">
            <Truck className="w-6 h-6" aria-hidden="true" />
          </div>
          <span className="font-poppins font-semibold text-text">Delivery</span>
          <span className="text-xs text-muted">Delivered to you</span>
          {orderSource === 'delivery' && !showTableSelector && (
            <div className="absolute -top-2 -right-2 w-5 h-5 bg-accent-lime text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md">
              ✓
            </div>
          )}
        </button>

        {/* Dine-In Button */}
        <button
          onClick={handleDineInClick}
          className={`relative flex flex-col items-center gap-2 px-6 py-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer min-w-[130px] ${
            orderSource === 'dine_in' || showTableSelector
              ? 'border-accent-green bg-green-50 shadow-sm'
              : 'border-green-200 bg-white hover:border-accent-green hover:bg-green-50'
          }`}
          aria-pressed={orderSource === 'dine_in' || showTableSelector}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-green-700 text-white">
            <Coffee className="w-6 h-6" aria-hidden="true" />
          </div>
          <span className="font-poppins font-semibold text-text">Dine-In</span>
          <span className="text-xs text-muted">Scan QR or select T#</span>
          {(orderSource === 'dine_in' || showTableSelector) && (
            <div className="absolute -top-2 -right-2 w-5 h-5 bg-green-700 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md">
              ✓
            </div>
          )}
        </button>
      </div>

      {/* Table Selector Details */}
      {showTableSelector && (
        <div className="max-w-md mx-auto p-6 bg-surface border border-green-100 rounded-3xl space-y-4 shadow-inner animate-slide-up">
          <p className="font-poppins font-semibold text-text text-sm text-center">
            Please select your table number:
          </p>
          <div className="grid grid-cols-5 gap-2.5">
            {TABLES.map((table) => (
              <button
                key={table}
                onClick={() => handleSelectTable(table)}
                className={`py-2.5 rounded-xl text-sm font-bold font-poppins transition-all duration-200 shadow-sm border ${
                  tableNumber === table && orderSource === 'dine_in'
                    ? 'bg-accent-green text-white border-accent-green scale-105'
                    : 'bg-white text-text border-green-200 hover:border-accent-green hover:bg-green-50'
                }`}
              >
                {table}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}