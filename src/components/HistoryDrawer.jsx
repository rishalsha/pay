import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Plus, 
  Trash2, 
  Copy, 
  CheckCircle2, 
  Clock, 
  FolderOpen, 
  FileText 
} from 'lucide-react';
import { formatINR } from '../utils/upi';

export default function HistoryDrawer({ 
  isOpen, 
  onClose, 
  invoices, 
  currentInvoiceId, 
  onSelectInvoice, 
  onNewInvoice, 
  onDuplicateInvoice, 
  onDeleteInvoice,
  onToggleStatus 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  if (!isOpen) return null;

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = 
      (inv.clientName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inv.eventName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inv.invoiceNumber || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    return matchesSearch && inv.status === filterStatus;
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm no-print">
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-stone-200 flex flex-col">
        
        {/* Header */}
        <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-900 text-white">
          <div className="flex items-center space-x-2.5">
            <FolderOpen className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-bold text-sm tracking-wide">Saved Invoices</h3>
              <p className="text-[11px] text-stone-400">{invoices.length} total generated bills</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action bar & search */}
        <div className="p-4 border-b border-stone-100 space-y-3 bg-stone-50">
          <button
            onClick={() => {
              onNewInvoice();
              onClose();
            }}
            className="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Fresh Invoice</span>
          </button>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by client, event or invoice #..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
            />
          </div>

          <div className="flex gap-1">
            {['all', 'pending', 'paid'].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`flex-1 py-1 text-[11px] font-semibold rounded-lg capitalize transition ${
                  filterStatus === status 
                    ? 'bg-stone-800 text-white shadow-xs' 
                    : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Invoices List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filteredInvoices.length === 0 ? (
            <div className="text-center py-12 text-stone-400 text-xs">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
              No invoices found matching criteria.
            </div>
          ) : (
            filteredInvoices.map(inv => {
              const subtotal = inv.items.reduce((s, it) => s + (Number(it.quantity || 0) * Number(it.rate || 0)), 0);
              const isCurrent = inv.id === currentInvoiceId;

              return (
                <div
                  key={inv.id}
                  className={`p-3.5 rounded-xl border text-xs transition relative group ${
                    isCurrent 
                      ? 'border-amber-500 bg-amber-50/40 shadow-xs ring-1 ring-amber-400/40' 
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div 
                      className="cursor-pointer flex-1"
                      onClick={() => {
                        onSelectInvoice(inv);
                        onClose();
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-stone-900">
                          #{inv.invoiceNumber}
                        </span>
                        {inv.status === 'paid' ? (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" /> Paid
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-0.5">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        )}
                      </div>

                      <h4 className="font-semibold text-stone-800 mt-1 truncate">
                        {inv.clientName || 'Untitled Client'}
                      </h4>
                      {inv.eventName && (
                        <p className="text-[11px] text-stone-500 truncate mt-0.5">
                          {inv.eventName}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-100 text-stone-500">
                        <span>{inv.date}</span>
                        <span className="font-mono font-bold text-stone-900">
                          {formatINR(subtotal)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Hover Quick Actions */}
                  <div className="flex items-center justify-end gap-1.5 mt-2 pt-2 border-t border-stone-100">
                    <button
                      onClick={() => onToggleStatus(inv.id)}
                      className="text-[10px] font-medium px-2 py-0.5 rounded border border-stone-200 hover:bg-stone-100 text-stone-600 transition"
                      title="Toggle Paid / Pending"
                    >
                      Mark as {inv.status === 'paid' ? 'Pending' : 'Paid'}
                    </button>
                    <button
                      onClick={() => onDuplicateInvoice(inv)}
                      className="p-1 rounded text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                      title="Duplicate invoice"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteInvoice(inv.id)}
                      className="p-1 rounded text-stone-400 hover:text-red-600 hover:bg-red-50 transition"
                      title="Delete invoice"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}
