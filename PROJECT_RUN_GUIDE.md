# 🚀 Premvati - Project Run Guide

This guide outlines the step-by-step instructions to run the entire **Premvati** ecosystem: the **Backend API & Database**, the **Staff Portals (Admin Panel, Chef KDS, Cashier POS)**, and the **Customer Mobile Application**.

---

## 📋 Overview of Components

| Component | Technology | Target Platform | Access / URL |
| :--- | :--- | :--- | :--- |
| **Backend & Real-Time Socket** | Node.js, Express, MongoDB, Socket.io | Server | `http://localhost:5000` |
| **Staff Portals (Admin / Chef / Cashier)** | Flutter (Web) | Chrome / Web Browser | Auto-opened by Flutter |
| **Customer Application** | Flutter (Mobile) | Android Emulator / Physical Device | Mobile App Screen |

---

## 🛠️ Step 1: Start the Backend & Database

Ensure MongoDB is installed and running locally, then initialize and launch the backend server.

### 1. Ensure MongoDB is Running
Make sure MongoDB is listening on local port `27017` (`mongodb://127.0.0.1:27017/premvati_db`).

### 2. Launch Backend Server
Open PowerShell or Command Prompt and run:

```powershell
# Navigate to backend directory
cd d:\Premvati\premvati-backend

# Install dependencies (only required on first setup)
npm install

# Seed initial database (branches, dishes, staff credentials, initial orders)
npm run seed

# Start server
npm start
```

* Backend runs at: `http://localhost:5000`
* Verify health check in browser: [`http://localhost:5000/api/health`](http://localhost:5000/api/health)

---

## 💻 Step 2: Start Staff Portals (Admin Panel, Chef KDS & Cashier Dashboard)

The **Super Admin Central Portal**, **Chef Kitchen Display System (KDS)**, and **Cashier Point-of-Sale (POS)** are unified in the Flutter Web build.

### 1. Launch in Chrome
Open a **new terminal** and run:

```powershell
cd d:\Premvati\premvati-frontend
flutter run -d chrome
```

### 2. Log In to Desired Dashboard
When Chrome opens, you will see the **Staff Portal Sign-In** screen. Click the **Quick 1-Click Demo Logins** or enter the credentials below:

| Role / Dashboard | Email | Password | Console Features |
| :--- | :--- | :--- | :--- |
| **👑 Super Admin Panel** | `admin@premvati.com` | `Admin@123` | Multi-branch overview, aggregate revenue & GST, staff onboarding, customer management |
| **👨‍🍳 Chef Dashboard (KDS)** | `chef.sg@premvati.com` | `Chef@123` | Live FIFO ticket queue, unidirectional progression (`RECEIVED` → `PREPARING` → `READY` → `COMPLETED`), 86 out-of-stock toggle |
| **👨‍💼 Cashier Dashboard (POS)** | `cashier.sg@premvati.com` | `Cashier@123` | Walk-in counter billing, table order management, daily Farali switch, counter balancing |

> 💡 **Multi-Dashboard Testing Tip**:
> Open an **Incognito / Private tab** in Chrome at the same URL so you can run the **Chef KDS** and **Cashier POS** side-by-side simultaneously. Real-time updates sync instantly via WebSockets without refreshing.
> To switch accounts in the same tab, click **"Sign Out"** at the top right of the navigation bar.

---

## 📱 Step 3: Start the Customer Application

The Customer food ordering application is configured for mobile devices and emulators.

### 1. Start an Android Emulator
* Open **Android Studio** -> Device Manager -> Start an emulator (e.g. Pixel 7 / API 34).
* Alternatively, plug in an Android phone with **USB Debugging** enabled.

### 2. Launch the Flutter App on Mobile
Open a **new terminal** and run:

```powershell
cd d:\Premvati\premvati-frontend
flutter run -d emulator
```
*(Or choose the emulator directly from your IDE and click **Run / Debug**).*

### 3. Customer Authentication
The mobile app automatically routes to the **Customer Mobile Screen**:
* **Email / Mobile**: Enter `customer@premvati.com` (or any valid mobile number).
* **Universal Demo OTP**: Enter **`123456`** (the generated OTP is also printed in the backend terminal).

### 4. Customer Features
* Browse Swiggy/Zomato-style Sattvic & Farali menus.
* Add items, choose Meal Slots, apply coupons, and checkout (Cash on Counter / UPI / Razorpay).
* Track real-time order status updates pushed live by the Chef KDS.
* Book dining tables.

---

## ⚡ Quick Reference Checklist

```text
[Terminal 1] Backend:
cd d:\Premvati\premvati-backend
npm run seed
npm start

[Terminal 2] Staff Web Portals (Admin / Chef / Cashier):
cd d:\Premvati\premvati-frontend
flutter run -d chrome

[Terminal 3] Customer Mobile App:
cd d:\Premvati\premvati-frontend
flutter run -d emulator
```

---

## 🎬 How to Present / Live Demo Walkthrough (Act 1 to Act 6)

Follow this step-by-step walkthrough to present the entire ecosystem seamlessly to a client, interviewer, or stakeholder.

---

### 🖥️ Pre-Demo Setup (Arrange Your Screen)

To get the **"Wow" effect**, place your windows side-by-side on your screen so the audience can see real-time updates happen across devices simultaneously:

| Left Half of Screen | Top Right | Bottom Right |
| :---: | :---: | :---: |
| 📱 **Android Emulator**<br>*(Customer Mobile App)* | 👨‍🍳 **Chrome Normal Window**<br>*(Chef KDS Screen)* | 👨‍💼 **Chrome Incognito Window**<br>*(Cashier POS Screen)* |

---

### 🎬 Act 1: The Setup & Login (30 Seconds)

**What you say:**
> *"Premvati is an enterprise restaurant ecosystem with role-based access control. Here on the left is our Customer Mobile App. On the right, we have our restaurant staff portals running in real time."*

1. **On Android Emulator (Customer)**:
   * Open app → Enter email: `customer@premvati.com`
   * Enter OTP: **`123456`** → Click **Verify & Continue**.
2. **On Chrome Normal Window (Chef)**:
   * Visit your Web Portal URL → Click the quick chip **"Chef (SG)"** (or `chef.sg@premvati.com` / `Chef@123`).
   * The **Chef KDS (Kitchen Display System)** appears.
3. **On Chrome Incognito Window (Cashier)**:
   * Visit your Web Portal URL → Click the quick chip **"Cashier (SG)"** (or `cashier.sg@premvati.com` / `Cashier@123`).
   * The **Cashier POS Billing Console** appears.

---

### ⚡ Act 2: The Real-Time Order Flow (The "Magic" Moment) (90 Seconds)

**What you say:**
> *"Now let's simulate a customer placing an order. Notice how Socket.io instantly dispatches the ticket directly into the kitchen without anyone refreshing any page."*

1. **On Mobile (Customer)**:
   * Browse the menu (showcase categories like Thali, Snacks, Beverages).
   * Tap on **"Swaminarayan Khichdi Kadhi"** or **"Gujarati Deluxe Thali"** → Tap **Add to Cart**.
   * Go to **Cart** (bottom cart bar or icon).
   * Select Dining Mode: **Dine-In** (Table 4) or **Takeaway**.
   * Select Payment Method: **Pay at Counter / Cash**.
   * Tap **Place Order**.
2. **Watch the Chef KDS & Cashier POS**:
   * 👉 **Point to Chef screen:** Without refreshing, a new ticket immediately appears under **"RECEIVED"** with an audible chime/badge showing Table number, items, and a live elapsed timer!
   * 👉 **Point to Cashier POS:** The active table/token counter updates instantly.

---

### 👨‍🍳 Act 3: Kitchen State Machine & Live Tracking (60 Seconds)

**What you say:**
> *"In a busy kitchen, chefs need a strict one-way state machine so food is never lost or reverted. Watch the customer's phone as the chef works on the order."*

1. **On Mobile (Customer)**:
   * Leave the customer's phone on the **Order Tracking Screen** (shows status: `Order Placed / Received`).
2. **On Chef KDS**:
   * Find the ticket and click **"Start Preparing"** (moves to `PREPARING` column).
   * 👉 **Show Mobile screen:** The status bar instantly turns blue and updates to **"Preparing in Kitchen"** in real time!
3. **On Chef KDS**:
   * Click **"Mark as Ready"** (moves to `READY FOR PICKUP`).
   * 👉 **Show Mobile screen:** Customer immediately gets the alert: **"Your food is ready for pickup at Counter 1!"**

---

### 🌿 Act 4: The Signature "Farali" (Fasting) Switch (45 Seconds)

**What you say:**
> *"Premvati specializes in Farali (fasting/vrat) dining heritage. During sacred fasting days like Ekadashi, the restaurant can toggle Farali Mode, which instantly updates all menus across every customer device in the city."*

1. **On Cashier POS**:
   * Locate the **"Farali Fasting Mode"** toggle in the top bar.
   * Flip it to **ON**.
2. **On Mobile (Customer)**:
   * Return to the Home Menu.
   * 👉 **Notice:** The regular menu items (Rotli, Dal, Rice) are automatically hidden, and the menu highlights strictly Farali items (*Sabudana Khichdi, Moraiyo & Kadhi, Farali Pattice*).
3. **Flip it back OFF**: Regular Sattvic dishes reappear instantly.

---

### 🚫 Act 5: Kitchen Out-of-Stock (The 86 List) (30 Seconds)

**What you say:**
> *"If the kitchen runs out of ingredients for a dish, the Chef can mark it '86 / Out of Stock' to prevent customers from ordering it."*

1. **On Chef KDS**:
   * Tap the **"86 / Out of Stock"** button on any dish.
2. **On Mobile (Customer)**:
   * That specific dish instantly gets grayed out with an **"Unavailable"** tag so no new orders can be placed for it.

---

### 👑 Act 6: Super Admin Multi-Branch Intelligence (45 Seconds)

**What you say:**
> *"Finally, let's look at the central administration used by headquarters to manage all branches and track financials."*

1. Open a new tab or log out of Cashier:
   * Click quick chip **"Super Admin"** (`admin@premvati.com` / `Admin@123`).
2. **Showcase to your audience**:
   * **Multi-Branch Overview**: Ahmedabad, Surat, Rajkot branches.
   * **Financial Analytics**: Total Revenue Today, GST breakdown, Average Order Value (AOV).
   * **Staff Management**: View, add, or edit Cashiers and Chefs for any city branch.
   * **Customer Safety / Moderation**: Ability to ban abusive accounts across all branches.

---

### 🎯 Demo Recap / Closing Pitch (15 Seconds)

> *"To summarize: Premvati provides a complete end-to-end loop — a high-performance customer mobile app, zero-latency kitchen display system, cashier POS, and an executive administration dashboard, all connected via real-time WebSockets and clean architecture."*
