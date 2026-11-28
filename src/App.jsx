import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { 
  Copy, 
  Check, 
  Send, 
  ExternalLink, 
  Sparkles, 
  ArrowUpRight, 
  ShieldCheck, 
  QrCode
} from 'lucide-react';

const FIXED_UPI = 'rishal.p786@oksbi';
const FIXED_NAME = 'Rishal';

// Helper to encode bill into a compact token
function encodeBill(amount, name, paymentFor) {
  try {
    const raw = `${amount || '0'}~${name || ''}~${paymentFor || ''}`;
    return btoa(unescape(encodeURIComponent(raw)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch {
    return '';
  }
}

// Helper to decode bill token (supports both compact ~ delimiter and legacy JSON)
function decodeBill(token) {
  if (!token) return null;
  try {
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    const decodedStr = decodeURIComponent(escape(atob(base64)));
    if (decodedStr.startsWith('{')) {
      const json = JSON.parse(decodedStr);
      return { a: json.a || '0', n: json.n || '', f: json.f || '' };
    }
    const parts = decodedStr.split('~');
    return {
      a: parts[0] || '0',
      n: parts[1] || '',
      f: parts[2] || ''
    };
  } catch {
    return null;
  }
}

// Check initial customer mode synchronously so there is NEVER a flash of generator page
function getInitialClientData() {
  if (typeof window === 'undefined') return { isClient: false, amount: '1500', name: '', paymentFor: 'Wedding Website' };
  
  const search = new URLSearchParams(window.location.search);
  const hash = window.location.hash;

  // New short token format: ?bill=...
  const billToken = search.get('bill') || (hash.includes('bill=') ? hash.split('bill=')[1]?.split('&')[0] : null);
  if (billToken) {
    const decoded = decodeBill(billToken);
    if (decoded) {
      return {
        isClient: true,
        amount: decoded.a || '0',
        name: decoded.n || '',
        paymentFor: decoded.f || ''
      };
    }
  }

  // Fallback for legacy format: ?pay=1 or ?amount=...
  if (search.get('pay') === '1' || search.has('amount') || search.has('am')) {
    return {
      isClient: true,
      amount: search.get('am') || search.get('amount') || '1500',
      name: search.get('name') || search.get('client') || '',
      paymentFor: search.get('for') || search.get('paymentFor') || search.get('note') || ''
    };
  }

  return { isClient: false, amount: '1500', name: '', paymentFor: 'Wedding Website' };
}

export default function App() {
  const initial = getInitialClientData();

  // State
  const [isClientMode] = useState(initial.isClient);
  const [clientName, setClientName] = useState(initial.name);
  const [paymentFor, setPaymentFor] = useState(initial.paymentFor || '');
  const [amount, setAmount] = useState(initial.amount);
  
  // UI feedback states
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  // Formatted amount
  const numAmount = parseFloat(amount) || 0;
  const cleanAmount = numAmount.toFixed(2);
  const formattedINR = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(numAmount);

  // Clean UPI Parameters
  // Note: Replace + with %20 so UPI apps like Google Pay render clean spaces instead of plus signs
  const noteParts = [clientName, paymentFor].filter(Boolean);
  const transactionNote = noteParts.join(' - ').slice(0, 48) || 'Design Payment';
  const upiQuery = new URLSearchParams({
    pa: FIXED_UPI,
    pn: FIXED_NAME,
    am: cleanAmount,
    cu: 'INR',
    tn: transactionNote
  }).toString().replace(/\+/g, '%20');

  // Standard UPI URI - allows customer to pick Bank Account or UPI app of choice
  const upiDeepLink = `upi://pay?${upiQuery}`;
  const gpayLink = `tez://upi/pay?${upiQuery}`;
  const phonepeLink = `phonepe://pay?${upiQuery}`;
  const paytmLink = `paytmmp://pay?${upiQuery}`;

  // Short, professional customer link (zero UPI ID or raw amount exposed)
  const shortToken = encodeBill(amount, clientName, paymentFor);
  const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const baseOrigin = isLocal ? 'https://payments.rishal.studio' : window.location.origin;
  const customerLink = `${baseOrigin}/?bill=${shortToken}`;

  // Generate QR Code
  useEffect(() => {
    QRCode.toDataURL(upiDeepLink, {
      width: 440,
      margin: 1.5,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'H'
    })
      .then(url => setQrCodeUrl(url))
      .catch(err => console.error(err));
  }, [upiDeepLink]);

  // Copy link handler
  const handleCopyLink = () => {
    navigator.clipboard.writeText(customerLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Copy UPI handler
  const handleCopyUpi = () => {
    navigator.clipboard.writeText(FIXED_UPI);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // WhatsApp share handler
  const handleShareWhatsApp = () => {
    const details = [
      clientName ? `👤 *Client:* ${clientName}` : '',
      paymentFor ? `🏷️ *Payment For:* ${paymentFor}` : '',
      `💰 *Amount:* ${formattedINR}`
    ].filter(Boolean).join('\n');

    const text = encodeURIComponent(
      `Hello ${clientName ? clientName : ''}! ✨\n\nHere is your secure payment link:\n${details}\n\n👉 *Tap to Pay via Google Pay / PhonePe / UPI:* \n${customerLink}\n\nThank you!`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  // =========================================================================
  // 1. CUSTOMER PAYMENT VIEW (100% isolated - no generator glance or links)
  // =========================================================================
  if (isClientMode) {
    return (
      <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-4 font-sans selection:bg-amber-200">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200/90 overflow-hidden text-center">
          
          {/* Header Banner */}
          <div className="bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 text-white p-7 relative">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-semibold tracking-wider uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Invitation Web Design</span>
            </div>
            <p className="text-xs text-stone-300">Payment Request from</p>
            <h2 className="text-2xl font-bold font-serif text-white mt-0.5">{FIXED_NAME}</h2>
            
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {clientName && (
                <div className="inline-block bg-white/10 px-3.5 py-1 rounded-xl text-xs text-amber-200">
                  Client: <span className="text-white font-semibold">{clientName}</span>
                </div>
              )}
              {paymentFor && (
                <div className="inline-block bg-white/10 px-3.5 py-1 rounded-xl text-xs text-amber-200">
                  Payment For: <span className="text-white font-semibold">{paymentFor}</span>
                </div>
              )}
            </div>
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
              <p className="text-xs text-stone-500 mt-2.5 flex items-center gap-1 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Scan with GPay, PhonePe, Paytm, or any UPI app</span>
              </p>
            </div>

            {/* Direct Mobile UPI Buttons */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-400 block">
                Tap to Pay via App on Phone:
              </span>

              {/* Dedicated Quick-Open Buttons: GPay, PhonePe, Paytm */}
              <div className="grid grid-cols-3 gap-2">
                <a
                  href={gpayLink}
                  className="py-3 px-2 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-100 text-blue-950 shadow-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0"></span>
                  <span className="text-xs font-bold">GPay</span>
                </a>

                <a
                  href={phonepeLink}
                  className="py-3 px-2 rounded-xl border border-purple-200 bg-purple-50/50 hover:bg-purple-100 text-purple-950 shadow-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-600 shrink-0"></span>
                  <span className="text-xs font-bold">PhonePe</span>
                </a>

                <a
                  href={paytmLink}
                  className="py-3 px-2 rounded-xl border border-sky-200 bg-sky-50/50 hover:bg-sky-100 text-sky-950 shadow-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0"></span>
                  <span className="text-xs font-bold">Paytm</span>
                </a>
              </div>

              {/* Main Pay with Any UPI App */}
              <a
                href={upiDeepLink}
                className="w-full py-3.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 active:scale-95 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition"
              >
                <ArrowUpRight className="w-4 h-4 text-amber-400" />
                <span>Pay via Any UPI App ({formattedINR})</span>
              </a>
            </div>

            {/* Copy UPI Section */}
            <div className="p-3.5 rounded-xl bg-stone-100/90 border border-stone-200 flex items-center justify-between">
              <div className="text-left overflow-hidden mr-2">
                <span className="text-[10px] text-stone-400 uppercase font-bold block">UPI ID:</span>
                <span className="text-xs font-mono font-bold text-stone-800 truncate block">{FIXED_UPI}</span>
              </div>
              <button
                onClick={handleCopyUpi}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-stone-300 hover:bg-stone-50 active:scale-95 text-stone-700 shadow-xs flex items-center gap-1 shrink-0 transition"
              >
                {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

          </div>

          {/* Clean footer */}
          <div className="bg-stone-50 px-6 py-3 border-t border-stone-200 text-[11px] text-stone-400">
            Secure Direct Peer-to-Peer UPI Payment
          </div>

        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. DESIGNER GENERATOR VIEW (Dead simple: Name, Amount, Copy Link)
  // =========================================================================
  return (
    <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-4 font-sans selection:bg-amber-200">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-stone-200/80 overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white p-6 sm:p-7">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-serif">Quick Payment Link Generator</h1>
              <p className="text-xs text-amber-200/80">Set client name & amount → customer pays to your account</p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-5">
          
          {/* 1. Client Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              Client Name
            </label>
            <input
              type="text"
              placeholder="e.g. Rahul & Sneha"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-4 py-3 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
            />
          </div>

          {/* 2. Payment For */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              Payment For
            </label>
            <input
              type="text"
              placeholder="e.g. Wedding Website Design / 50% Advance / Final Settlement"
              value={paymentFor}
              onChange={(e) => setPaymentFor(e.target.value)}
              className="w-full px-4 py-3 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
            />
            {/* Quick Presets for Payment For */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[
                'Website Design',
                'Invitation Design',
                'Wedding Website',
                'Nikah Invitation',
                'House Warming Invitation',
                'Reception Invitation',
                'Save The Date',
                'Advance',
                'Balance'
              ].map((preset) => {
                const isActive = paymentFor === preset || paymentFor.endsWith(`- ${preset}`);
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      if (preset === 'Advance' || preset === 'Balance') {
                        // If already has a primary service, append or switch Advance/Balance
                        if (paymentFor && !paymentFor.includes(preset)) {
                          const cleaned = paymentFor.replace(/ - (Advance|Balance)$/, '');
                          setPaymentFor(`${cleaned} - ${preset}`);
                          return;
                        }
                      }
                      setPaymentFor(preset);
                    }}
                    className={`px-2.5 py-1 text-xs rounded-lg transition ${
                      isActive
                        ? 'bg-amber-600 text-white font-semibold shadow-xs'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-200'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Amount */}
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
            <div className="flex flex-wrap gap-2 mt-2">
              {['500', '1000', '1500', '2000', '2500', '3000'].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className={`px-3 py-1.5 text-xs rounded-lg font-mono font-bold transition ${
                    amount === val 
                      ? 'bg-amber-600 text-white shadow-sm' 
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200'
                  }`}
                >
                  ₹{val}
                </button>
              ))}
            </div>
          </div>

          {/* Verified Payee Details info box */}
          <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] text-stone-400 uppercase font-bold block">Payee Account:</span>
              <span className="font-mono font-bold text-stone-800">{FIXED_UPI}</span>
              <span className="text-stone-500 ml-1.5">({FIXED_NAME})</span>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
              Direct Transfer
            </span>
          </div>

          <hr className="border-stone-200 my-2" />

          {/* 3. Action Buttons to Share */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600">
              Generate & Send Customer Link
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex-1 py-3.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-98 text-white font-bold text-sm shadow-md shadow-amber-600/20 flex items-center justify-center gap-2 transition"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Copied Short Link!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Customer Payment Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition"
                title="Send via WhatsApp"
              >
                <Send className="w-4 h-4" />
                <span>WhatsApp</span>
              </button>
            </div>

            <a
              href={customerLink}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 px-4 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition text-center"
            >
              <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
              <span>Preview Customer View (New Tab)</span>
            </a>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-stone-50 px-6 py-3 border-t border-stone-200 text-center text-[11px] text-stone-400">
          All client payments transfer directly to <strong className="text-stone-600">{FIXED_UPI}</strong>
        </div>

      </div>
    </div>
  );
}
