# 🌿 Premvati - Multi-Branch Restaurant Management & Food Ordering Platform

Premvati is a production-grade, enterprise-architected multi-branch restaurant management, kitchen display, POS, and food ordering ecosystem inspired by the spiritual Sattvic and Farali (fasting/vrat) dining heritage of Gujarat and India.

---

## 🏗️ Architecture & Tech Stack

### 1. Backend (`premvati-backend/`)
- **Runtime & Framework**: Node.js & Express.js
- **Database**: MongoDB with Mongoose ODM (Schemas, Geospatial 2dsphere indexes, Relational references)
- **Real-Time Layer**: Socket.io for live KDS tickets, real-time status progression, active customer counters, instant Farali toggles, and 86 out-of-stock broadcasts.
- **Security & Validation**: JWT session tokens, bcrypt password hashing, Joi schema DTO validation, and Role-Based Access Control (RBAC).

### 2. Frontend (`premvati-frontend/`)
- **Framework**: Flutter (Dart 3.x) targeting **Android Studio Emulator** (Mobile Customer App) and **Responsive Web / Desktop** (Admin, Cashier, and Chef KDS Portals).
- **Design Pattern**: Clean Architecture (`core/`, `domain/`, `data/`, `presentation/`).
- **State Management**: `Provider` with clean separation of concerns (`AuthProvider`, `BranchProvider`, `MenuProvider`, `CartProvider`, `OrderProvider`, `AdminProvider`).
- **Design System**: Zomato/Swiggy-style UI with custom design tokens (`AppColors`, `AppTheme`), Google Fonts (Outfit), `ResponsiveLayout` breakpoints, and dietary badges (Pure Veg Green / Farali Saffron).

---

## 📁 Enterprise Folder Structures

```text
Premvati/
├── premvati-backend/
│   ├── config/                  # DB, environment, and Socket.io setup
│   │   ├── db.js
│   │   ├── environment.js
│   │   └── socket.js
│   ├── src/
│   │   ├── constants/           # Roles, OrderStatus, MealSlots enums
│   │   │   └── index.js
│   │   ├── dtos/                # Data Transfer Objects with Joi validation
│   │   │   ├── auth.dto.js
│   │   │   ├── branch.dto.js
│   │   │   ├── menu.dto.js
│   │   │   └── order.dto.js
│   │   ├── entities/            # Mongoose Schemas (Domain Entities)
│   │   │   ├── User.js
│   │   │   ├── Branch.js
│   │   │   ├── MenuItem.js
│   │   │   ├── Order.js
│   │   │   ├── TableBooking.js
│   │   │   └── Coupon.js
│   │   ├── repositories/        # Data access layer
│   │   │   ├── user.repository.js
│   │   │   ├── branch.repository.js
│   │   │   ├── menu.repository.js
│   │   │   ├── order.repository.js
│   │   │   ├── booking.repository.js
│   │   │   └── coupon.repository.js
│   │   ├── services/            # Core business logic
│   │   │   ├── auth.service.js
│   │   │   ├── branch.service.js
│   │   │   ├── menu.service.js
│   │   │   ├── order.service.js
│   │   │   ├── accounting.service.js
│   │   │   └── socket.service.js
│   │   ├── controllers/         # Request/response handlers
│   │   │   ├── auth.controller.js
│   │   │   ├── branch.controller.js
│   │   │   ├── menu.controller.js
│   │   │   ├── order.controller.js
│   │   │   └── analytics.controller.js
│   │   ├── routes/              # Express route declarations
│   │   │   ├── index.js
│   │   │   ├── auth.routes.js
│   │   │   ├── branch.routes.js
│   │   │   ├── menu.routes.js
│   │   │   ├── order.routes.js
│   │   │   └── analytics.routes.js
│   │   ├── middlewares/         # Auth, RBAC, schema validator, error handler
│   │   │   ├── auth.middleware.js
│   │   │   ├── role.middleware.js
│   │   │   ├── validate.middleware.js
│   │   │   └── error.middleware.js
│   │   └── utils/               # OTP generator, JWT helper, time slot validators, seeder
│   │       ├── jwt.util.js
│   │       ├── otp.util.js
│   │       ├── mealslot.util.js
│   │       └── seed.js
│   ├── .env
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
└── premvati-frontend/
    ├── lib/
    │   ├── core/                # Cross-cutting concerns
    │   │   ├── constants/       # AppColors, AppConstants
    │   │   ├── errors/          # ServerException & Failures
    │   │   ├── network/         # ApiClient (HTTP) & SocketService (Socket.io)
    │   │   ├── theme/           # AppTheme, GoogleFonts Outfit, Elevations
    │   │   └── utils/           # ResponsiveLayout, Formatters (₹, Date, Elapsed)
    │   ├── data/                # Data layer
    │   │   ├── dtos/            # UserDto, BranchDto, MenuItemDto, OrderDto, TableBookingDto
    │   │   └── repositories/    # Auth, Branch, Menu, Order, Analytics implementations
    │   ├── domain/              # Core business rules
    │   │   ├── entities/        # Immutable domain models
    │   │   └── repositories/    # Abstract repository contracts
    │   ├── presentation/        # UI layer
    │   │   ├── state/           # Auth, Branch, Menu, Cart, Order, Admin Providers
    │   │   ├── screens/
    │   │   │   ├── auth/        # LoginScreen, OtpScreen
    │   │   │   ├── customer/    # CustomerHomeScreen, CartScreen, OrderTrackingScreen, TableBookingScreen
    │   │   │   ├── cashier/     # CashierPosScreen (Responsive POS grid, Farali switch, daily stats)
    │   │   │   ├── chef/        # ChefKdsScreen (FIFO queue, 1-way state machine, 86 list)
    │   │   │   └── super_admin/ # AdminDashboardScreen (Aggregate financials, multi-branch, staff, ban)
    │   │   └── widgets/         # FoodCard, DietaryBadge, FaraliBanner, AddOnModal, RoleSwitcherFab
    │   └── main.dart            # MultiProvider root & portal router
    └── pubspec.yaml
```

---

## 🔑 Demo Login Credentials & Seed Accounts

| Role | Email | Password / OTP | Purpose |
| :--- | :--- | :--- | :--- |
| **👑 Super Admin** | `admin@premvati.com` | `Admin@123` | Multi-city branch CRUD, Aggregate financials, Staff creation, User ban |
| **👨‍💼 Cashier (SG)** | `cashier.sg@premvati.com` | `Cashier@123` | Walk-in counter POS, Daily Farali switch, Counter balancing |
| **👨‍🍳 Chef (SG)** | `chef.sg@premvati.com` | `Chef@123` | Kitchen Display System, FIFO ticket handling, 86 out-of-stock toggle |
| **📱 Customer** | `customer@premvati.com` | `123456` (Master OTP) | Zomato-style menu, Cart, Live status tracking, Table reservation |

> **Universal Development OTP**: When testing email OTP login, use `123456` (or check the terminal console where the generated 6-digit code is printed in real time).

---

## ⚡ How to Run Backend from CMD / Terminal

### 1. Prerequisites
- Node.js (v18+)
- MongoDB running on `mongodb://127.0.0.1:27017`

### 2. Launch Commands (CMD / PowerShell / Terminal)
```bash
# Navigate to backend directory
cd d:\Premvati\premvati-backend

# Install dependencies (already installed)
npm install

# Seed default branches, dishes, staff & orders
npm run seed

# Launch server
npm start
```
The backend starts on `http://localhost:5000` with WebSocket support enabled.
Verify health check at: `http://localhost:5000/api/health`.

---

## 📱 How to Run Frontend from Android Studio & Web

### 1. Running on Android Studio Emulator (Customer Mobile Experience)
1. Open **Android Studio**.
2. Open the project folder `d:\Premvati\premvati-frontend`.
3. Start any Android Emulator (e.g., Pixel 7 / API 34).
4. Run:
```bash
cd d:\Premvati\premvati-frontend
flutter pub get
flutter run -d emulator
```
*(On Android Emulator, the app automatically communicates with the host backend via `http://10.0.2.2:5000`)*.

### 2. Running on Responsive Web (Chrome / Portals for Admin, Cashier & Chef)
```bash
cd d:\Premvati\premvati-frontend
flutter run -d chrome
```

### 3. Floating Navigation Dock ("Switch Portal")
In the running Flutter application, tap the floating **"Switch Portal"** button in the bottom-right corner to jump instantly between:
- 📱 **Customer App**
- 👨‍💼 **Cashier POS**
- 👨‍🍳 **Chef KDS**
- 👑 **Super Admin Dashboard**
- 🔐 **Sign In Screen**

---

## 🛡️ Core Business Rules & Validations Enforced

1. **Daily Fasting ("Farali") Switch**:
   - When **ACTIVE**: App & POS display **ONLY** Farali items (e.g., *Farali Sabudana Khichdi, Moraiyo & Kadhi, Farali Pattice*); regular items are strictly hidden.
   - When **INACTIVE**: App & POS display regular dishes; Farali dishes are strictly hidden.
   - Updates propagate instantly to all connected customer apps and cashier POS via WebSockets.
2. **Meal Slot Enforcer**:
   - Breakfast (`07:00 - 11:00`), Lunch (`11:30 - 15:30`), Snacks (`16:00 - 18:30`), Dinner (`19:00 - 22:30`).
   - Dynamically checks configured time windows and prevents ordering dishes whose time window has elapsed.
3. **Chef KDS Unidirectional State Machine**:
   - `RECEIVED` -> `PREPARING` -> `READY_FOR_PICKUP` -> `COMPLETED`.
   - Reverting back (e.g. from `READY_FOR_PICKUP` to `PREPARING`) is strictly rejected by the backend.
4. **Kitchen Out-of-Stock (86 List)**:
   - When a chef marks a dish as "Unavailable", pending tickets are served, but no new orders can be created. Broadcasts instantly via WebSockets.
5. **In-Progress Modifications**:
   - Customers and Cashiers can append additional items/add-ons to an active dine-in table order, recalculating taxes and alerting the kitchen in real time.
6. **Super Admin Restrictions**:
   - Admins cannot order food directly from the admin panel; they must use the customer app or walk up to the cashier.
