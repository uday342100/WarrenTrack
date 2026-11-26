# AI Return & Warranty Guardian — Backend API

An AI-powered purchase protection backend built with **Node.js**, **Express**, **MongoDB**, **OpenAI**, and **ImageKit**.

This API extracts purchase details from confirmation emails, order receipts, or images, deterministically calculates return deadlines and warranty expiration dates, stores purchases in MongoDB, and generates formal return/warranty messages.

---

## Architecture & Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **AI Engine**: OpenAI API (GPT-4o Vision & Structured Outputs)
- **Image Storage**: ImageKit.io
- **Policy Engine**: Local JSON Dataset (`src/data/policies.json`)
- **Deadline Logic**: Deterministic JavaScript Date Engine (`src/services/deadlineService.js`)

---

## High-Level System Architecture

```text
                  React Frontend (Later)
                            |
                            | HTTP / REST API
                            v
                   Node.js + Express API
                            |
       +--------------------+--------------------+
       |                    |                    |
       v                    v                    v
  Controllers            Services            Middleware
       |                    |
       |       +------------+------------+
       |       |            |            |
       v       v            v            v
   MongoDB  OpenAI       ImageKit   Policies JSON
```

---

## Getting Started

### 1. Environment Variables Setup

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

`.env` fields:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/warrantrack

OPENAI_API_KEY=your_openai_api_key
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

---

## Complete API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | API Health & status check |
| `POST` | `/api/extract/text` | Extract purchase details from raw text |
| `POST` | `/api/extract/receipt` | Extract purchase details from receipt image/URL |
| `GET` | `/api/upload/auth` | Retrieve ImageKit direct upload signature |
| `POST` | `/api/purchases` | Create a purchase (calculates policy & deadlines) |
| `GET` | `/api/purchases` | Get all purchases sorted by urgency |
| `GET` | `/api/purchases/:id` | Get purchase by ID |
| `PUT` | `/api/purchases/:id` | Update purchase (recalculates deadlines) |
| `DELETE` | `/api/purchases/:id` | Delete purchase record |
| `POST` | `/api/purchases/:id/recalculate` | Recalculate policy & deadlines for existing purchase |
| `POST` | `/api/messages/generate` | Generate formal return request or warranty claim email |

---

## Example API Requests

### 1. Health Check
```http
GET http://localhost:5000/api/health
```

### 2. Text Extraction
```http
POST http://localhost:5000/api/extract/text
Content-Type: application/json

{
  "text": "Amazon order #408-1234567 confirmed on 10 Oct 2026. Sony WH-1000XM5 Headphones for Rs 29,990."
}
```

### 3. Create Purchase
```http
POST http://localhost:5000/api/purchases
Content-Type: application/json

{
  "productName": "Sony WH-1000XM5 Headphones",
  "category": "electronics",
  "platform": "Amazon",
  "purchaseDate": "2026-10-01",
  "deliveryDate": "2026-10-03",
  "price": 29990,
  "currency": "INR",
  "orderId": "408-1234567"
}
```

### 4. Generate Return Message
```http
POST http://localhost:5000/api/messages/generate
Content-Type: application/json

{
  "type": "return",
  "purchaseId": "<PURCHASE_ID>"
}
```

---

## Testing with Postman

A ready-to-use Postman Collection is included in the project:
`postman/AI-Return-Warranty-Guardian.postman_collection.json`

Import this file into Postman to test all endpoints. The environment variable `{{baseUrl}}` is preconfigured to `http://localhost:5000`.
