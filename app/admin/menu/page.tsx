'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { AdminNavbar } from '@/components/AdminNavbar';
import { Footer } from '@/components/Footer';
import { Plus, Edit2, Trash2, X, PlusCircle, CheckCircle, AlertCircle } from 'lucide-react';
import Image from 'next/image';

interface Addon {
  name: string;
  price: number;
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  available_addons: Addon[];
  in_stock: boolean;
}

const CATEGORIES = ['Bowls', 'Smoothies', 'Sandwiches', 'Mains', 'Beverages'];

export default function AdminMenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [imageUrl, setImageUrl] = useState('');
  const [inStock, setInStock] = useState(true);
  const [addons, setAddons] = useState<Addon[]>([]);

  // Addon Temp Fields
  const [tempAddonName, setTempAddonName] = useState('');
  const [tempAddonPrice, setTempAddonPrice] = useState('');

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('category')
        .order('name');

      if (error) throw error;
      setMenuItems(data || []);
    } catch (err) {
      console.error('Error fetching menu items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setPrice('');
    setCategory(CATEGORIES[0]);
    setImageUrl('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'); // default realistic image
    setInStock(true);
    setAddons([]);
    setTempAddonName('');
    setTempAddonPrice('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description);
    setPrice(item.price.toString());
    setCategory(item.category);
    setImageUrl(item.image_url);
    setInStock(item.in_stock);
    setAddons(item.available_addons || []);
    setTempAddonName('');
    setTempAddonPrice('');
    setModalOpen(true);
  };

  const handleToggleStock = async (itemId: string, currentStock: boolean) => {
    try {
      const { error } = await supabase
        .from('menu_items')
        .update({ in_stock: !currentStock })
        .eq('id', itemId);

      if (error) throw error;
      setMenuItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, in_stock: !currentStock } : item))
      );
    } catch (err) {
      console.error('Error toggling stock:', err);
      alert('Failed to update stock status');
    }
  };

  const handleAddAddon = () => {
    if (!tempAddonName.trim()) return;
    const priceVal = tempAddonPrice ? Number(tempAddonPrice) : 0;
    setAddons((prev) => [...prev, { name: tempAddonName.trim(), price: priceVal }]);
    setTempAddonName('');
    setTempAddonPrice('');
  };

  const handleRemoveAddon = (index: number) => {
    setAddons((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !price || !imageUrl.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    const itemData = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category,
      image_url: imageUrl.trim(),
      in_stock: inStock,
      available_addons: addons,
    };

    try {
      if (editingItem) {
        // Update existing item
        const { error } = await supabase
          .from('menu_items')
          .update(itemData)
          .eq('id', editingItem.id);

        if (error) throw error;
      } else {
        // Insert new item
        const { error } = await supabase
          .from('menu_items')
          .insert(itemData);

        if (error) throw error;
      }

      setModalOpen(false);
      fetchMenu();
    } catch (err: any) {
      console.error('Error saving menu item:', err);
      alert(err.message || 'Failed to save menu item');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    try {
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      setMenuItems((prev) => prev.filter((item) => item.id !== itemId));
    } catch (err) {
      console.error('Error deleting menu item:', err);
      alert('Failed to delete menu item');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AdminNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="font-poppins font-bold text-3xl text-text">Menu Items</h1>
            <p className="text-muted mt-1">Manage cafe menu options, details, and stock</p>
          </div>
          <button onClick={handleOpenAddModal} className="btn-primary flex items-center gap-2 text-sm px-5 py-2.5">
            <Plus className="w-5 h-5" />
            <span>Add Item</span>
          </button>
        </div>

        {/* Menu Items List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card h-40 animate-pulse bg-green-50" />
            ))}
          </div>
        ) : menuItems.length === 0 ? (
          <div className="card text-center py-16 bg-surface p-8 border border-green-100 max-w-md mx-auto">
            <p className="text-muted">No items in the menu. Click &quot;Add Item&quot; to create one.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {menuItems.map((item) => (
              <div key={item.id} className="card flex flex-col border border-green-100 hover:shadow-lg transition-all duration-200">
                <div className="relative h-48 w-full bg-surface">
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <span className="badge-green text-xs capitalize shadow">
                      {item.category}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold shadow ${
                      item.in_stock ? 'bg-green-500 text-white' : 'bg-warning text-white'
                    }`}>
                      {item.in_stock ? 'In Stock' : 'Low Stock'}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-poppins font-bold text-lg text-text truncate">{item.name}</h3>
                      <span className="font-bold text-accent-green text-lg">₹{item.price}</span>
                    </div>
                    <p className="text-muted text-xs line-clamp-2">{item.description}</p>
                    {item.available_addons?.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {item.available_addons.map((addon, idx) => (
                          <span key={idx} className="bg-surface text-accent-green text-[10px] px-2 py-0.5 rounded border border-green-100">
                            {addon.name} (+₹{addon.price})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-green-50">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={item.in_stock}
                        onChange={() => handleToggleStock(item.id, item.in_stock)}
                        className="addon-checkbox"
                      />
                      <span className="text-xs font-semibold text-text">In Stock</span>
                    </label>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleOpenEditModal(item)}
                        className="p-2 text-muted hover:text-accent-green hover:bg-green-50 rounded-xl transition-all"
                        aria-label="Edit item"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-2 text-muted hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        aria-label="Delete item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add / Edit Overlay Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-slide-up">
            <div className="sticky top-0 bg-white border-b border-green-100 px-6 py-4 flex items-center justify-between z-10">
              <h2 id="modal-title" className="font-poppins font-bold text-lg text-text">
                {editingItem ? `Edit Item: ${editingItem.name}` : 'Add Menu Item'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-2 rounded-xl hover:bg-surface transition-colors" aria-label="Close">
                <X className="w-5 h-5 text-muted" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div>
                <label htmlFor="item-name" className="block text-sm font-medium text-text mb-1">Item Name *</label>
                <input
                  id="item-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Quinoa Salad Bowl"
                  className="input-field"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="item-price" className="block text-sm font-medium text-text mb-1">Price (₹) *</label>
                  <input
                    id="item-price"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="250"
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="item-category" className="block text-sm font-medium text-text mb-1">Category *</label>
                  <select
                    id="item-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="input-field"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="item-desc" className="block text-sm font-medium text-text mb-1">Description *</label>
                <textarea
                  id="item-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell customers about this item..."
                  className="input-field resize-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="item-img" className="block text-sm font-medium text-text mb-1">Image URL *</label>
                <input
                  id="item-img"
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="input-field"
                  required
                />
              </div>

              <div className="flex items-center gap-2 py-1">
                <input
                  id="item-in-stock"
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="addon-checkbox"
                />
                <label htmlFor="item-in-stock" className="text-sm font-medium text-text cursor-pointer select-none">In Stock (Available immediately)</label>
              </div>

              {/* Addons Manager */}
              <div className="border-t border-green-100 pt-4 space-y-3">
                <h3 className="font-poppins font-bold text-sm text-text">Customize Add-Ons</h3>

                {/* Addon Form input fields */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tempAddonName}
                    onChange={(e) => setTempAddonName(e.target.value)}
                    placeholder="Add-on (e.g. Extra Cheese)"
                    className="input-field py-2 text-xs flex-1"
                  />
                  <input
                    type="number"
                    value={tempAddonPrice}
                    onChange={(e) => setTempAddonPrice(e.target.value)}
                    placeholder="Price (₹)"
                    className="input-field py-2 text-xs w-24"
                  />
                  <button
                    type="button"
                    onClick={handleAddAddon}
                    className="btn-primary py-2 px-4 text-xs flex items-center gap-1"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>

                {/* List of current Addons */}
                {addons.length > 0 && (
                  <div className="divide-y divide-green-50 bg-surface rounded-2xl p-3 border border-green-100 max-h-36 overflow-y-auto">
                    {addons.map((addon, idx) => (
                      <div key={idx} className="flex justify-between items-center py-2 text-xs">
                        <span className="font-medium text-text">
                          {addon.name} ({addon.price === 0 ? 'Free' : `+₹${addon.price}`})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAddon(idx)}
                          className="text-red-500 hover:underline font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="sticky bottom-0 bg-white pt-4 flex gap-3 border-t border-green-50">
                <button type="submit" className="btn-primary flex-1 py-3 text-sm">
                  Save Item
                </button>
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 py-3 text-sm">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
