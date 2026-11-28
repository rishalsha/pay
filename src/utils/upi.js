/**
 * Generates valid UPI deep links and QR payload
 */

export function buildUpiUri({ upiId, payeeName, amount, note, invoiceNumber }) {
  if (!upiId) return '';
  
  const cleanUpi = upiId.trim();
  const cleanName = (payeeName || 'Freelance Designer').trim();
  const formattedAmount = Number(amount || 0).toFixed(2);
  const transactionNote = (note || `Invoice ${invoiceNumber || 'Payment'}`).trim();

  const params = new URLSearchParams();
  params.append('pa', cleanUpi);
  params.append('pn', cleanName);
  if (formattedAmount > 0) {
    params.append('am', formattedAmount);
  }
  params.append('cu', 'INR');
  if (transactionNote) {
    params.append('tn', transactionNote);
  }

  return `upi://pay?${params.toString().replace(/\+/g, '%20')}`;
}

export function getAppUpiLink(scheme, upiUri) {
  if (!upiUri) return '#';
  const query = upiUri.replace('upi://pay?', '');
  
  switch (scheme) {
    case 'gpay':
      return `tez://upi/pay?${query}`;
    case 'phonepe':
      return `phonepe://pay?${query}`;
    case 'paytm':
      return `paytmmp://pay?${query}`;
    case 'bhim':
      return `bhim://pay?${query}`;
    case 'generic':
    default:
      return upiUri;
  }
}

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 0
  }).format(num);
}
