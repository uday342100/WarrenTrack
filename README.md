# 🛡️ WarranTrack — AI-Powered Warranty & Return Tracker

**WarranTrack** is a full-stack smart assistant that tracks purchase receipts, return deadlines, and warranty expiration dates. Powered by Google Gemini AI, it automatically extracts purchase details from uploaded receipt images or raw confirmation emails, alerts you before return windows expire, and drafts professional return/warranty dispute letters with one click.

---

## ✨ Features

- 📄 **Smart AI Extraction**: Upload receipt photos or paste confirmation emails to automatically extract item name, price, purchase date, return window, warranty length, and seller policy with Google Gemini AI.
- ⏳ **Deadlines & Urgency Tracking**: Real-time countdowns and urgency badges for expiring return windows and warranty periods.
- ✉️ **Dispute & Return Message Generator**: AI-generated return requests, warranty claims, and seller inquiry messages formatted and ready to send.
- ☁️ **Cloud Storage**: Secure receipt image hosting via ImageKit with fast global CDN delivery.
- 📊 **Dashboard & Analytics**: Track total active warranties, pending returns, and potential savings.
- 📱 **Responsive Design**: Fast, modern interface built with React, Vite, and Tailwind CSS.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide Icons, Axios, React Router v7
- **Backend**: Node.js, Express.js (v5), Multer (in-memory file upload)
- **Database**: MongoDB with Mongoose
- **AI & Storage**: Google Gemini Flash API (`@google/generative-ai`), ImageKit SDK

---

## 📁 Repository Structure

```
WarranTrack/
├── backend/                # Node.js Express REST API
│   ├── src/
│   │   ├── config/         # DB, Gemini, and ImageKit configurations
│   │   ├── controllers/    # API controllers
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express routes
│   │   ├── services/       # AI & business logic
│   │   └── utils/          # Helpers & calculations
│   ├── .env.example        # Backend environment template
│   └── server.js           # Server entry point
├── frontend/               # React + Vite application
│   ├── src/
│   │   ├── api/            # Axios API client
│   │   ├── components/     # UI components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Application views
│   │   └── utils/          # Formatting & date utilities
│   ├── .env.example        # Frontend environment template
│   ├── vercel.json         # SPA routing rewrite for Vercel
│   └── vite.config.js      # Vite configuration
└── README.md
```

---

## 🚀 Local Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/try/download/community) locally installed or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cloud cluster.
- (Optional) [Google Gemini API Key](https://aistudio.google.com/) for live AI extraction.
- (Optional) [ImageKit Account](https://imagekit.io/) for cloud receipt uploads.

### 1. Backend Setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Start the backend server:

```bash
npm run dev
# Server will run at http://localhost:5000
```

### 2. Frontend Setup

In a new terminal window:

```bash
cd frontend
npm install
```

Start the frontend development server:

```bash
npm run dev
# Frontend will run at http://localhost:5173
```

---

## 🌐 Live Deployment Guide

### Deploying the Backend (e.g., Render / Railway)

1. **Host**: Deploy the `backend/` folder on [Render](https://render.com/) or [Railway](https://railway.app/) as a **Web Service**.
2. **Build Command**: `npm install`
3. **Start Command**: `npm start`
4. **Environment Variables**:
   - `MONGODB_URI`: Your MongoDB Atlas connection string (`mongodb+srv://...`)
     > *Note*: Ensure you add `0.0.0.0/0` in your MongoDB Atlas Network Access IP whitelist.
   - `GEMINI_API_KEY`: Your Gemini API key
   - `IMAGEKIT_PUBLIC_KEY`: Your ImageKit public key
   - `IMAGEKIT_PRIVATE_KEY`: Your ImageKit private key
   - `IMAGEKIT_URL_ENDPOINT`: Your ImageKit URL endpoint
   - `PORT`: Automatically set by the host (or default `5000`)

### Deploying the Frontend (e.g., Vercel / Netlify)

1. **Host**: Import the repository on [Vercel](https://vercel.com/) or [Netlify](https://www.netlify.com/).
2. **Root Directory**: `frontend`
3. **Framework Preset**: `Vite`
4. **Build Command**: `npm run build`
5. **Output Directory**: `dist`
6. **Environment Variables**:
   - `VITE_API_BASE_URL`: The live URL of your deployed backend API (e.g. `https://warrantrack-api.onrender.com/api`)

---

## 📄 License

MIT License. See [LICENSE](LICENSE) for details.
