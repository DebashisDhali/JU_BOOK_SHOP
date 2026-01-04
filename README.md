# JU Book Shop Management System 🚀

A real-world, production-ready MERN stack application for barcode-based inventory and sales management.

## ✨ Features
- **Smart Inventory**: CRUD operations with automatic barcode generation (`JU-BS-YYYY-XXXXXX`).
- **Barcode System**: 
    - Keyboard-simulated scanner input for POS.
    - Professional Code128 sticker generation and printing.
- **POS (Point of Sale)**: High-speed barcode scan entry for sales, inventory auto-reduction.
- **Financial Module**: Track investments, sales, expenses, and net profit.
- **Analytics Dashboard**: Real-time charts for revenue trends and stock health.
- **RBAC**: Admin (Full Access) and Staff (Sales/Inventory only) roles.

## 🛠 Tech Stack
- **Frontend**: React, Tailwind CSS, Lucide React, Recharts.
- **Backend**: Node.js, Express, MongoDB.
- **Security**: JWT Authentication, Bcrypt password hashing.

## 🚀 Setup Instructions

### Prerequisites
- Node.js installed.
- MongoDB running locally (or update `.env`).

### 1. Backend Setup
```bash
cd server
npm install
# Update .env with your MONGO_URI and JWT_SECRET
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```

### 3. Default Login (Admin)
*Note: You need to register the first admin user via API or using a Register tool if implemented.*
*Tip: I've implemented a registration route at `/api/users`. You can use Postman to create the first admin.*

## 📟 Barcode Simulation Explanation
This system is **Hardware Ready**. 
- In the `POS` and `Inventory` screens, the input fields are designed to handle keyboard input. 
- Since standard USB Barcode Scanners act as keyboard HID (Human Interface Devices) and send an "Enter" key after reading, this system works out-of-the-box with any USB scanner.
- Just keep the input field focused (the POS screen auto-focuses on load).

## 📈 Future Enhancements
- Export to Excel/CSV for accounting.
- Multiple local shop synchronization.
- Customer loyalty points.
