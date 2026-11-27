import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Share2, 
  Printer, 
  MessageCircle, 
  FileCode, 
  ExternalLink,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { formatINR } from '../utils/upi';

export default function ShareModal({ isOpen, onClose, invoice, profile }) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  if (!isOpen) return null;

  // Calculate balance due
  const subtotal = invoice.items.reduce((sum, item) => sum + (Number(item.quantity || 0) * Number(item.rate || 0)), 0);
  let discountAmount = 0;
  if (invoice.discountType === 'percentage') {
    discountAmount = (subtotal * (Number(invoice.discountValue) || 0)) / 100;
  } else {
    discountAmount = Number(invoice.discountValue) || 0;
  }
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = invoice.taxEnabled ? (taxableAmount * (Number(invoice.taxRate) || 0)) / 100 : 0;
  const grandTotal = taxableAmount + taxAmount;
  const advancePaid = Number(invoice.advancePaid) || 0;
  const balanceDue = Math.max(0, grandTotal - advancePaid);

  // Generate shareable URL with encoded data payload
  const invoicePayload = {
    invoice,
    profile
  };
  const encodedData = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(invoicePayload)))));
  const origin = window.location.origin + window.location.pathname;
  const shareableUrl = `${origin}#view=client&data=${encodedData}`;

  // WhatsApp message text
  const cleanPhone = (invoice.clientPhone || '').replace(/[^0-9]/g, '');
  const whatsAppMessage = `Hello ${invoice.clientName || 'there'}! ✨\n\nHere is your official invoice for *${invoice.eventName || 'Invitation Web Design'}* from *${profile.businessName || 'Design Studio'}*.\n\n📄 *Invoice No:* #${invoice.invoiceNumber}\n💰 *Total Balance Due:* ${formatINR(balanceDue)}\n\n👉 *View & Pay directly via UPI (GPay/PhonePe):*\n${shareableUrl}\n\nThank you for choosing us! 🌸`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareableUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyWhatsAppMessage = () => {
    navigator.clipboard.writeText(whatsAppMessage);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2000);
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(whatsAppMessage);
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank');
  };

  const handlePrint = () => {
    onClose();
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const handleDownloadHtml = () => {
    const standaloneHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Invoice #${invoice.invoiceNumber} - ${invoice.clientName || 'Invitation Website'}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script>
    window.location.href = "${shareableUrl}";
  </script>
</head>
<body>
  <p>Redirecting to your interactive invoice... <a href="${shareableUrl}">Click here if not redirected</a>.</p>
</body>
</html>`;
    const blob = new Blob([standaloneHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${invoice.invoiceNumber || 'INV'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto no-print">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-serif tracking-wide">Share & Send Bill</h3>
              <p className="text-xs text-amber-200/80">Send to client with instant UPI payment buttons</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Quick Summary Pill */}
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/60 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block">
                Invoice #{invoice.invoiceNumber} • {invoice.clientName || 'Client'}
              </span>
              <span className="text-xs text-stone-600">
                {invoice.eventName || 'Invitation Web Design'}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-stone-500 uppercase tracking-wider block">Payable Balance</span>
              <span className="text-lg font-bold font-mono text-amber-900">{formatINR(balanceDue)}</span>
            </div>
          </div>

          {/* Option 1: One-Click WhatsApp */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              Direct WhatsApp Share
            </label>
            <p className="text-xs text-stone-500">
              Sends an elegant invitation bill summary with direct link to view & pay via GPay / PhonePe:
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={handleOpenWhatsApp}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Open in WhatsApp {cleanPhone ? `(${cleanPhone})` : ''}</span>
              </button>
              <button
                onClick={handleCopyWhatsAppMessage}
                className="py-2.5 px-3.5 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs font-medium flex items-center gap-1.5 transition"
                title="Copy WhatsApp text message"
              >
                {copiedMessage ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedMessage ? 'Copied' : 'Copy Text'}</span>
              </button>
            </div>
          </div>

          <hr className="border-stone-100" />

          {/* Option 2: Live Client Web Link */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
              Interactive Client Payment Link
            </label>
            <p className="text-xs text-stone-500">
              The client can open this on their phone to scan the QR or tap to open Google Pay / PhonePe:
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareableUrl}
                className="flex-1 px-3 py-2 text-xs font-mono bg-stone-50 border border-stone-300 rounded-lg text-stone-600 truncate focus:outline-none"
              />
              <button
                onClick={handleCopyLink}
                className="py-2 px-3.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 transition"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <hr className="border-stone-100" />

          {/* Option 3: Print & PDF & HTML */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <Printer className="w-3.5 h-3.5 text-stone-600" />
              Download & Print Formats
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handlePrint}
                className="py-2.5 px-3 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-800 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <Printer className="w-4 h-4 text-stone-600" />
                <span>Print or Save as PDF</span>
              </button>

              <button
                onClick={handleDownloadHtml}
                className="py-2.5 px-3 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-800 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <FileCode className="w-4 h-4 text-stone-600" />
                <span>Download .HTML File</span>
              </button>
            </div>
            <p className="text-[11px] text-stone-400">
              Tip: The print button formats a clean A4 sheet without UI buttons.
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-stone-50 px-6 py-3 border-t border-stone-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200/70 rounded-lg transition"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
}
