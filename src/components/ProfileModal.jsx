import React, { useState } from 'react';
import { X, Save, Building2, QrCode, Phone, Mail, Globe, Landmark, AlertCircle, Sparkles } from 'lucide-react';

export default function ProfileModal({ isOpen, onClose, profile, onSave }) {
  const [formData, setFormData] = useState({ ...profile });
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto no-print">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-serif tracking-wide">Designer & Payment Profile</h3>
              <p className="text-xs text-amber-200/80">Configure your branding, UPI ID & payment details</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Important Callout for UPI */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200/70 flex items-start space-x-3">
            <QrCode className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <span className="font-semibold text-amber-950">Direct UPI Routing: </span>
              Enter the exact UPI ID (e.g. <code className="bg-amber-100 px-1 py-0.5 rounded text-amber-950 font-mono">yourname@okhdfcbank</code> or <code className="bg-amber-100 px-1 py-0.5 rounded text-amber-950 font-mono">phone@paytm</code>) where you receive payments. Customers will scan the generated QR or tap to pay directly into your account with Google Pay, PhonePe, or Paytm!
            </div>
          </div>

          {/* Section: Payment & UPI */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5 text-amber-600" />
              UPI & Account Information
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  UPI ID (VPA) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="upiId"
                    required
                    placeholder="e.g. rahul@okaxis, 9876543210@paytm"
                    value={formData.upiId || ''}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent font-mono bg-stone-50/50"
                  />
                </div>
                <p className="text-[11px] text-stone-500 mt-1">This goes directly inside the dynamic QR code.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Payee Account Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="payeeName"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={formData.payeeName || ''}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
                <p className="text-[11px] text-stone-500 mt-1">Official name verified on your UPI / Bank account.</p>
              </div>
            </div>
          </div>

          <hr className="border-stone-200" />

          {/* Section: Business Branding */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Studio / Freelancer Branding
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Business / Studio Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="businessName"
                  required
                  placeholder="e.g. Celestial Invites Studio"
                  value={formData.businessName || ''}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Tagline / Specialization
                </label>
                <input
                  type="text"
                  name="tagline"
                  placeholder="e.g. Bespoke Wedding & Event Websites"
                  value={formData.tagline || ''}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Contact Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="+91 98765 43210"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="hello@celestialinvites.com"
                  value={formData.email || ''}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Website / Portfolio URL
                </label>
                <input
                  type="url"
                  name="website"
                  placeholder="https://celestialinvites.design"
                  value={formData.website || ''}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Studio Address / Location
                </label>
                <input
                  type="text"
                  name="address"
                  placeholder="e.g. Mumbai, Maharashtra, India"
                  value={formData.address || ''}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <hr className="border-stone-200" />

          {/* Optional Bank Transfer Backup */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-amber-600" />
              Direct Bank Transfer (Optional Backup for Clients)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Bank Name</label>
                <input
                  type="text"
                  name="bankName"
                  placeholder="HDFC Bank"
                  value={formData.bankName || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Account Number</label>
                <input
                  type="text"
                  name="accountNumber"
                  placeholder="50100XXXXXXXX"
                  value={formData.accountNumber || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">IFSC Code</label>
                <input
                  type="text"
                  name="ifsc"
                  placeholder="HDFC0001234"
                  value={formData.ifsc || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:outline-none uppercase font-mono"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
            <span className="text-xs text-stone-500">
              {savedNotice && <span className="text-emerald-600 font-semibold">✓ Profile details saved successfully!</span>}
            </span>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-stone-600 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 active:bg-amber-800 rounded-lg shadow-sm hover:shadow flex items-center gap-2 transition"
              >
                <Save className="w-4 h-4" />
                Save Profile
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
