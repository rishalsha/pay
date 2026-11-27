import React from 'react';
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  Layers, 
  Palette, 
  Percent, 
  CheckCircle, 
  Calendar, 
  User, 
  FileText,
  DollarSign
} from 'lucide-react';
import { INVITATION_TEMPLATES, INVOICE_THEMES } from '../data/templates';
import { formatINR } from '../utils/upi';

export default function InvoiceEditor({ invoice, onChange, onApplyTemplate }) {
  
  const handleFieldChange = (field, value) => {
    onChange({ ...invoice, [field]: value });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...invoice.items];
    newItems[index] = {
      ...newItems[index],
      [field]: value
    };
    onChange({ ...invoice, items: newItems });
  };

  const handleAddItem = () => {
    const newItem = {
      description: 'Custom Invitation Feature / Addon',
      quantity: 1,
      rate: 1500
    };
    onChange({ ...invoice, items: [...invoice.items, newItem] });
  };

  const handleRemoveItem = (index) => {
    if (invoice.items.length <= 1) return;
    const newItems = invoice.items.filter((_, idx) => idx !== index);
    onChange({ ...invoice, items: newItems });
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/90 shadow-sm p-6 space-y-6">
      
      {/* Top Template Quick Picker */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Quick Presets for Invitation Websites
          </label>
          <span className="text-[11px] text-amber-700 font-medium">1-Click Auto-Fill</span>
        </div>
        <select
          onChange={(e) => {
            const tmpl = INVITATION_TEMPLATES.find(t => t.id === e.target.value);
            if (tmpl) onApplyTemplate(tmpl);
          }}
          defaultValue=""
          className="w-full px-3.5 py-2 text-xs font-medium rounded-lg border border-amber-300 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-sm"
        >
          <option value="" disabled>✨ Select an Invitation Service Package...</option>
          {INVITATION_TEMPLATES.map(t => (
            <option key={t.id} value={t.id}>
              {t.title} ({t.items.length} items)
            </option>
          ))}
        </select>
      </div>

      {/* Invoice Meta Details */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" />
          Invoice Details
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">Invoice #</label>
            <input
              type="text"
              value={invoice.invoiceNumber || ''}
              onChange={(e) => handleFieldChange('invoiceNumber', e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">Status</label>
            <select
              value={invoice.status || 'pending'}
              onChange={(e) => handleFieldChange('status', e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none font-semibold capitalize"
            >
              <option value="pending">⏳ Pending Payment</option>
              <option value="paid">✅ Paid in Full</option>
              <option value="draft">📝 Draft</option>
            </select>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">Issue Date</label>
            <input
              type="date"
              value={invoice.date || ''}
              onChange={(e) => handleFieldChange('date', e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">Due Date</label>
            <input
              type="date"
              value={invoice.dueDate || ''}
              onChange={(e) => handleFieldChange('dueDate', e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <hr className="border-stone-100" />

      {/* Client & Event Info */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
          <User className="w-3.5 h-3.5" />
          Client & Event Details
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">Client / Couple Name *</label>
            <input
              type="text"
              placeholder="e.g. Arjun Kapoor & Sneha Reddy"
              value={invoice.clientName || ''}
              onChange={(e) => handleFieldChange('clientName', e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">Event / Project Title</label>
            <input
              type="text"
              placeholder="e.g. Royal Udaipur Wedding Website"
              value={invoice.eventName || ''}
              onChange={(e) => handleFieldChange('eventName', e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">Client WhatsApp / Phone</label>
            <input
              type="tel"
              placeholder="+91 9876543210"
              value={invoice.clientPhone || ''}
              onChange={(e) => handleFieldChange('clientPhone', e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">Client Email</label>
            <input
              type="email"
              placeholder="client@gmail.com"
              value={invoice.clientEmail || ''}
              onChange={(e) => handleFieldChange('clientEmail', e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <hr className="border-stone-100" />

      {/* Line Items */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Invitation Services & Items
          </h3>
          <button
            type="button"
            onClick={handleAddItem}
            className="text-xs font-semibold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-200 flex items-center gap-1 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Item
          </button>
        </div>

        <div className="space-y-3">
          {invoice.items.map((item, index) => (
            <div 
              key={index} 
              className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 transition space-y-2"
            >
              <div className="flex items-start gap-2">
                <input
                  type="text"
                  placeholder="Service description (e.g. Wedding Website Design, RSVP System)"
                  value={item.description || ''}
                  onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveItem(index)}
                  disabled={invoice.items.length <= 1}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 transition"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-3">
                  <label className="text-[10px] text-stone-500 font-semibold block mb-0.5">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity || 1}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    className="w-full px-2.5 py-1 text-xs rounded border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono"
                  />
                </div>

                <div className="col-span-5">
                  <label className="text-[10px] text-stone-500 font-semibold block mb-0.5">Rate (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={item.rate || 0}
                    onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                    className="w-full px-2.5 py-1 text-xs rounded border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono"
                  />
                </div>

                <div className="col-span-4 text-right">
                  <span className="text-[10px] text-stone-500 font-semibold block mb-0.5">Amount</span>
                  <span className="text-xs font-mono font-bold text-stone-800">
                    {formatINR((Number(item.quantity) || 0) * (Number(item.rate) || 0))}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <hr className="border-stone-100" />

      {/* Modifiers: Discount, Tax & Advance */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
          <DollarSign className="w-3.5 h-3.5" />
          Discounts, Tax & Advance Received
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Discount */}
          <div className="p-3 rounded-xl border border-stone-200 bg-stone-50/30">
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">Discount</label>
            <div className="flex gap-1.5">
              <input
                type="number"
                min="0"
                value={invoice.discountValue || 0}
                onChange={(e) => handleFieldChange('discountValue', e.target.value)}
                className="w-full px-2.5 py-1 text-xs rounded border border-stone-300 font-mono"
              />
              <select
                value={invoice.discountType || 'percentage'}
                onChange={(e) => handleFieldChange('discountType', e.target.value)}
                className="text-xs px-2 py-1 rounded border border-stone-300 bg-white"
              >
                <option value="percentage">%</option>
                <option value="flat">₹ Flat</option>
              </select>
            </div>
          </div>

          {/* Tax / GST */}
          <div className="p-3 rounded-xl border border-stone-200 bg-stone-50/30">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold text-stone-600">GST / Tax</label>
              <input
                type="checkbox"
                checked={invoice.taxEnabled || false}
                onChange={(e) => handleFieldChange('taxEnabled', e.target.checked)}
                className="rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="0"
                max="100"
                disabled={!invoice.taxEnabled}
                value={invoice.taxRate || 18}
                onChange={(e) => handleFieldChange('taxRate', e.target.value)}
                className="w-full px-2.5 py-1 text-xs rounded border border-stone-300 font-mono disabled:bg-stone-100 disabled:text-stone-400"
              />
              <span className="text-xs text-stone-500 font-semibold">%</span>
            </div>
          </div>

          {/* Advance Paid */}
          <div className="p-3 rounded-xl border border-stone-200 bg-stone-50/30">
            <label className="block text-[11px] font-semibold text-stone-600 mb-1">Advance Received (₹)</label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={invoice.advancePaid || 0}
              onChange={(e) => handleFieldChange('advancePaid', e.target.value)}
              className="w-full px-2.5 py-1 text-xs rounded border border-stone-300 font-mono text-stone-900"
            />
            <span className="text-[10px] text-stone-500 mt-0.5 block">Deducted from balance due</span>
          </div>
        </div>
      </div>

      <hr className="border-stone-100" />

      {/* Theme & Styling */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5" />
          Invoice Aesthetic Theme
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {Object.values(INVOICE_THEMES).map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleFieldChange('theme', t.id)}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
                (invoice.theme || 'gold') === t.id
                  ? 'border-amber-600 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20'
                  : 'border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700'
              }`}
            >
              <div className={`w-3.5 h-3.5 rounded-full bg-gradient-to-tr ${t.primary} shadow-sm shrink-0`} />
              <span className="truncate">{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Notes & Terms */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-400 block">
          Client Terms & Payment Instructions
        </label>
        <textarea
          rows={3}
          value={invoice.notes || ''}
          onChange={(e) => handleFieldChange('notes', e.target.value)}
          placeholder="e.g. 50% advance for design kickoff, balance before final domain deployment..."
          className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none"
        />
      </div>

    </div>
  );
}
