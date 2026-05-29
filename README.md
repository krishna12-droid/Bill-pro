# BillPro - Professional Billing System

## 🚀 Quick Start

Double-click `start.bat` to launch both servers and open the app in your browser.

Or start manually:
```
# Terminal 1 - Backend
cd backend
node index.js

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Open: **http://localhost:5173**

---

## 🔐 Login Credentials

| Role | Password | Access |
|------|----------|--------|
| **Admin** | `admin123` | Products, Reports, Analytics, Settings |
| **Billing** | `billing123` | Create Bills, Bill History |

> Change passwords in: Admin → Settings

---

## ✨ Features

### Admin Dashboard
- 📊 Revenue, GST, invoice analytics with charts
- 📈 Monthly revenue trend and invoice volume
- 🥇 Top selling products
- 💳 Payment mode breakdown (Pie chart)
- 📄 Export full sales report as PDF

### Product Management
- ➕ Add products with: Name, Price, GST Rate, HSN Code, Category, Unit
- ✏️ Edit any product details
- 🗑️ Delete (soft delete) or permanently remove
- 🔍 Search by name, category, or HSN code
- 💰 Auto-calculates Price + GST preview

### Billing
- 🔍 Search products by name (live dropdown)
- 🛒 Add to cart with quantity controls (+ / -)
- 🧮 Real-time GST calculation per item
- 📋 CGST + SGST breakdown per GST rate
- 👤 Optional customer details (name, phone, email, address)
- 💳 Payment mode selection (Cash, UPI, Card, etc.)
- 📝 Notes field for special instructions
- 🧾 Generate bill → saved instantly to database
- 📥 Download bill as professional PDF

### Bill Management (Admin)
- 📋 View all bills with search and status filter
- 👁️ View full bill details in a modal
- 🔄 Toggle paid/pending status
- 📥 Download any bill as PDF
- 🗑️ Delete invoices

### Reports
- 📅 Filter by date range
- 📊 Monthly revenue and GST charts
- 📉 Invoice volume trend line chart
- 🥧 Payment mode pie chart
- 🏆 Top products table with revenue share bars
- 📄 Export comprehensive PDF report

### Settings
- 🏪 Shop name, address, phone, email
- 📋 GSTIN and state code
- 🔒 Change admin and billing passwords
- 💱 Currency symbol selection

---

## 🧾 GST Rules Applied

Bills follow Indian GST rules:
- **CGST** = GST Rate ÷ 2 (Central)
- **SGST** = GST Rate ÷ 2 (State)
- Applicable rates: 0%, 3%, 5%, 12%, **18%** (default), 28%
- HSN Code field for each product
- Full tax invoice with GSTIN on PDF

---

## 📄 PDF Bills Include

- Shop name, address, GSTIN
- Invoice number, date, payment mode
- Customer details
- Itemized table with quantity, rate, GST%, GST amount
- GST break-up table (CGST + SGST per rate slab)
- Grand total with GST breakdown
- "PAID" watermark stamp for paid bills
- Professional dark-themed design

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Database | SQLite via Prisma ORM |
| PDF | jsPDF + jspdf-autotable |
| Charts | Recharts |
| Icons | Lucide React |
| Fonts | Inter + Outfit (Google Fonts) |
