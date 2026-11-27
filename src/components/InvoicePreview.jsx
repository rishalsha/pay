import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import { 
  buildUpiUri, 
  getAppUpiLink, 
  formatINR 
} from '../utils/upi';
import { INVOICE_THEMES } from '../data/templates';
import { 
  Check, 
  Copy, 
  Sparkles, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Share2, 
  Send, 
  QrCode, 
  Building, 
  ShieldCheck, 
  FileCheck
} from 'lucide-react';

export default function InvoicePreview({ invoice, profile, isClientView = false, onMarkPaid }) {
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [hasPaidNotified, setHasPaidNotified] = useState(false);

  const theme = INVOICE_THEMES[invoice.theme || 'gold'] || INVOICE_THEMES.gold;

  // Calculate totals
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

  // Construct UPI URI
  const upiUri = buildUpiUri({
    upiId: profile.upiId,
    payeeName: profile.payeeName || profile.businessName,
    amount: balanceDue,
    note: `${invoice.invoiceNumber || 'INV'} - ${invoice.clientName || 'Client'}`,
    invoiceNumber: invoice.invoiceNumber
  });

  // Generate QR Code on change
  useEffect(() => {
    if (!profile.upiId) {
      setQrCodeUrl('');
      return;
    }

    QRCode.toDataURL(upiUri, {
      width: 400,
      margin: 1.5,
      color: {
        dark: '#1e293b',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H'
    })
      .then(url => setQrCodeUrl(url))
      .catch(err => console.error('QR code generation error:', err));
  }, [upiUri, profile.upiId]);

  const handleCopyUpi = () => {
    if (!profile.upiId) return;
    navigator.clipboard.writeText(profile.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const triggerCelebrate = () => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 }
    });
  };

  const handleClientNotifyPaid = () => {
    triggerCelebrate();
    setHasPaidNotified(true);
    
    // Create WhatsApp message link to notify designer
    const phone = (profile.phone || '').replace(/[^0-9]/g, '');
    const message = encodeURIComponent(
      `Hello ${profile.payeeName || profile.businessName}!\n\nI have completed the payment of *${formatINR(balanceDue)}* for Invoice *#${invoice.invoiceNumber}* (${invoice.clientName} - ${invoice.eventName || 'Invitation Website'}).\n\nPlease find the transaction confirmation. Looking forward to our website launch!\n\nThank you!`
    );
    
    if (phone) {
      window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    }
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      {/* Paper Container */}
      <div className="invoice-paper bg-white rounded-2xl shadow-xl border border-stone-200/80 overflow-hidden text-stone-800 transition-all">
        
        {/* Top Decorative Header Banner */}
        <div className={`p-8 md:p-10 ${theme.bannerGradient} text-white relative overflow-hidden`}>
          {/* Subtle floral/geometric accent background */}
          <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-white/5 blur-2xl pointer-events-none" />
          <div className="absolute right-12 top-6 text-white/10 font-serif text-8xl font-bold select-none pointer-events-none">
            INV
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-medium tracking-widest uppercase mb-3">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Web Design & Digital Invitations</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-serif font-bold tracking-tight text-white">
                {profile.businessName || 'Design Studio'}
              </h1>
              {profile.tagline && (
                <p className="text-xs md:text-sm text-stone-300 mt-1 font-light italic">
                  {profile.tagline}
                </p>
              )}
            </div>

            <div className="md:text-right bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15 min-w-[220px]">
              <div className="text-[11px] uppercase tracking-wider text-stone-300 font-semibold">
                Invoice Number
              </div>
              <div className="text-xl font-bold font-mono text-white mt-0.5">
                #{invoice.invoiceNumber || 'INV-001'}
              </div>
              
              <div className="mt-2.5 pt-2 border-t border-white/15 flex items-center justify-between md:justify-end md:gap-4 text-xs text-stone-200">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-300" />
                  {invoice.date || 'Today'}
                </span>
                {invoice.status === 'paid' ? (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-bold uppercase text-[10px]">
                    PAID
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/30 font-bold uppercase text-[10px]">
                    DUE: {invoice.dueDate || 'On Delivery'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Status Stamp if Paid */}
        {invoice.status === 'paid' && (
          <div className="bg-emerald-50 border-b border-emerald-200/60 px-8 py-3 flex items-center justify-between text-emerald-800">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>This invoice has been marked as fully settled. Thank you for your business!</span>
            </div>
            <span className="text-xs uppercase font-mono tracking-widest bg-emerald-200/80 text-emerald-900 px-2.5 py-0.5 rounded-full font-bold">
              PAID IN FULL
            </span>
          </div>
        )}

        {/* Middle Section: Parties Information */}
        <div className="p-8 md:p-10 border-b border-stone-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Billed To / Client Info */}
            <div className="space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-stone-400 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                Billed To Client
              </span>
              <div>
                <h3 className="text-lg font-bold text-stone-900 font-serif">
                  {invoice.clientName || 'Client / Couple Name'}
                </h3>
                {invoice.eventName && (
                  <div className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-xs font-medium text-stone-700">
                    Project: <span className="font-semibold text-stone-900">{invoice.eventName}</span>
                  </div>
                )}
              </div>

              <div className="text-xs text-stone-600 space-y-1">
                {invoice.clientEmail && <p>Email: <span className="text-stone-800">{invoice.clientEmail}</span></p>}
                {invoice.clientPhone && <p>Phone: <span className="text-stone-800">{invoice.clientPhone}</span></p>}
                {invoice.clientAddress && <p className="text-stone-500 whitespace-pre-line">{invoice.clientAddress}</p>}
              </div>
            </div>

            {/* Issued By / Designer Info */}
            <div className="md:text-right space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-stone-400 md:justify-end flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                Payable To (Designer)
              </span>
              <div>
                <h3 className="text-lg font-bold text-stone-900">
                  {profile.payeeName || profile.businessName || 'Lead Designer'}
                </h3>
                <p className="text-xs text-stone-500">
                  {profile.businessName}
                </p>
              </div>

              <div className="text-xs text-stone-600 space-y-1 md:text-right">
                {profile.email && <p>{profile.email}</p>}
                {profile.phone && <p>{profile.phone}</p>}
                {profile.address && <p className="text-stone-500">{profile.address}</p>}
                {profile.website && (
                  <p>
                    <a href={profile.website} target="_blank" rel="noreferrer" className="text-amber-700 hover:underline">
                      {profile.website.replace(/^https?:\/\//, '')}
                    </a>
                  </p>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Line Items Table */}
        <div className="p-8 md:p-10">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-stone-200 text-stone-500 text-[11px] uppercase tracking-wider font-semibold">
                  <th className="py-3 px-2 w-12 text-center">#</th>
                  <th className="py-3 px-4">Service & Deliverables</th>
                  <th className="py-3 px-4 text-center w-20">Qty</th>
                  <th className="py-3 px-4 text-right w-32">Rate</th>
                  <th className="py-3 px-4 text-right w-36">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {invoice.items.map((item, index) => {
                  const lineTotal = (Number(item.quantity) || 0) * (Number(item.rate) || 0);
                  return (
                    <tr key={index} className="hover:bg-stone-50/50 transition">
                      <td className="py-4 px-2 text-center text-xs text-stone-400 font-mono">
                        {index + 1}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-stone-800">
                          {item.description || 'Web Design Service'}
                        </div>
                        {item.details && (
                          <div className="text-xs text-stone-500 mt-0.5">
                            {item.details}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-center text-stone-600 font-mono text-xs">
                        {item.quantity || 1}
                      </td>
                      <td className="py-4 px-4 text-right text-stone-600 font-mono text-xs">
                        {formatINR(item.rate || 0)}
                      </td>
                      <td className="py-4 px-4 text-right font-semibold text-stone-900 font-mono text-sm">
                        {formatINR(lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Breakdown */}
          <div className="mt-6 pt-6 border-t border-stone-200 flex flex-col md:flex-row justify-between gap-6">
            
            {/* Notes & Client Terms */}
            <div className="md:max-w-md space-y-2 text-xs text-stone-500">
              <span className="font-bold uppercase tracking-wider text-stone-600 text-[10px]">
                Notes & Terms of Service:
              </span>
              <p className="bg-stone-50 p-3.5 rounded-xl border border-stone-200/80 text-stone-600 leading-relaxed whitespace-pre-line">
                {invoice.notes || 'Full deployment and custom domain propagation will be activated once payment receipt is confirmed. Thank you for choosing us to craft your invitation experience!'}
              </p>
            </div>

            {/* Price Calculations Box */}
            <div className="w-full md:w-80 space-y-2 text-sm">
              <div className="flex justify-between text-stone-600 text-xs">
                <span>Subtotal:</span>
                <span className="font-mono">{formatINR(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 text-xs">
                  <span>Discount {invoice.discountType === 'percentage' ? `(${invoice.discountValue}%)` : ''}:</span>
                  <span className="font-mono">- {formatINR(discountAmount)}</span>
                </div>
              )}

              {invoice.taxEnabled && taxAmount > 0 && (
                <div className="flex justify-between text-stone-600 text-xs">
                  <span>GST / Tax ({invoice.taxRate}%):</span>
                  <span className="font-mono">+{formatINR(taxAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-stone-800 font-semibold text-sm pt-2 border-t border-stone-200">
                <span>Grand Total:</span>
                <span className="font-mono">{formatINR(grandTotal)}</span>
              </div>

              {advancePaid > 0 && (
                <div className="flex justify-between text-stone-500 text-xs">
                  <span>Advance Received:</span>
                  <span className="font-mono">- {formatINR(advancePaid)}</span>
                </div>
              )}

              {/* Total Balance Due Highlight */}
              <div className={`p-3.5 rounded-xl ${theme.badgeBg} flex justify-between items-center font-bold text-base mt-2 shadow-sm border ${theme.cardBorder}`}>
                <span className="font-serif">Total Balance Due:</span>
                <span className="font-mono text-lg font-extrabold">{formatINR(balanceDue)}</span>
              </div>
            </div>

          </div>
        </div>

        {/* PAYMENT SECTION - Dynamic UPI Integration */}
        <div className="bg-gradient-to-b from-stone-50 to-stone-100/80 p-8 md:p-10 border-t border-stone-200">
          
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300/60 text-xs font-semibold uppercase tracking-wider mb-2">
                <QrCode className="w-3.5 h-3.5 text-amber-700" />
                <span>Instant Payment Portal</span>
              </div>
              <h3 className="text-xl md:text-2xl font-serif font-bold text-stone-900">
                Scan or Tap to Pay via Any UPI App
              </h3>
              <p className="text-xs text-stone-600 mt-1 max-w-md mx-auto">
                Pay directly into the designer's account. Supported on Google Pay, PhonePe, Paytm, CRED & BHIM.
              </p>
            </div>

            {/* Payment Box */}
            <div className="bg-white rounded-2xl p-6 shadow-md border border-stone-200 flex flex-col md:flex-row items-center gap-8 justify-between">
              
              {/* Dynamic QR Code */}
              <div className="flex flex-col items-center text-center">
                <div className="relative p-3 bg-white rounded-2xl border-2 border-stone-300 shadow-inner group">
                  {qrCodeUrl ? (
                    <img 
                      src={qrCodeUrl} 
                      alt="UPI Payment QR Code" 
                      className="w-44 h-44 md:w-48 md:h-48 object-contain rounded-lg"
                    />
                  ) : (
                    <div className="w-48 h-48 flex flex-col items-center justify-center bg-stone-100 rounded-lg text-stone-400 text-xs p-4 text-center">
                      <QrCode className="w-10 h-10 mb-2 opacity-40" />
                      Please set your UPI ID in Profile Settings to generate QR
                    </div>
                  )}
                  {/* Subtle corner branding */}
                  <div className="absolute inset-x-0 bottom-1 flex justify-center">
                    <span className="bg-stone-900/90 text-[10px] text-white px-2 py-0.5 rounded-full font-mono tracking-wider shadow">
                      {formatINR(balanceDue)}
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-xs text-stone-500 font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Exact amount pre-filled automatically</span>
                </div>
              </div>

              {/* UPI Actions & App Links */}
              <div className="flex-1 w-full space-y-4">
                
                {/* UPI ID Copy Card */}
                <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3">
                  <div className="overflow-hidden">
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">
                      Payee UPI ID (VPA):
                    </span>
                    <span className="text-sm font-mono font-bold text-stone-900 truncate block">
                      {profile.upiId || 'No UPI ID set'}
                    </span>
                    <span className="text-[11px] text-stone-500">
                      Verified Name: <strong className="text-stone-700">{profile.payeeName || profile.businessName}</strong>
                    </span>
                  </div>

                  <button
                    onClick={handleCopyUpi}
                    disabled={!profile.upiId}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-white border border-stone-300 hover:bg-stone-100 active:scale-95 text-stone-700 shadow-sm flex items-center gap-1.5 shrink-0 transition"
                  >
                    {copiedUpi ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy UPI</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Mobile Direct Pay Buttons (Click to open UPI App) */}
                <div className="space-y-2 no-print">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                    Tap to open on mobile:
                  </span>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {/* Google Pay */}
                    <a
                      href={getAppUpiLink('gpay', upiUri)}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 hover:border-stone-400 text-stone-800 text-xs font-semibold shadow-sm transition active:scale-95"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                      <span>Google Pay</span>
                    </a>

                    {/* PhonePe */}
                    <a
                      href={getAppUpiLink('phonepe', upiUri)}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-purple-200 bg-purple-50/50 hover:bg-purple-100 text-purple-950 text-xs font-semibold shadow-sm transition active:scale-95"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
                      <span>PhonePe</span>
                    </a>

                    {/* Paytm */}
                    <a
                      href={getAppUpiLink('paytm', upiUri)}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-sky-200 bg-sky-50/50 hover:bg-sky-100 text-sky-950 text-xs font-semibold shadow-sm transition active:scale-95"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                      <span>Paytm</span>
                    </a>
                  </div>

                  {/* General Pay via Any UPI App */}
                  <a
                    href={upiUri}
                    className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold shadow transition active:scale-95"
                  >
                    <ArrowUpRight className="w-4 h-4 text-amber-400" />
                    <span>Open Default UPI App ({formatINR(balanceDue)})</span>
                  </a>
                </div>

                {/* Direct Bank Transfer Details Fallback */}
                {profile.bankName && profile.accountNumber && (
                  <div className="pt-2 border-t border-stone-200/80 text-[11px] text-stone-500">
                    <span className="font-semibold text-stone-700">Bank Transfer (NEFT/IMPS): </span>
                    <span>{profile.bankName} • A/C: <span className="font-mono text-stone-800">{profile.accountNumber}</span> • IFSC: <span className="font-mono text-stone-800">{profile.ifsc}</span></span>
                  </div>
                )}

                {/* Payment Completed Confirmation Action */}
                <div className="pt-2 no-print">
                  {hasPaidNotified ? (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-xs font-medium text-emerald-800 flex items-center justify-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Thank you! Your payment notice was transmitted to the designer.</span>
                    </div>
                  ) : (
                    <button
                      onClick={handleClientNotifyPaid}
                      className="w-full py-2.5 px-4 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold flex items-center justify-center gap-2 transition"
                    >
                      <Send className="w-3.5 h-3.5 text-emerald-700" />
                      <span>I Have Completed Payment — Send WhatsApp Receipt</span>
                    </button>
                  )}
                </div>

              </div>

            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-stone-100 px-8 py-4 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Generated with InvitaPay • Professional Invoices for Invitation Websites</span>
          </div>
          <div className="text-[11px] text-stone-400">
            Secure Direct UPI Peer-to-Peer Transfer
          </div>
        </div>

      </div>
    </div>
  );
}
