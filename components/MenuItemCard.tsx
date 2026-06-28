'use client';

import Image from 'next/image';
import { Plus, ChevronRight, X } from 'lucide-react';
import { useState } from 'react';
import { useCart } from './CartContext';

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

interface MenuItemCardProps {
  item: MenuItem;
}

export function MenuItemCard({ item }: MenuItemCardProps) {
  const { addItem } = useCart();
  const [showAddons, setShowAddons] = useState(false);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);

  const hasAddons = item.available_addons && item.available_addons.length > 0;

  const handleAddOnChange = (addonName: string, checked: boolean) => {
    setSelectedAddOns((prev) =>
      checked ? [...prev, addonName] : prev.filter((a) => a !== addonName)
    );
  };

  const handleAddToCart = () => {
    if (hasAddons) {
      addItem(
        {
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image_url,
          selectedAddOns: [],
        },
        selectedAddOns
      );
      setSelectedAddOns([]);
      setShowAddons(false);
    } else {
      addItem(
        {
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image_url,
          selectedAddOns: [],
        },
        []
      );
    }
  };

  return (
    <article className="card group">
      <div className="relative aspect-square overflow-hidden">
        <Image
          src={item.image_url}
          alt={item.name}
          fill
          unoptimized={true}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {!item.in_stock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-warning text-white px-4 py-2 rounded-xl font-medium">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        <h3 className="font-poppins font-semibold text-lg text-text">{item.name}</h3>
        <p className="text-muted text-sm line-clamp-2">{item.description}</p>

        <div className="flex items-center justify-between pt-2">
          <span className="font-poppins font-bold text-xl text-accent-green">₹{item.price}</span>
          {hasAddons ? (
            <button
              onClick={() => setShowAddons(true)}
              disabled={!item.in_stock}
              className="btn-primary px-4 py-2 text-sm"
            >
              Customize
            </button>
          ) : (
            <button
              onClick={handleAddToCart}
              disabled={!item.in_stock}
              className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add
            </button>
          )}
        </div>
      </div>

      {hasAddons && showAddons && (
        <div className="fixed inset-0 z-50 flex items-end justify-center pb-0 md:items-center md:justify-center" role="dialog" aria-modal="true" aria-labelledby="addons-title">
          <div className="absolute inset-0 bg-black/50 md:hidden" onClick={() => setShowAddons(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden animate-slide-up md:max-h-[90vh] md:overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-green-100 px-6 py-4 flex items-center justify-between">
              <h2 id="addons-title" className="font-poppins font-semibold text-lg text-text">Customize {item.name}</h2>
              <button onClick={() => setShowAddons(false)} className="p-2 rounded-xl hover:bg-surface transition-colors" aria-label="Close">
                <X className="w-5 h-5 text-muted" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              {item.available_addons.map((addon) => (
                <label key={addon.name} className="flex items-center justify-between gap-4 cursor-pointer p-3 rounded-xl hover:bg-surface transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-text">{addon.name}</span>
                      <span className="font-semibold text-accent-green">
                        {addon.price === 0 ? 'Free' : `+₹${addon.price}`}
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedAddOns.includes(addon.name)}
                    onChange={(e) => handleAddOnChange(addon.name, e.target.checked)}
                    className="addon-checkbox flex-shrink-0"
                    aria-label={`Add ${addon.name}`}
                  />
                </label>
              ))}

              <div className="pt-4 border-t border-green-100">
                <button
                  onClick={handleAddToCart}
                  disabled={!item.in_stock}
                  className="btn-primary w-full py-3 text-lg"
                >
                  Add to Cart
                </button>
                <button
                  onClick={() => setShowAddons(false)}
                  className="btn-secondary w-full py-3 text-lg mt-3"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}