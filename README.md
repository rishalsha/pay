# InvitaPay 💌✨
### Professional Invoice & Dynamic UPI Payment Generator for Invitation Web Designers

**InvitaPay** is a bespoke billing and payment portal created specifically for freelance web designers crafting wedding, event, and milestone celebration invitation websites.

Instead of sending an informal screenshot of a GPay QR code, InvitaPay gives your clients a luxury, agency-grade invoice experience with embedded instant UPI payment links and dynamic QR codes pre-filled with the exact balance due.

---

## 🌟 Key Highlights

### 1. Dynamic UPI QR Code & Direct Bank Routing
- Generates standard dynamic UPI QR codes (`upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...`).
- When customers scan the code with **Google Pay**, **PhonePe**, **Paytm**, **CRED**, or any BHIM UPI app, **the amount and payee details are pre-filled automatically** and the money is deposited directly into your bank account.
- Zero payment gateway fees or intermediate cut. 100% peer-to-peer into your account.

### 2. Mobile 1-Tap UPI Pay Buttons
- For clients viewing their bill on a smartphone:
  - **Google Pay** (launches GPay directly)
  - **PhonePe** (launches PhonePe directly)
  - **Paytm** (launches Paytm directly)
  - **Any UPI App** (opens device's default UPI handler)
- 1-click **Copy UPI ID** button with copied feedback.

### 3. Tailored for Invitation Designers
- **1-Click Presets**:
  - *Royal Wedding Website Suite* (RSVP system, Google Sheets & WhatsApp confirmation, maps, domain setup)
  - *Minimalist Save-The-Date* (animated invitations, countdown, calendar sync)
  - *Luxury Multi-Event Experience* (Sangeet, Mehendi, Haldi & Reception schedules, audio player, photo wall)
  - *Anniversary / Milestone Celebration*
- **4 Aesthetic Themes**:
  - Royal Champagne & Gold
  - Blush & Rose Gold
  - Imperial Emerald
  - Modern Studio Minimalist

### 4. Client Sharing & Instant WhatsApp Notification
- **One-Tap WhatsApp Share**: Automatically generates a formatted WhatsApp message with bill breakdown and direct pay link.
- **Interactive Serverless Links**: Compresses the entire invoice into a client-safe URL hash (`#view=client&data=...`) so clients see the clean, uneditable bill with pay buttons without needing a backend server database.
- **Client Payment Confirmation**: Clients can tap *"I Have Paid — Send WhatsApp Receipt"* to confirm the payment with you instantly.
- **A4 Print / Save as PDF**: Clean print stylesheets hide all builder controls and generate an A4 vector PDF.
- **Download Standalone .HTML**: Save a portable invoice file that you can host on your client's invitation domain (e.g., `weddingdomain.com/bill.html`).

---

## 🚀 Running the Project

```bash
cd /home/rishal/Projects/invitation-invoice-generator

# Install dependencies (already completed)
npm install

# Start local server
npm run dev

# Or build for production / hosting
npm run build
```

The app is currently running live on:
- **Local:** `http://localhost:3000`
- **Network (Phone / Tablet on same Wi-Fi):** `http://192.168.1.74:3000`

---

## ⚙️ How to Set Up Your Account Details

1. Open the website at `http://localhost:3000`.
2. Click the **Profile / Set UPI ID** button in the top right navigation bar.
3. Enter:
   - **UPI ID (VPA)**: e.g. `yourname@okhdfcbank`, `9876543210@paytm`, or `yourname@upi`.
   - **Payee Name**: Your official bank-registered name.
   - **Studio Name & Tagline**: e.g. *Aura Invitation Studio*.
   - **Phone & Email**: For WhatsApp and correspondence.
4. Click **Save Profile**. It is saved to your browser's `localStorage` so you never have to re-enter it.
