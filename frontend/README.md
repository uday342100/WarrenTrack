# WarrenTrack Frontend — AI Return & Warranty Guardian

A modern, responsive, SaaS-style React frontend for **WarrenTrack**, built with Vite, Tailwind CSS, Axios, React Router, and Lucide React.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Start Development Server
```bash
npm run dev
```
The frontend will start at: `http://localhost:5173`

---

## 🛠️ Features & Pages

- **Dashboard (`/`)**:
  - Live metric cards (Total Purchases, Active Returns, Active Warranties, Expiring Soon)
  - "Needs Attention" alert widget for items with approaching return windows
  - Recent purchases overview with deterministic countdown calculations
  - Full empty, loading, and error states

- **My Purchases (`/purchases`)**:
  - Live search across products, platforms, sellers, and order IDs
  - Status filters (`All`, `Active`, `Closing Soon`, `Expired`)
  - Category filters (`Electronics`, `Appliances`, `Fashion`, `Beauty`, `Books`, etc.)
  - Multi-column sorting (Purchase date, Return deadline, Price)
  - Full CRUD operations (View, Recalculate, Delete)

- **Purchase Details (`/purchases/:id`)**:
  - Detailed product view with price, store, dates, order reference, and ImageKit receipt proof
  - Return Policy card with eligibility, days window, deadline date, and source
  - Warranty card with coverage months, expiry date, and remaining duration
  - Gemini AI Message Generator triggers for Return Requests, Warranty Claims, and Support inquiries

- **Urgent Items (`/urgent`)**:
  - Dedicated focus view for purchases with approaching or expired return windows and warranties
  - Quick action shortcuts to draft return emails and claim warranties

- **AI Assistants & Extraction**:
  - **Scan Receipt**: Upload receipt images directly to ImageKit with automated Gemini AI extraction into an editable review form
  - **Paste Text**: Paste email confirmation text for instant AI parsing
  - **Message Generator**: Draft formal refund requests, warranty tickets, and support emails with one-click copy to clipboard
