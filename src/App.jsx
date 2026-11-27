import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import { 
  QrCode, 
  Copy, 
  Check, 
  Send, 
  ExternalLink, 
  Sparkles, 
  ArrowUpRight, 
  ShieldCheck, 
  RefreshCw,
  Share2
} from 'lucide-react';

const DEFAULT_UPI = 'rishal.p786@oksbi';
const DEFAULT_NAME = 'Rishal';

export default function App() {
  // Check if opened via share link
  const [isClientMode, setIsClientMode] = useState(false);
  
  // State
  const [upiId, setUpiId] = useState(() => {
    return localStorage.getItem('quick_upi_id') || DEFAULT_UPI;
  });
  const [payeeName, setPayeeName] = useState(() => {
    return localStorage.getItem('quick_payee_name') || DEFAULT_NAME;
  });
  const [clientName, setClientName] = useState('Wedding Website - Final Balance');
  const [amount, setAmount] = useState('5000');
  
  // UI feedback states
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [hasPaid, setHasPaid] = useState(false);

  // Check URL params or hash on load
  useEffect(() => {
    const parseUrl = () => {
      const hash = window.location.hash;
      const search = window.location.search;
      
      let params = new URLSearchParams(search);
      if (hash && hash.includes('?')) {
        params = new URLSearchParams(hash.substring(hash.indexOf('?')));
      }

      if (params.get('pay') === '1' || params.get('amount') || params.get('am')) {
        setIsClientMode(true);
        if (params.get('pa')) setUpiId(params.get('pa'));
        if (params.get('pn')) setPayeeName(params.get('pn'));
        if (params.get('am') || params.get('amount')) setAmount(params.get('am') || params.get('amount'));
        if (params.get('name') || params.get('note')) setClientName(params.get('name') || params.get('note'));
      }
    };

    parseUrl();
    window.addEventListener('hashchange', parseUrl);
    return () => window.removeEventListener('hashchange', parseUrl);
  }, []);

  // Save UPI & Name to localStorage when edited
  useEffect(() => {
    if (!isClientMode) {
      localStorage.setItem('quick_upi_id', upiId);
      localStorage.setItem('quick_payee_name', payeeName);
    }
  }, [upiId, payeeName, isClientMode]);

  // Clean values
  const cleanAmount = (parseFloat(amount) || 0).toFixed(2);
  const formattedINR = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(parseFloat(amount) || 0);

  // UPI URIs
  const cleanUpi = upiId.trim();
  const upiQuery = new URLSearchParams({
    pa: cleanUpi,
    pn: payeeName.trim(),
    am: cleanAmount,
    cu: 'INR',
    tn: clientName.trim() || 'Website Payment'
  }).toString();

  const upiDeepLink = `upi://pay?${upiQuery}`;
  const gpayLink = `tez://upi/pay?${upiQuery}`;
  const phonepeLink = `phonepe://pay?${upiQuery}`;
  const paytmLink = `paytmmp://pay?${upiQuery}`;

  // Generate shareable link for customer
  const shareUrl = `${window.location.origin}${window.location.pathname}?pay=1&pa=${encodeURIComponent(cleanUpi)}&pn=${encodeURIComponent(payeeName)}&am=${encodeURIComponent(amount)}&name=${encodeURIComponent(clientName)}`;

  // Generate QR Code
  useEffect(() => {
    if (!cleanUpi) {
      setQrCodeUrl('');
      return;
    }
    QRCode.toDataURL(upiDeepLink, {
      width: 420,
      margin: 1.5,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'H'
    })
      .then(url => setQrCodeUrl(url))
      .catch(err => console.error(err));
  }, [upiDeepLink, cleanUpi]);

  // Copy link handler
  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Copy UPI handler
  const handleCopyUpi = () => {
    navigator.clipboard.writeText(cleanUpi);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // WhatsApp share handler
  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `Hello ${clientName ? clientName : ''}! ✨\n\nHere is your payment link for the invitation website:\n💰 *Amount:* ${formattedINR}\n\n👉 *Pay via Google Pay / PhonePe:* \n${shareUrl}\n\nThank you! - ${payeeName}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  // Celebrate payment confirmation
  const handleConfirmPaid = () => {
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    setHasPaid(true);
    const msg = encodeURIComponent(
      `Hi ${payeeName}! I have completed the payment of ${formattedINR} for "${clientName}".`
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-4 font-sans selection:bg-amber-200">
      
      {/* ========================================================================= */}
      {/* 1. CUSTOMER PAYMENT VIEW (What the client sees when they open your link)  */}
      {/* ========================================================================= */}
      {isClientMode ? (
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-stone-200 overflow-hidden text-center">
          
          {/* Header Banner */}
          <div className="bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 text-white p-7 relative">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-semibold tracking-wider uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Invitation Web Design</span>
            </div>
            <p className="text-xs text-stone-300">Payment Request from</p>
            <h2 className="text-xl font-bold font-serif text-white mt-0.5">{payeeName}</h2>
            
            {clientName && (
              <div className="mt-3 inline-block bg-white/10 px-3 py-1 rounded-lg text-xs text-amber-200">
                For: <span className="text-white font-medium">{clientName}</span>
              </div>
            )}
          </div>

          {/* Amount Display */}
          <div className="p-6 bg-stone-50 border-b border-stone-200">
            <span className="text-xs text-stone-500 uppercase tracking-widest font-semibold block">Total Amount Due</span>
            <div className="text-4xl font-extrabold text-stone-900 font-mono mt-1">
              {formattedINR}
            </div>
          </div>

          {/* Payment Card Body */}
          <div className="p-6 space-y-6">
            
            {/* Dynamic QR Code */}
            <div className="flex flex-col items-center">
              <div className="p-3 bg-white rounded-2xl border-2 border-stone-200 shadow-md">
                {qrCodeUrl ? (
                  <img src={qrCodeUrl} alt="UPI QR" className="w-52 h-52 rounded-xl object-contain" />
                ) : (
                  <div className="w-52 h-52 flex items-center justify-center bg-stone-100 rounded-xl text-stone-400 text-xs">
                    Generating QR...
                  </div>
                )}
              </div>
              <p className="text-xs text-stone-500 mt-2.5 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Scan with GPay, PhonePe, Paytm, or CRED</span>
              </p>
            </div>

            {/* Direct Mobile UPI Buttons */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-400 block">
                Or Tap to Pay Directly on Phone:
              </span>

              <div className="grid grid-cols-3 gap-2">
                <a
                  href={gpayLink}
                  className="py-3 px-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 shadow-sm flex flex-col items-center justify-center gap-1 active:scale-95 transition"
                >
                  <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                  <span className="text-xs font-bold text-stone-800">Google Pay</span>
                </a>

                <a
                  href={phonepeLink}
                  className="py-3 px-2 rounded-xl border border-purple-200 bg-purple-50/40 hover:bg-purple-100/60 shadow-sm flex flex-col items-center justify-center gap-1 active:scale-95 transition"
                >
                  <span className="w-3 h-3 rounded-full bg-purple-600"></span>
                  <span className="text-xs font-bold text-purple-950">PhonePe</span>
                </a>

                <a
                  href={paytmLink}
                  className="py-3 px-2 rounded-xl border border-sky-200 bg-sky-50/40 hover:bg-sky-100/60 shadow-sm flex flex-col items-center justify-center gap-1 active:scale-95 transition"
                >
                  <span className="w-3 h-3 rounded-full bg-sky-500"></span>
                  <span className="text-xs font-bold text-sky-950">Paytm</span>
                </a>
              </div>

              <a
                href={upiDeepLink}
                className="w-full py-3 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 active:scale-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow transition"
              >
                <ArrowUpRight className="w-4 h-4 text-amber-400" />
                <span>Pay via Any UPI App ({formattedINR})</span>
              </a>
            </div>

            {/* Copy UPI Section */}
            <div className="p-3 rounded-xl bg-stone-100/80 border border-stone-200 flex items-center justify-between">
              <div className="text-left overflow-hidden mr-2">
                <span className="text-[10px] text-stone-400 uppercase font-bold block">UPI ID:</span>
                <span className="text-xs font-mono font-bold text-stone-800 truncate block">{cleanUpi}</span>
              </div>
              <button
                onClick={handleCopyUpi}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-stone-300 hover:bg-stone-50 active:scale-95 text-stone-700 shadow-xs flex items-center gap-1 shrink-0 transition"
              >
                {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Payment Sent Confirmation */}
            {hasPaid ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Payment confirmation transmitted! Thank you!</span>
              </div>
            ) : (
              <button
                onClick={handleConfirmPaid}
                className="w-full py-2.5 px-4 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <Send className="w-3.5 h-3.5 text-emerald-700" />
                <span>I Have Paid — Send WhatsApp Receipt</span>
              </button>
            )}

            {/* Switch back to generator link */}
            <div className="pt-2">
              <button
                onClick={() => setIsClientMode(false)}
                className="text-[11px] text-stone-400 hover:text-stone-600 underline"
              >
                Switch to Generator View
              </button>
            </div>

          </div>
        </div>
      ) : (

        /* ========================================================================= */
        /* 2. DESIGNER GENERATOR VIEW (Dead simple: Name, Amount, UPI ID, Share Link)*/
        /* ========================================================================= */
        <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-stone-200/80 overflow-hidden">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white p-6 sm:p-7 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold font-serif">Quick Payment Link Generator</h1>
                <p className="text-xs text-amber-200/80">Set name & amount → send link → customer pays</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="p-6 sm:p-8 space-y-5">
            
            {/* 1. Client / Project Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Client / Project Name
              </label>
              <input
                type="text"
                placeholder="e.g. Rahul & Sneha - Wedding Website"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-4 py-3 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>

            {/* 2. Amount */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Amount to Collect (₹)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-stone-400 font-bold text-base">₹</span>
                <input
                  type="number"
                  placeholder="5000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 text-lg font-mono font-bold rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 text-stone-900"
                />
              </div>

              {/* Quick Amount Chips */}
              <div className="flex gap-2 mt-2">
                {['2000', '3500', '5000', '8000', '10000'].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(val)}
                    className={`px-2.5 py-1 text-xs rounded-lg font-mono font-semibold transition ${
                      amount === val 
                        ? 'bg-amber-600 text-white' 
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    ₹{val}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Your UPI ID & Payee Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Your UPI ID (VPA)
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="rishal.p786@oksbi"
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-semibold rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50"
                />
                <p className="text-[10px] text-stone-400 mt-1">Payment goes directly to this account</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Your Payee Name
                </label>
                <input
                  type="text"
                  value={payeeName}
                  onChange={(e) => setPayeeName(e.target.value)}
                  placeholder="Rishal"
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-stone-50"
                />
                <p className="text-[10px] text-stone-400 mt-1">Name shown on GPay / PhonePe</p>
              </div>
            </div>

            <hr className="border-stone-200 my-4" />

            {/* 4. Action Buttons to Share */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600">
                Send to Customer
              </label>

              {/* Big Copy Link Button */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex-1 py-3.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-98 text-white font-bold text-sm shadow-md shadow-amber-600/20 flex items-center justify-center gap-2 transition"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>Copied Payment Link!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Customer Payment Link</span>
                    </>
                  )}
                </button>

                {/* WhatsApp Share Button */}
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition"
                  title="Share directly via WhatsApp"
                >
                  <Send className="w-4 h-4" />
                  <span>WhatsApp</span>
                </button>
              </div>

              {/* Preview Customer Screen Button */}
              <button
                type="button"
                onClick={() => setIsClientMode(true)}
                className="w-full py-2.5 px-4 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
                <span>Preview What Customer Sees</span>
              </button>
            </div>

            {/* Generated Link Display */}
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                Generated Link:
              </span>
              <p className="text-xs font-mono text-stone-600 truncate selection:bg-amber-200">
                {shareUrl}
              </p>
            </div>

          </div>

          {/* Footer Note */}
          <div className="bg-stone-50 px-6 py-3 border-t border-stone-200 text-center text-[11px] text-stone-400">
            Funds transfer directly to <strong className="text-stone-600">{cleanUpi}</strong> with zero transaction fees.
          </div>

        </div>
      )}

    </div>
  );
}
