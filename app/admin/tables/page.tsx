'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { AdminNavbar } from '@/components/AdminNavbar';
import { Footer } from '@/components/Footer';
import { QRCodeCanvas } from 'qrcode.react';
import { Plus, QrCode, Download, X, AlertCircle } from 'lucide-react';

interface TableItem {
  id: string;
  table_number: string;
  qr_code_url: string;
  is_active: boolean;
  created_at: string;
}

export default function AdminTablesPage() {
  const [tables, setTables] = useState<TableItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<TableItem | null>(null);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const fetchTables = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tables')
        .select('*')
        .order('table_number', { ascending: true });

      if (error) throw error;
      
      // Sort tables logically e.g. T1, T2, T10
      const sorted = (data || []).sort((a, b) => {
        const numA = parseInt(a.table_number.replace(/\D/g, '')) || 0;
        const numB = parseInt(b.table_number.replace(/\D/g, '')) || 0;
        return numA - numB;
      });

      setTables(sorted);
    } catch (err) {
      console.error('Error fetching tables:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleToggleActive = async (tableId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('tables')
        .update({ is_active: !currentStatus })
        .eq('id', tableId);

      if (error) throw error;
      setTables((prev) =>
        prev.map((t) => (t.id === tableId ? { ...t, is_active: !currentStatus } : t))
      );
    } catch (err) {
      console.error('Error toggling table status:', err);
      alert('Failed to update table status');
    }
  };

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNumber.trim()) return;

    const formattedNumber = newTableNumber.trim().toUpperCase();
    
    // Check if table number format starts with T
    const finalNumber = formattedNumber.startsWith('T') ? formattedNumber : `T${formattedNumber}`;

    setCreating(true);
    setCreateError('');

    try {
      // Check duplicate
      const { data: duplicate } = await supabase
        .from('tables')
        .select('id')
        .eq('table_number', finalNumber)
        .maybeSingle();

      if (duplicate) {
        setCreateError(`Table ${finalNumber} already exists`);
        setCreating(false);
        return;
      }

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const qrCodeUrl = `${appUrl}/order/table/${finalNumber}`;

      const { error } = await supabase
        .from('tables')
        .insert({
          table_number: finalNumber,
          qr_code_url: qrCodeUrl,
          is_active: true,
        });

      if (error) throw error;

      setNewTableNumber('');
      fetchTables();
    } catch (err: any) {
      console.error('Error creating table:', err);
      setCreateError(err.message || 'Failed to add new table');
    } finally {
      setCreating(false);
    }
  };

  const downloadQR = (tableNumber: string) => {
    const canvas = document.getElementById(`qr-canvas-${tableNumber}`) as HTMLCanvasElement;
    if (!canvas) {
      alert('QR Code canvas not found.');
      return;
    }

    try {
      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `QR_Table_${tableNumber}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    } catch (err) {
      console.error('Error downloading QR code:', err);
      alert('Failed to download QR code.');
    }
  };

  const openQRModal = (table: TableItem) => {
    setSelectedTable(table);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AdminNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <h1 className="font-poppins font-bold text-3xl text-text">Manage Tables</h1>
            <p className="text-muted mt-1">Configure dine-in tables, active status, and table QR codes</p>
          </div>

          {/* Add New Table Form */}
          <form onSubmit={handleAddTable} className="bg-surface border border-green-100 p-4 rounded-2xl flex flex-col sm:flex-row gap-2 items-stretch sm:items-center w-full sm:w-auto shadow-sm">
            <div className="flex-1 sm:flex-initial">
              <input
                type="text"
                value={newTableNumber}
                onChange={(e) => setNewTableNumber(e.target.value)}
                placeholder="e.g. 11 or T11"
                className="input-field py-2.5 text-sm w-full sm:w-36"
                required
              />
            </div>
            <button
              type="submit"
              disabled={creating || !newTableNumber.trim()}
              className="btn-primary py-2.5 px-5 text-sm flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{creating ? 'Adding...' : 'Add Table'}</span>
            </button>
          </form>
        </div>

        {createError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex gap-2 items-center max-w-md">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{createError}</span>
          </div>
        )}

        {/* Tables Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="card h-28 animate-pulse bg-green-50" />
            ))}
          </div>
        ) : tables.length === 0 ? (
          <div className="card text-center py-16 bg-surface p-8 border border-green-100 max-w-md mx-auto">
            <p className="text-muted">No tables configured yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {tables.map((table) => (
              <div
                key={table.id}
                className={`card border p-5 flex flex-col justify-between items-center text-center space-y-4 hover:shadow-lg transition-all duration-200 ${
                  table.is_active ? 'border-green-100' : 'border-gray-200 bg-gray-50/50'
                }`}
              >
                {/* Table ID Number Badge */}
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold font-poppins text-xl shadow-inner ${
                  table.is_active ? 'bg-accent-green/10 text-accent-green' : 'bg-gray-100 text-muted'
                }`}>
                  {table.table_number}
                </div>

                <div className="space-y-1">
                  <p className="font-semibold text-text text-sm">{table.table_number}</p>
                  <p className="text-xs text-muted">
                    {table.is_active ? '✅ Active Table' : '❌ Inactive Table'}
                  </p>
                </div>

                <div className="flex flex-col gap-2 w-full pt-2 border-t border-green-50">
                  <button
                    onClick={() => openQRModal(table)}
                    className="btn-secondary w-full py-2 text-xs flex items-center justify-center gap-1"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>View QR Code</span>
                  </button>

                  <label className="flex items-center justify-center gap-2 py-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={table.is_active}
                      onChange={() => handleToggleActive(table.id, table.is_active)}
                      className="addon-checkbox"
                    />
                    <span className="text-xs font-semibold text-text">Active</span>
                  </label>
                </div>

                {/* Hidden canvas for downloading QR codes programmatically */}
                <div className="hidden" aria-hidden="true">
                  <QRCodeCanvas
                    id={`qr-canvas-${table.table_number}`}
                    value={table.qr_code_url}
                    size={300}
                    level="H"
                    includeMargin={true}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* QR Code Details Modal */}
      {modalOpen && selectedTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true" aria-labelledby="qr-modal-title">
          <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden p-6 space-y-6 text-center animate-slide-up">
            <div className="flex items-center justify-between border-b border-green-50 pb-2">
              <h2 id="qr-modal-title" className="font-poppins font-bold text-lg text-text">Table {selectedTable.table_number} QR</h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-xl hover:bg-surface transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5 text-muted" />
              </button>
            </div>

            {/* Canvas preview */}
            <div className="bg-surface p-6 rounded-2xl border border-green-100 flex items-center justify-center shadow-inner">
              <QRCodeCanvas
                value={selectedTable.qr_code_url}
                size={220}
                level="H"
                includeMargin={true}
                className="bg-white rounded-xl shadow-md border border-green-50"
              />
            </div>

            <div className="space-y-4">
              <p className="text-xs text-muted break-all font-mono p-2 bg-surface rounded-xl border border-green-50">
                {selectedTable.qr_code_url}
              </p>
              
              <button
                onClick={() => downloadQR(selectedTable.table_number)}
                className="btn-primary w-full py-3 flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                <span>Download PNG (300x300)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
