const fs = require('fs');
const path = require('path');

const targetMdPath = path.join(__dirname, 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.md');

console.log('Generating complete, full-length Academic Project Documentation (.md) with Mermaid diagrams...');

const mdContent = `# PREMVATI - MULTI-BRANCH RESTAURANT MANAGEMENT & FOOD ORDERING SYSTEM
### Department of Computer Applications
### Smt. Chandaben Mohanbhai Patel Institute of Computer Applications (CMPICA)
### CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY (CHARUSAT), Changa

---

# Preliminary Pages

## 1. Cover Page
- **Project Title:** PREMVATI - MULTI-BRANCH RESTAURANT MANAGEMENT & FOOD ORDERING SYSTEM
- **Prepared By:**
  - Student's Full Name (STUDENTID)
  - Team Partner Name (PARTNERID)
- **Degree:** Bachelor of Computer Applications (BCA) / Master of Computer Applications (MCA)
- **Under Guidance of:**
  - **Internal Guide:** Internal Guide Name
- **Submitted to:**
  - Smt. Chandaben Mohanbhai Patel Institute of Computer Applications (CMPICA)
  - CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY (CHARUSAT)
  - Changa – 388421, Gujarat, India
- **Submission Date:** April 2026
- **Accreditation:** Accredited with Grade A+ by NAAC

---

## 2. Acknowledgement
Knowledge in itself is a continuous process. At this moment of our substantial enhancement, we rarely find words to express our gratitude towards those who were constantly involved with us.

The completion of any inter-disciplinary project depends upon coordination, cooperation, and the combined efforts of several resources of knowledge, creativity, skill, energy, and time. The work being accomplished now, we feel our sincerest urge to recall and acknowledge through these lines, trying our best to give full credit wherever it deserves.

We would like to express our deep sense of gratitude to our project guide **Internal Guide Name**, Principal **Dr. Dharmendra Patel**, and Dean **Dr. Sanskruti Patel**, who advised and gave us moral support through the duration of our project. Without their constant encouragement and constructive criticism, we could not have been able to achieve what we have accomplished.

It is our good fortune that we had the guidance, support, and well wishes of our faculty members and fellow students. We are thankful to all those whose names might have been omitted here, but whose valuable contributions have certainly not gone unnoticed.

**With Sincere Regards,**  
Student's Full Name – STUDENTID  
Team Partner Name – PARTNERID  

---

## 3. Table of Contents

| Sr. No | Subject | Page Number |
| :---: | :--- | :---: |
| **1** | **Project Profile** | **1** |
| **2** | **Introduction to Tools & Technology** | **3** |
| **3** | **System Study** | **5** |
| | 1. Existing System | 6 |
| | 2. Proposed System | 6 |
| | 3. Scope of the Proposed System | 7 |
| | 4. Aim and Objective of the Proposed System | 8 |
| | 5. Feasibility Study | 8 |
| | &nbsp;&nbsp;&nbsp;&nbsp;6. Operational Feasibility | 8 |
| | &nbsp;&nbsp;&nbsp;&nbsp;7. Technical Feasibility | 8 |
| | &nbsp;&nbsp;&nbsp;&nbsp;8. Economical Feasibility | 8 |
| **4** | **System Analysis** | **9** |
| | Requirements Specification (along with System Modules) | 10 |
| | Class Diagram (UML) | 12 |
| | Use Case Diagram (UML) | 13 |
| | Activity Diagram – User / Customer | 14 |
| | Activity Diagram – Cashier & Operations (Admin 1) | 15 |
| | Activity Diagram – Chef & Kitchen Display System (KDS) | 16 |
| | Activity Diagram – Super Admin & Financial Analytics | 17 |
| | Database Entity-Relationship (ER) Diagram | 17A |
| | Full-Stack System Architecture Diagram | 17B |
| **5** | **System Design** | **18** |
| | Data Dictionary (Database Schemas) | 19 |
| | Screen Layouts (Wireframes & UI Specifications) | 23 |
| **6** | **System Testing** | **36** |
| | Testing Strategies | 37 |
| | Test Cases (Comprehensive Black Box Verification) | 38 |
| **7** | **Future Enhancement** | **42** |
| **8** | **References** | **44** |
| **9** | **Reporting Sheet** | **46** |

---

# [Page 1] PROJECT PROFILE (Section Divider)

---

# [Page 2] ❖ Project Profile

### Project Metadata & Technical Summary
- **Project Title:** Premvati - Multi-Branch Restaurant Management & Food Ordering Platform
- **Type of Application:** Enterprise Full-Stack Cross-Platform Web & Mobile Application
- **Domain:** Hospitality, Restaurant Point-of-Sale (POS), Kitchen Display Systems (KDS), E-Commerce Food Ordering
- **Project Description:**  
  The **Premvati Multi-Branch Restaurant Management & Food Ordering Platform** is an enterprise-grade hospitality solution designed to simplify, automate, and digitize end-to-end dining, billing, kitchen production, and central administration for Sattvic and Farali (fasting) restaurants. The system enables customers to check real-time availability, browse menus filtered by meal slots, place dine-in/takeaway orders, and make payments online via dynamic Bharat UPI QR or cash. Cashiers utilize a fast-touch Point-of-Sale (POS) grid with dynamic UPI QR generation, interactive multi-floor table maps, 1-click table vacating, and instant daily Farali fasting switches. Chefs receive real-time digital tickets on a paperless Kitchen Display System (KDS) operating on strict FIFO scheduling with a unidirectional state machine and 86 out-of-stock toggles. Super Admins oversee multi-branch revenue, staff onboarding, and user moderation.
- **Team Size:** 2 Developers
- **Front End Technologies:** Flutter (Dart 3.x), Responsive Web & Mobile UI, Provider State Management
- **Back End Technologies:** Node.js, Express.js REST API, Socket.io Real-Time Engine
- **Database Engine:** MongoDB (Mongoose ODM) with 2dsphere Geospatial & Compound Indexes
- **Primary Tools Used:** Visual Studio Code, Android Studio, Postman, MongoDB Compass, Git & GitHub

### Hardware & Software Environment
- **Client Hardware Minimum Requirements:**
  - Android Device (v8.0 Oreo or higher) or iOS Device (iOS 13+); or Desktop Web Browser (Chrome 90+, Edge 90+, Safari 14+).
  - Minimum 2 GB RAM, 100 MB free storage, active 4G/5G/Wi-Fi connection.
- **Server Hardware Minimum Requirements:**
  - Dual-Core 2.0 GHz 64-bit CPU (x86_64 / ARM64).
  - 4 GB RAM minimum (8 GB recommended for multi-branch WebSocket broadcasting).
  - 40 GB NVMe/SSD storage for MongoDB document database and media uploads.
- **Software Stack Requirements:**
  - OS: Linux (Ubuntu 22.04 LTS / Debian 12) or Windows 10/11 64-bit.
  - Node.js Runtime: v18.x LTS or v20.x LTS.
  - Database: MongoDB Community Server v6.0+.
  - Flutter SDK: v3.19.x or higher with Dart SDK v3.3.x.

---

# [Page 3] INTRODUCTION TO TOOLS (Section Divider)

---

# [Page 4] Introduction to Tools & Technology

### ❖ Front End Development Stack:
1. **Flutter (v3.x / Dart 3.x):**  
   Google’s open-source multi-platform UI software development kit. Enables compiling a single codebase into native machine code for Android, iOS, Windows, and responsive Web applications. Flutter’s Skia/Impeller graphics engine renders smooth 60–120 FPS animations, providing rapid touch responsiveness on both handheld mobile devices and large POS desktop terminals.
2. **Provider State Management:**  
   A reactive, community-standard state management library for Flutter that wraps InheritedWidgets. Decouples business logic from UI components across authentication, shopping cart items, branch selection, and real-time order tracking.
3. **Responsive Web Shell & Material Design 3:**  
   Adheres to Google’s Material 3 guidelines, offering dynamic color harmonization, intuitive touch targets, accessible typography, and adaptive responsive layouts across mobile smartphones, POS touchscreens, and desktop browsers.

### ❖ Back End Architecture:
1. **Node.js:**  
   An asynchronous, event-driven JavaScript runtime built on Chrome's V8 engine. Employs a non-blocking I/O event loop that efficiently handles thousands of concurrent HTTP and WebSocket connections during peak lunchtime and dinner rush hours.
2. **Express.js Framework:**  
   A minimalist, fast web framework for Node.js. Serves as the foundation for clean RESTful API routing, modular controllers, request validation middlewares, centralized error handling, and secure JSON payload processing.
3. **Socket.io Real-Time Engine:**  
   A full-duplex, low-latency WebSocket communication layer. Enables instant push notifications, order ticket synchronization on Chef KDS screens without polling, immediate live order status alerts on customer phones, and instant propagation of the daily Fasting (Farali) switch across all cashiers and digital menus.

### ❖ Database Engine & Data Tier:
1. **MongoDB (NoSQL Document Store):**  
   A distributed, schema-flexible document database storing data in BSON (Binary JSON) format. Allows natural modeling of complex, nested restaurant structures such as multi-branch meal slots, customizable add-ons, and dynamic ingredient lists.
2. **Mongoose ODM:**  
   An Object Data Modeling library providing strict schema definitions, type casting, pre/post middleware hooks, model-level validation, and automated indexing.

### ❖ Developer Tools & Utilities:
1. **Visual Studio Code (VS Code):** Primary integrated development environment (IDE) with Dart, Flutter, and ESLint extensions.
2. **Android Studio:** Emulation environment for Android device testing, APK compilation, and device profiler analysis.
3. **Postman:** API testing suite used for end-to-end REST endpoint verification and payload schema validation.
4. **MongoDB Compass:** Graphical interface for inspecting MongoDB collections, executing aggregation pipelines, and monitoring indexing performance.

---

# [Page 5] SYSTEM STUDY (Section Divider)

---

# [Page 6] ❖ System Study

### ❖ Existing System (Manual / Traditional Operations):
In traditional Sattvic and pure-vegetarian restaurants, operations depend on manual coordination, verbal exchanges, and handwritten paper slips:
- **Paper Token & Billing Queues:** Customers queue at counter desks to place orders. Cashiers write manual bills and hand over physical paper tokens.
- **Lost and Unordered Paper KOTs:** Kitchen Order Tickets (KOTs) are hand-carried to the kitchen. Paper slips frequently get misplaced, grease-stained, or prepared out of chronological order.
- **Accidental Dietary Violations:** During sacred Hindu fasting days (Ekadashi, Navratri, Shravan, Poonam), staff manually mark menus with pens. Regular grain items are easily punched by mistake, causing severe religious grievances.
- **Lack of Real-Time Seating Visibility:** Cashiers have no live floor overview and must verbally shout across dining halls to check if tables are vacant or occupied.
- **Shift Reconciliation Inconsistencies:** At shift end, cashiers manually match drawer cash against paper carbon slips, leading to auditing discrepancies and revenue leakage.

### ❖ Proposed System (Premvati Automated Platform):
The Premvati platform replaces manual, error-prone workflows with an integrated, paperless, real-time digital architecture:
- **Omni-Channel Food Ordering:** Customers browse digital menus on their smartphones or self-service web portals; walk-in guests are serviced via fast-touch POS terminals.
- **Paperless Kitchen Display System (KDS):** Arriving tickets display on digital kitchen monitors in strict First-In, First-Out (FIFO) chronological sequence with elapsed time color coding.
- **Instant Fasting (Farali) Enforcer:** A single toggle switch by the Cashier or Admin instantly hides all non-fasting dishes and promotes certified Farali recipes across all menus in real time via WebSockets.
- **Automated Meal-Slot Enforcement:** Breakfast, Lunch, Snacks, and Dinner slots operate on strict cutoff clocks, preventing invalid order punching when kitchen departments transition.
- **Dynamic Bharat UPI QR Integration:** Generates transaction-bound UPI QR codes containing the exact payable bill and unique transaction ID, eliminating manual amount entry and fraud.
- **Interactive Multi-Floor Table Map:** Visual floor maps show live table occupancy (VACANT, OCCUPIED, RESERVED) with a 1-click vacate button to release tables immediately.

### ❖ Proposed System Stakeholders & User Roles:
- **1. Super Admin:** Executive administrator overseeing multi-city branches, system configuration, staff accounts, and consolidated financial/tax reports.
- **2. Cashier:** Front-desk operator handling walk-in orders, POS touch billing, Bharat UPI QR display, table assignments, and shift counter balancing.
- **3. Chef (Kitchen Staff):** Kitchen supervisor monitoring digital FIFO order tickets, advancing preparation milestones, and managing the 86 out-of-stock list.
- **4. Customer:** Dining guest or devotee browsing menus, placing orders, making payments, tracking live kitchen status, and booking tables.

---

# [Page 7] Roles & Scope of Proposed System

### ❖ Detailed Role Breakdown:

#### 1. Super Admin Role:
- Securely authenticate via master credentials.
- Register, update, and manage multiple restaurant branches across different cities.
- Provision staff accounts (Cashiers, Chefs), assign branch locations, and perform secure password resets.
- Configure daily meal-slot cutoff hours and branch floor/table capacities.
- Monitor real-time cross-branch sales, 5% GST tax collections, and branch performance metrics.
- Moderate customer accounts and enforce security suspensions when suspicious activity is detected.

#### 2. Cashier Role:
- Punch walk-in orders using a high-speed, fast-touch POS grid with categorized food cards.
- Generate dynamic Bharat UPI QR codes on the customer-facing display for instantaneous digital settlement.
- View interactive multi-floor table layouts and release tables with a 1-click vacate button.
- Toggle the daily Fasting (Farali) switch with one click, synchronizing all branch menus immediately.
- Append supplementary dishes to active table orders while guests dine.
- Execute daily shift counter balancing, reconciling physical cash against recorded UPI totals.

#### 3. Chef (KDS Station) Role:
- Receive newly placed orders instantly on touch-screen kitchen displays with chime audio alerts.
- Process orders in strict First-In, First-Out (FIFO) sequence with green/yellow/red elapsed time tracking.
- Progress order state: RECEIVED → PREPARING → READY_FOR_PICKUP → COMPLETED.
- Manage the 86 Out-of-Stock list to disable depleted recipes immediately across all ordering channels.

#### 4. Customer Role:
- Register and log in via secure Mobile OTP or Email/Password credentials.
- Select branch and browse authentic Sattvic and Farali dishes filtered by the active meal slot.
- Customize dishes with add-ons, apply discount coupons, and review total billing including 5% GST.
- Pay via Dynamic UPI QR, Razorpay online gateway, or cash at counter.
- Track live order status on personal devices and book dining tables with capacity matching.

### ❖ Scope of the Proposed System:
The scope of Premvati encompasses complete end-to-end automation of a multi-branch restaurant chain:
- **Operational Scope:** Covers customer self-ordering, counter POS billing, kitchen display queue management, floor seating, and central administration.
- **Dietary Compliance Scope:** Absolute religious integrity through rule-based dietary filtering (Sattvic vs. Farali), protecting devotees from sacred fasting violations.
- **Financial Scope:** Transparent multi-mode payment processing (UPI, Razorpay, Cash), automated 5% GST calculation, and daily cashier cash-drawer reconciliation.
- **Scalability Scope:** Multi-tenant architecture designed to scale seamlessly across multiple city outlets while maintaining centralized administrative control.

---

# [Page 8] Aims, Objectives & Feasibility Study

### ❖ Aims and Objectives of Proposed System:
The primary aim of the Premvati platform is to deliver a robust, paperless, real-time restaurant management solution that unites customers, front-desk staff, kitchen crews, and senior leadership onto a single synchronized digital ecosystem.

**Key Objectives:**
1. **Eliminate Paper Bottlenecks:** Replace manual handwritten paper KOTs with a digital Kitchen Display System operating on strict FIFO scheduling.
2. **Guarantee Dietary Integrity:** Implement automated Fasting (Farali) and meal-slot cutoff enforcers to prevent culinary cross-contamination on holy days.
3. **Accelerate Service Velocity:** Reduce average customer wait times by enabling mobile self-ordering and rapid fast-touch cashier POS billing.
4. **Ensure Financial Transparency:** Provide dynamic Bharat UPI QR generation and cashier shift counter balancing to prevent revenue leakage.
5. **Centralize Multi-Branch Oversight:** Equip management with real-time consolidated analytics across all branch locations.

### ❖ Feasibility Study:

#### 1. Operational Feasibility:
The system is operationally feasible and intuitive. Front-desk cashiers and kitchen chefs can master the interface within minutes thanks to clear visual touch targets and color-coded status badges. The platform seamlessly adapts to standard restaurant operational rhythms without disrupting service.

#### 2. Technical Feasibility:
The project uses mature, widely documented open-source technologies:
- **Flutter** provides high-performance cross-platform rendering on both mobile and web.
- **Node.js & Express.js** deliver asynchronous, high-concurrency request handling.
- **Socket.io** guarantees real-time bidirectional communication.
- **MongoDB** scales horizontally and handles schema evolution effortlessly.
The required infrastructure runs on commodity server hardware and standard cloud hosting.

#### 3. Economical Feasibility:
The system is economically feasible:
- Eliminates recurring paper costs (KOT slips, carbon paper registers).
- Employs open-source runtimes and frameworks with zero licensing fees.
- Prevents kitchen food wastage through real-time 86 out-of-stock management.
- The return on investment (ROI) is rapid through enhanced table turnover and reduced labor overhead.

---

# [Page 9] SYSTEM ANALYSIS (Section Divider)

---

# [Page 10] Requirements Specification (System Modules)

### ❖ 1. User Authentication & Security Module:
- Multi-role authentication supporting Customers, Cashiers, Chefs, and Super Admins.
- Customer login via Mobile OTP verification; Staff login via salted Bcrypt password hashing.
- Stateless JSON Web Token (JWT) session authorization stored securely on client devices.
- Role-Based Access Control (RBAC) middleware verifying permissions on every protected endpoint.
- Account status verification blocking suspended or banned users from initiating orders.

### ❖ 2. Menu Catalog, Dietary & Fasting Enforcer Module:
- Comprehensive food catalog organized into categories: Gujarati Thalis, Farali Specialties, Snacks, Sweets, and Beverages.
- Dietary flags explicitly designating \`isSattvic\` (no onion, no garlic) and \`isFarali\` (fasting ingredients only).
- Daily Fasting (Farali) Switch: A single toggle that instantly filters out all non-fasting dishes across all mobile and POS apps.
- Real-time synchronization via Socket.io event (\`farali_toggled\`).

### ❖ 3. Daily Meal-Slot Cutoff & Time Enforcer Module:
- Configurable operational slots per branch:
  - Breakfast: 07:30 AM – 11:00 AM
  - Lunch: 11:30 AM – 03:30 PM
  - High Tea / Snacks: 04:00 PM – 06:30 PM
  - Dinner: 07:00 PM – 10:30 PM
- Automatic time check: Orders submitted outside an active meal-slot are rejected with helpful notification alerts.

### ❖ 4. Fast-Touch POS & Food Ordering Module:
- High-speed POS grid for cashiers with quick-add items, category filters, and active ticket sidebar.
- Customer mobile cart allowing item quantity modifications, add-on selections, and coupon validation.
- In-progress table order appending: Allows adding extra items to an ongoing dine-in bill without opening duplicate tickets.

---

# [Page 11] Requirements Specification (Advanced Modules)

### ❖ 5. Paperless Kitchen Display System (KDS) & FIFO Engine:
- Incoming orders appear instantly on chef touch displays in strict FIFO sequence.
- Strict unidirectional state machine progression:
  \`\`\`
  RECEIVED ──> PREPARING ──> READY_FOR_PICKUP ──> COMPLETED
  \`\`\`
- Audio chimes sound on new ticket arrivals; visual timers change color (Green < 10m, Yellow 10–20m, Red > 20m).
- 86 Out-of-Stock management: Chefs toggle depleted ingredients off, instantly removing them from customer menus.

### ❖ 6. Dynamic Bharat UPI QR & Digital Payment Module:
- Generates dynamic, transaction-bound Bharat UPI QR codes conforming to NPCI UPI 2.0 specifications (\`upi://pay?pa=...&am=...&tr=...\`).
- Integrates Razorpay online gateway with HMAC SHA-256 signature verification.
- Enforces statutory 5% GST (2.5% CGST + 2.5% SGST) computation.
- Cash on counter support with cashier change calculator.

### ❖ 7. Interactive Multi-Floor Dining Table Occupancy Module:
- Visual branch floor maps displaying live table status: \`VACANT\`, \`OCCUPIED\`, \`RESERVED\`.
- 1-Click Vacate feature: Releases table occupancy immediately upon customer departure.
- Preserves table occupancy while orders progress through KDS milestones so dining guests are never displaced.

### ❖ 8. Multi-Branch Governance & Shift Balancing Module:
- Multi-branch administration allowing central management of menus, pricing, and floor configurations.
- Cashier shift counter balancing: Reconciles physical cash in drawer against recorded UPI collections before sign-out.
- Automated daily sales, GST tax audit, and branch comparison reports exported to PDF and Excel.

---

# [Page 12] ❖ Class Diagram (UML)

The following UML Class Diagram models the core entities, relationships, attributes, and methods of the Premvati platform:

\`\`\`mermaid
classDiagram
    direction TB

    class User {
        -ObjectId id
        -String name
        -String email
        -String phone
        -String password
        -String role
        -ObjectId branchId
        -Boolean isActive
        -Boolean isBanned
        +register()
        +login()
        +logout()
        +updateProfile()
    }

    class Admin {
        -ObjectId adminId
        -List~ObjectId~ branchAccess
        +manageBranches()
        +manageMenuDishes()
        +setMealCutoffTimes()
        +viewLiveKDSQueue()
        +generateSalesReport()
        +manageStaff()
    }

    class Customer {
        -ObjectId customerId
        -int loyaltyPoints
        +browseSattvicMenu()
        +filterFaraliFastingItems()
        +addItemsToCart()
        +placeFoodOrder()
        +makeUPIPayment()
        +trackOrderStatus()
        +postFoodReview()
    }

    class Branch {
        -ObjectId branchId
        -String name
        -String code
        -String address
        -String phone
        -Boolean isFastingFaraliActive
        -Object mealSlots
        -int totalTables
        +toggleFarali()
        +updateBranchDetails()
        +getMenuCatalog()
    }

    class MenuItem {
        -ObjectId itemId
        -String name
        -String category
        -double price
        -Boolean isSattvic
        -Boolean isFarali
        -Boolean isAvailable
        -String mealSlot
        +addDish()
        +editPrice()
        +toggleAvailability()
    }

    class AddOn {
        -ObjectId addOnId
        -String name
        -double price
        -Boolean isAvailable
    }

    class Order {
        -ObjectId orderId
        -String orderNumber
        -int tokenNumber
        -ObjectId branchId
        -ObjectId customerId
        -String orderType
        -String tableNumber
        -double subtotal
        -double taxAmount
        -double totalAmount
        -String status
        -String paymentStatus
        -String paymentMethod
        -Boolean tableVacated
        +createOrder()
        +appendItems()
        +advanceStatus()
        +cancelOrder()
        +vacateTable()
    }

    class OrderItem {
        -ObjectId itemId
        -String name
        -int quantity
        -double unitPrice
        -double totalPrice
    }

    class Payment {
        -ObjectId paymentId
        -ObjectId orderId
        -double amount
        -String paymentMethod
        -String transactionRef
        -String paymentStatus
        +processUPIQR()
        +verifySignature()
        +markPaid()
    }

    class Invoice {
        -String invoiceNo
        -ObjectId orderId
        -Date invoiceDate
        -double taxGST
        -double totalAmount
        +generateInvoice()
        +downloadPDF()
        +exportExcel()
    }

    class TableBooking {
        -ObjectId bookingId
        -ObjectId customerId
        -ObjectId branchId
        -int guestsCount
        -Date bookingDate
        -String timeSlot
        -String status
        +checkAvailability()
        +confirmBooking()
        +cancelBooking()
    }

    class KitchenDisplayKDS {
        -ObjectId queueId
        -ObjectId branchId
        -int activeOrders
        -int avgPrepMinutes
        +displayFIFOOrders()
        +markOrderReady()
        +notifyCustomerToken()
    }

    User <|-- Admin : Generalization
    User <|-- Customer : Generalization
    Branch "1" o-- "*" MenuItem : contains
    MenuItem "1" o-- "*" AddOn : has
    Customer "1" --> "*" Order : places
    Order "1" *-- "1..*" OrderItem : composed of
    Order "1" --> "1" Payment : settled by
    Payment "1" *-- "1" Invoice : generates
    Customer "1" --> "*" TableBooking : reserves
    Order "*" --> "1" Branch : fulfilled at
    Order "*" --> "1" KitchenDisplayKDS : queued in
\`\`\`

---

# [Page 13] ❖ Use Case Diagram (UML)

The following UML Use Case diagram models the system boundary, genuine stick-figure actors for all 5 project roles, and their functional associations across the Premvati platform:

![Premvati UML Use Case Diagram](diagrams/use_case_diagram.png)

### 4.2.1 Native Draw.io Import Code (PlantUML)
To open or edit this exact diagram in [Draw.io](https://app.diagrams.net/):
1. Open Draw.io and create a blank diagram.
2. In the top toolbar, click **\`+\` (Insert) > Advanced > PlantUML**.
3. Paste the code below and click **Insert**. Draw.io will automatically render native **stick-figure actors**, **oval use cases**, **system boundary rectangle**, and **association arrows**:

\`\`\`plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam actorStyle awesome

actor "Customer\\n(Dine-in / Mobile)" as Customer
actor "Cashier\\n(POS Operator)" as Cashier
actor "Chef\\n(Kitchen Staff)" as Chef
actor "Super Admin\\n(Management)" as Admin
actor "Payment Gateway\\n(Bharat UPI / Bank)" as Gateway

rectangle "Premvati Multi-Branch Restaurant Management System" {
  (Register & Verify OTP) as UC_Reg
  (Login to System) as UC_Login
  (Verify Credentials / OTP) as UC_Auth
  
  (Browse Sattvic & Farali Menu) as UC_Browse
  (Place Food Order\\nDine-in / Takeaway) as UC_Order
  (Track Live KDS Order Status) as UC_Track
  (Book Dining Table) as UC_Table
  (Post Dish Review & Rating) as UC_Review
  
  (Punch Walk-In POS Order) as UC_POS
  (1-Click Vacate Dining Table) as UC_Vacate
  (Toggle Daily Fasting Switch) as UC_Farali
  (Reconcile Cash & Shift Balance) as UC_Shift
  
  (Monitor FIFO Kitchen Queue) as UC_KDS
  (Advance Order Preparation Stage) as UC_Prep
  (Manage 86 Out-of-Stock List) as UC_86
  
  (Manage Branches & Meal Slots) as UC_Branch
  (Provision Staff Accounts) as UC_Staff
  (Moderate & Ban Users) as UC_Ban
  (Generate Sales & 5% GST Reports) as UC_Reports
  (Manage Menu Catalog & Pricing) as UC_Menu
  
  (Process Payment\\nDynamic UPI QR / Cash) as UC_Pay
  (Apply Promotional Coupon) as UC_Coupon
  (Logout from Session) as UC_Logout
}

' Customer Associations
Customer --> UC_Reg
Customer --> UC_Login
Customer --> UC_Browse
Customer --> UC_Order
Customer --> UC_Track
Customer --> UC_Table
Customer --> UC_Review
Customer --> UC_Logout

' Cashier Associations
Cashier --> UC_Login
Cashier --> UC_POS
Cashier --> UC_Vacate
Cashier --> UC_Farali
Cashier --> UC_Shift
Cashier --> UC_Logout

' Chef Associations
Chef --> UC_Login
Chef --> UC_KDS
Chef --> UC_Prep
Chef --> UC_86
Chef --> UC_Logout

' Admin Associations
Admin --> UC_Login
Admin --> UC_Branch
Admin --> UC_Staff
Admin --> UC_Ban
Admin --> UC_Reports
Admin --> UC_Menu
Admin --> UC_Logout

' External Gateway Association
Gateway <-- UC_Pay

' Includes & Extends
UC_Reg ..> UC_Auth : <<include>>
UC_Login ..> UC_Auth : <<include>>
UC_Order ..> UC_Pay : <<include>>
UC_POS ..> UC_Pay : <<include>>
UC_Coupon ..> UC_Pay : <<extend>>
UC_86 ..> UC_KDS : <<extend>>

@enduml
\`\`\`

### 4.2.2 Native Mermaid Diagram Code
\`\`\`mermaid
flowchart LR
    %% Primary Front-of-House Actors
    subgraph PrimaryActors ["Front-of-House Actors"]
        Customer["👤 Customer<br/>(Dine-in / Mobile)"]
        Cashier["💼 Cashier<br/>(POS Operator)"]
    end

    %% Secondary Kitchen & Central Governance Actors
    subgraph SecondaryActors ["Kitchen, Governance & External"]
        Chef["👨‍🍳 Chef<br/>(Kitchen Staff)"]
        Admin["🛡️ Super Admin<br/>(Executive / Owner)"]
        Gateway["💳 Payment Gateway<br/>(Bharat UPI Switch)"]
    end

    %% System Boundary
    subgraph SystemBoundary ["Premvati Multi-Branch Restaurant Management System Boundary"]
        direction TB

        %% Authentication & Core Shared
        subgraph Group_Auth ["Authentication & Session"]
            UC_Reg(["Register & Verify OTP"])
            UC_Login(["Login to Account"])
            UC_Auth(["Verify Credentials / OTP"])
            UC_Logout(["Logout from Session"])
        end

        %% Customer Use Cases
        subgraph Group_Customer ["Customer Operations"]
            UC_Browse(["Browse Sattvic & Farali Menu"])
            UC_Order(["Place Food Order (Dine-in / Takeaway)"])
            UC_Track(["Track Live Order Status on KDS"])
            UC_Table(["Book Dining Table"])
            UC_Review(["Post Dish Review & Feedback"])
        end

        %% Cashier Use Cases
        subgraph Group_Cashier ["Cashier & POS Operations"]
            UC_WalkIn(["Punch Walk-In POS Order"])
            UC_Vacate(["1-Click Vacate Dining Table"])
            UC_Farali(["Toggle Daily Fasting Switch"])
            UC_Shift(["Reconcile Cash & Shift Balance"])
        end

        %% Kitchen Display System
        subgraph Group_Kitchen ["Kitchen & KDS Operations"]
            UC_KDS(["Monitor FIFO Kitchen Ticket Queue"])
            UC_Status(["Advance Order Preparation Stage"])
            UC_86(["Manage 86 Out-of-Stock List"])
        end

        %% Super Admin Operations
        subgraph Group_Admin ["Central Administration"]
            UC_Branch(["Manage Multi-Branch Outlets"])
            UC_Staff(["Provision Staff Accounts"])
            UC_Ban(["Moderate & Suspend Abusive Users"])
            UC_Reports(["Generate Sales & 5% GST Reports"])
            UC_Menu(["Manage Menu Catalog & Pricing"])
        end

        %% Payment & Offers
        subgraph Group_Payment ["Payment Processing"]
            UC_Pay(["Process Payment (Dynamic UPI / Cash)"])
            UC_Coupon(["Apply Promotional Coupon"])
        end
    end

    %% Customer Associations
    Customer --- UC_Reg
    Customer --- UC_Login
    Customer --- UC_Browse
    Customer --- UC_Order
    Customer --- UC_Track
    Customer --- UC_Table
    Customer --- UC_Review
    Customer --- UC_Logout

    %% Cashier Associations
    Cashier --- UC_Login
    Cashier --- UC_WalkIn
    Cashier --- UC_Vacate
    Cashier --- UC_Farali
    Cashier --- UC_Shift
    Cashier --- UC_Logout

    %% Chef Associations
    Chef --- UC_Login
    Chef --- UC_KDS
    Chef --- UC_Status
    Chef --- UC_86
    Chef --- UC_Logout

    %% Super Admin Associations
    Admin --- UC_Login
    Admin --- UC_Branch
    Admin --- UC_Staff
    Admin --- UC_Ban
    Admin --- UC_Reports
    Admin --- UC_Menu
    Admin --- UC_Logout

    %% Payment Gateway Association
    UC_Pay --- Gateway

    %% UML <<include>> Relationships
    UC_Reg -.->|&lt;&lt;include&gt;&gt;| UC_Auth
    UC_Login -.->|&lt;&lt;include&gt;&gt;| UC_Auth
    UC_Order -.->|&lt;&lt;include&gt;&gt;| UC_Pay
    UC_WalkIn -.->|&lt;&lt;include&gt;&gt;| UC_Pay

    %% UML <<extend>> Relationships
    UC_Coupon -.->|&lt;&lt;extend&gt;&gt;| UC_Pay
    UC_86 -.->|&lt;&lt;extend&gt;&gt;| UC_KDS

    %% Visual Styling
    classDef actorNode fill:#ffffff,stroke:#000000,stroke-width:2px,font-weight:bold;
    classDef usecaseNode fill:#f8fafc,stroke:#000000,stroke-width:1.5px;
    class Customer,Cashier,Chef,Admin,Gateway actorNode;
    class UC_Reg,UC_Login,UC_Auth,UC_Logout,UC_Browse,UC_Order,UC_Track,UC_Table,UC_Review,UC_WalkIn,UC_Vacate,UC_Farali,UC_Shift,UC_KDS,UC_Status,UC_86,UC_Branch,UC_Staff,UC_Ban,UC_Reports,UC_Menu,UC_Pay,UC_Coupon usecaseNode;
\`\`\`

### 4.2.3 Direct Draw.io File
A complete native Draw.io XML file has also been saved to your workspace:
- File: [PREMVATI_USE_CASE_DIAGRAM.drawio](file:///D:/Premvati/PREMVATI_USE_CASE_DIAGRAM.drawio)
You can directly open this file at [app.diagrams.net](https://app.diagrams.net/) (File > Open From > Device) to view, drag, resize, or export in any format.

---

# [Page 14] ❖ Activity Diagram – User / Customer

The following UML Activity diagram traces the end-to-end customer workflow from authentication to order fulfillment and receipt generation:

\`\`\`mermaid
flowchart TD
    StartNode((● Start)) --> Login["Customer Login (Mobile OTP / Email)"]
    Login --> Valid{"Login Validation"}
    Valid -- Invalid --> Login
    Valid -- Valid --> Fork1[==== Customer Action Bar ====]

    %% Lane 1: Profile
    Fork1 --> EditProfile["Edit Profile"]
    EditProfile --> EditDetails["Update Name / Phone"]
    EditDetails --> ChangePass["Save Changes"]
    ChangePass --> Join1[==== Synchronization Bar ====]

    %% Lane 2: Ordering & Payment
    Fork1 --> SelectBranch["Select Branch Location"]
    SelectBranch --> BrowseMenu["Browse Menu Catalog"]
    BrowseMenu --> CheckSlot{"Active Meal Slot?"}
    CheckSlot -- No --> ShowClosed["Display Slot Closed Alert"] --> Join1
    CheckSlot -- Yes --> CheckFarali{"Fasting Farali Day?"}
    CheckFarali -- Yes --> FaraliMenu["Display Only Farali Items"]
    CheckFarali -- No --> SattvicMenu["Display Sattvic Menu"]
    FaraliMenu --> AddCart["Add Items to Cart"]
    SattvicMenu --> AddCart
    AddCart --> ApplyCoupon["Apply Coupon Discount"]
    ApplyCoupon --> GenBill["Generate Bill Total + 5% GST"]
    GenBill --> ChoosePayment{"Select Payment Mode"}
    ChoosePayment -- Dynamic UPI QR --> ScanQR["Scan Dynamic Bharat QR"] --> SigOK{"Verify Settlement"}
    ChoosePayment -- Cash at Counter --> CashCounter["Pay at Cashier Desk"] --> SigOK
    SigOK -- Verified --> OrderPlaced["Order Pushed to Kitchen KDS"]
    OrderPlaced --> GetToken["Generate Token Number"]
    GetToken --> Join1

    %% Lane 3: Live Tracking
    Fork1 --> TrackOrder["Track Active Order"]
    TrackOrder --> KDSStatus["View Live KDS Stage: Preparing -> Ready"]
    KDSStatus --> TokenCall["Receive Token Pickup Alert"]
    TokenCall --> CollectFood["Collect Food / Dine-In"]
    CollectFood --> ExtraDishes{"Need Extra Items?"}
    ExtraDishes -- Yes --> AppendOrder["Append Extra Items to Table"] --> Join1
    ExtraDishes -- No --> FinishDining["Complete Meal"] --> Join1

    %% Lane 4: Invoices
    Fork1 --> ViewInvoices["Order History & Invoices"]
    ViewInvoices --> SelectOrder["Select Completed Order"]
    SelectOrder --> DownloadPDF["Download PDF Receipt"]
    DownloadPDF --> Join1

    %% Lane 5: Feedback
    Fork1 --> Reviews["Customer Reviews"]
    Reviews --> PostReview["Rate Dishes & Cleanliness"]
    PostReview --> Join1

    %% Exit
    Join1 --> ExitApp["Exit Application"]
    ExitApp --> Logout["Logout"]
    Logout --> EndNode(((● Conclude)))
\`\`\`

---

# [Page 15] ❖ Activity Diagram – Cashier & Restaurant Operations (Admin 1)

The following UML Activity diagram traces the operational POS billing, floor table management, and shift balancing workflows:

\`\`\`mermaid
flowchart TD
    StartNode((● Start)) --> CashierLogin["Cashier POS Login"]
    CashierLogin --> CheckRole{"Role == CASHIER?"}
    CheckRole -- No --> Deny["Access Denied"] --> CashierLogin
    CheckRole -- Yes --> OpenPOS["Open Fast-Touch POS Dashboard"]
    OpenPOS --> ForkOps[==== POS Operations Bar ====]

    %% Lane 1: Walk-In Billing
    ForkOps --> TouchGrid["Fast-Touch Category POS Grid"]
    TouchGrid --> SelectItems["Punch Walk-In Items & Add-Ons"]
    SelectItems --> AssignTable["Assign Table Number or Takeaway"]
    AssignTable --> CalcBill["Compute 5% GST & Net Total"]
    CalcBill --> PayMode{"Select Payment Option"}
    PayMode -- Dynamic UPI QR --> GenQR["Generate Dynamic Bharat UPI QR"] --> WaitUPI{"Wait Instant Push"}
    PayMode -- Cash --> CollectCash["Collect Cash & Compute Change"] --> WaitUPI
    WaitUPI -- Settled --> PrintKOT["Push Digital Ticket to KDS"]
    PrintKOT --> JoinOps[==== Operations Join Bar ====]

    %% Lane 2: Fasting Farali Toggle
    ForkOps --> FaraliToggle["Daily Fasting Farali Switch"]
    FaraliToggle --> CheckSwitch{"Toggle Switch?"}
    CheckSwitch -- Click --> EmitFarali["Emit 'farali_toggled' Socket"]
    EmitFarali --> SyncAll["Instant Menu Flip on All Terminals"]
    SyncAll --> JoinOps

    %% Lane 3: Floor Table Management
    ForkOps --> FloorMap["Interactive Multi-Floor Table Map"]
    FloorMap --> ViewTables["View Live Table Status: Vacant/Occupied"]
    ViewTables --> GuestDeparted{"Guests Completed Meal?"}
    GuestDeparted -- Yes --> ClickVacate["1-Click Vacate Table"]
    ClickVacate --> FreeTable["Set tableVacated: true (Table Vacant)"]
    FreeTable --> JoinOps

    %% Lane 4: Shift Counter Balancing
    ForkOps --> ShiftBalance["Shift Counter Balancing"]
    ShiftBalance --> CountOrders["Review Orders Settled in Shift"]
    CountOrders --> PhysicalCash["Enter Physical Cash Drawer Count"]
    PhysicalCash --> ReconcileUPI["Compare Cash Total with UPI Digital Sum"]
    ReconcileUPI --> PrintReport["Generate Signed Shift Balance Report"]
    PrintReport --> JoinOps

    %% Finalize
    JoinOps --> EndShift["Sign Out Shift"]
    EndShift --> EndNode(((● End Session)))
\`\`\`

---

# [Page 16] ❖ Activity Diagram – Chef & Kitchen Display System (KDS)

The following UML Activity diagram traces the kitchen order ticket progression and 86 out-of-stock management:

\`\`\`mermaid
flowchart TD
    StartNode((● Start)) --> ChefLogin["Chef Station Login"]
    ChefLogin --> CheckChef{"Role == CHEF?"}
    CheckChef -- No --> AccessDenied["Access Denied"] --> ChefLogin
    CheckChef -- Yes --> JoinRoom["Auto-Join Branch Kitchen Socket Room"]
    JoinRoom --> ForkKDS[==== Kitchen Operations Bar ====]

    %% Lane 1: FIFO Queue
    ForkKDS --> ListenQueue["Active FIFO Kitchen Ticket Queue"]
    ListenQueue --> ChimeAlert["Chime Sound: New Order Arrived"]
    ChimeAlert --> ShowTicket["Display Ticket: Status = RECEIVED"]
    ShowTicket --> StartCooking["Chef Taps: 'Start Cooking'"]
    StartCooking --> SetPreparing["Update Status: PREPARING"]
    SetPreparing --> SocketPrep["Emit Status to Customer Device"]
    SocketPrep --> PrepTimer["Preparation Timer Runs (Green -> Yellow -> Red)"]
    PrepTimer --> FoodReady["Chef Taps: 'Food Ready for Pickup'"]
    FoodReady --> SetReady["Update Status: READY_FOR_PICKUP"]
    SetReady --> PickupChime["Emit Audio Pickup Alert & Token Call"]
    PickupChime --> FoodRunner["Food Runner Delivers / Guest Collects"]
    FoodRunner --> CompleteOrder["Chef Taps: 'Order Completed'"]
    CompleteOrder --> SetCompleted["Update Status: COMPLETED"]
    SetCompleted --> MoveHistory["Ticket Moved to Shift History Archive"]
    MoveHistory --> RetainTable["Table Remains Occupied While Guests Dine"]
    RetainTable --> JoinKDS[==== Kitchen Join Bar ====]

    %% Lane 2: 86 Out-of-Stock List
    ForkKDS --> StockManager["86 Out-of-Stock List Manager"]
    StockManager --> ViewStock["Inspect Branch Recipe Inventory"]
    ViewStock --> ItemDepleted{"Raw Ingredient Exhausted?"}
    ItemDepleted -- Yes --> ToggleOff["Toggle Dish isAvailable: false"]
    ToggleOff --> Emit86["Emit 'item_availability' Socket Event"]
    Emit86 --> DisablePOS["Dish Disabled Immediately on All POS & Mobile Apps"]
    DisablePOS --> InStockUpdated["Zero Risk of Punching Depleted Dishes"]
    InStockUpdated --> JoinKDS

    %% Finish
    JoinKDS --> ExitStation["Close KDS Shift"]
    ExitStation --> EndNode(((● Conclude Shift)))
\`\`\`

---

# [Page 17] ❖ Activity Diagram – Super Admin & Financial Analytics

The following UML Activity diagram traces multi-branch administration, staff onboarding, user moderation, and financial auditing:

\`\`\`mermaid
flowchart TD
    StartNode((● Start)) --> AdminLogin["Super Admin Master Login"]
    AdminLogin --> CheckAdmin{"Role == SUPER_ADMIN?"}
    CheckAdmin -- No --> Terminate["Access Rejected"] --> AdminLogin
    CheckAdmin -- Yes --> Dashboard["Central Enterprise Dashboard"]
    Dashboard --> ForkAdmin[==== Administration Governance Bar ====]

    %% Branch Fleet Management
    ForkAdmin --> BranchFleet["Multi-Branch Fleet Management"]
    BranchFleet --> AddBranch["Register New City Outlet"]
    AddBranch --> ConfigSlots["Set Operating Meal Slot Cutoffs"]
    ConfigSlots --> SetupFloors["Configure Multi-Floor Table Capacities"]
    SetupFloors --> DeleteGuard["Enforce Historical Data Protection"]
    DeleteGuard --> JoinAdmin[==== Administration Join Bar ====]

    %% Staff Onboarding
    ForkAdmin --> StaffManagement["Staff Provisioning Module"]
    StaffManagement --> CreateAccount["Create Cashier or Chef Account"]
    CreateAccount --> AssignBranch["Assign Unique Branch Identifier"]
    AssignBranch --> ManageAccess["Password Reset & Permission Updates"]
    ManageAccess --> JoinAdmin

    %% Customer Moderation
    ForkAdmin --> UserModeration["User Moderation & Security"]
    UserModeration --> ViewCustomers["Inspect Registered Customer Accounts"]
    ViewCustomers --> Suspicious{"Abuse or Policy Violation?"}
    Suspicious -- Yes --> BanUser["Set isBanned: true"]
    BanUser --> LogReason["Record Audit Log with Justification"]
    Suspicious -- No --> UserActive["Account Maintained Active"]
    LogReason --> JoinAdmin
    UserActive --> JoinAdmin

    %% Financial Analytics
    ForkAdmin --> FinanceAnalytics["Consolidated Financial Analytics"]
    FinanceAnalytics --> SelectFilters["Filter by Date Range, Meal Slot & Branch"]
    SelectFilters --> AuditTax["Audit 5% GST Collection (CGST + SGST)"]
    AuditTax --> CompareBranches["Generate Comparative Branch Revenue Charts"]
    CompareBranches --> ExportData["Export Audit Reports to PDF and CSV"]
    ExportData --> JoinAdmin

    %% Finalize
    JoinAdmin --> SignOutAdmin["Secure Admin Sign-Out"]
    SignOutAdmin --> EndNode(((● Session Closed)))
\`\`\`

---

# [Page 17A] ❖ Database Entity-Relationship (ER) Diagram

The following Entity-Relationship Diagram outlines the schema entities, primary/foreign key mappings, and cardinalities within the MongoDB database:

\`\`\`mermaid
erDiagram
    BRANCH ||--o{ USER : employs
    BRANCH ||--|{ MENU_ITEM : offers
    BRANCH ||--o{ ORDER : processes
    BRANCH ||--o{ TABLE_BOOKING : accommodates
    BRANCH ||--o{ SHIFT_BALANCE : logs

    USER ||--o{ ORDER : places
    USER ||--o{ TABLE_BOOKING : reserves

    ORDER ||--|{ ORDER_ITEM : contains
    ORDER ||--o| PAYMENT : settled_by
    PAYMENT ||--|| INVOICE : generates

    MENU_ITEM ||--o{ ADD_ON : customizes
    MENU_ITEM ||--o{ ORDER_ITEM : instantiated_as

    COUPON ||--o{ ORDER : discounts

    BRANCH {
        ObjectId _id PK
        String name
        String code
        String address
        String phone
        Boolean isFastingFaraliActive
        Object mealSlots
        int totalTables
    }

    USER {
        ObjectId _id PK
        String name
        String email
        String phone
        String password
        String role
        ObjectId branchId FK
        Boolean isActive
        Boolean isBanned
        Date created_at
    }

    MENU_ITEM {
        ObjectId _id PK
        ObjectId branchId FK
        String name
        String category
        Double price
        Boolean isSattvic
        Boolean isFarali
        Boolean isAvailable
        String mealSlot
    }

    ORDER {
        ObjectId _id PK
        String orderNumber
        int tokenNumber
        ObjectId branchId FK
        ObjectId customerId FK
        String orderType
        String tableNumber
        Double subtotal
        Double taxAmount
        Double totalAmount
        String status
        String paymentStatus
        Boolean tableVacated
        Date created_at
    }

    ORDER_ITEM {
        ObjectId _id PK
        ObjectId menuItemId FK
        String name
        int quantity
        Double unitPrice
        Double totalPrice
    }

    PAYMENT {
        ObjectId _id PK
        ObjectId orderId FK
        Double amount
        String paymentMethod
        String transactionRef
        String paymentStatus
        Date paymentDate
    }

    TABLE_BOOKING {
        ObjectId _id PK
        ObjectId branchId FK
        ObjectId customerId FK
        int guestsCount
        Date bookingDate
        String timeSlot
        String status
    }

    SHIFT_BALANCE {
        ObjectId _id PK
        ObjectId branchId FK
        ObjectId cashierId FK
        Double totalCashCollected
        Double totalUPIDigital
        Double drawerVariance
        Date shiftDate
    }
\`\`\`

---

# [Page 17B] ❖ Full-Stack System Architecture Diagram

The following architecture diagram displays the multi-tier interaction between client presentation devices, API routing, real-time WebSocket orchestration, and persistent storage:

\`\`\`mermaid
flowchart TD
    subgraph PresentationLayer["Presentation Tier (Client Applications)"]
        MobileApp["📱 Flutter Customer Mobile App<br/>(Android / iOS)"]
        CashierPOS["🖥️ Flutter Cashier Web POS<br/>(Touch Screen Terminal)"]
        ChefKDS["📺 Flutter Chef KDS Display<br/>(Kitchen Screen)"]
        AdminWeb["💻 Super Admin Management Shell<br/>(Desktop Browser)"]
    end

    subgraph GatewayLayer["Network & Reverse Proxy Tier"]
        NginxProxy["🌐 Nginx Reverse Proxy / Load Balancer<br/>(SSL/TLS Termination & Port Forwarding)"]
    end

    subgraph BackendLayer["Application & Services Tier (Node.js & Express.js)"]
        RESTRouter["🔀 Express.js Modular REST Router<br/>(/api/auth, /api/menu, /api/order, /api/branch)"]
        AuthMiddleware["🛡️ JWT & Role-Based Access Control (RBAC)"]
        BusinessServices["⚙️ Core Business Services<br/>(OrderService, BranchService, AccountingService, MenuService)"]
        SocketEngine["⚡ Socket.io Real-Time WebSocket Engine<br/>(Rooms: branch_id, kds_queue, customer_notifications)"]
    end

    subgraph DataLayer["Data & Persistence Tier"]
        MongoDB[("🍃 MongoDB Database Server<br/>(Collections: users, branches, menuitems, orders, bookings)")]
    end

    subgraph ExternalServices["External Payment & SMS Gateways"]
        NPCIUPI["💳 Bharat UPI 2.0 Dynamic QR Engine<br/>(NPCI Intent Specification)"]
        RazorpayAPI["🔒 Razorpay Payment Gateway<br/>(Cards, NetBanking, HMAC SHA-256)"]
    end

    %% Connections
    MobileApp -->|HTTPS REST| NginxProxy
    CashierPOS -->|HTTPS REST| NginxProxy
    ChefKDS -->|HTTPS REST| NginxProxy
    AdminWeb -->|HTTPS REST| NginxProxy

    MobileApp <-->|WSS WebSockets| NginxProxy
    CashierPOS <-->|WSS WebSockets| NginxProxy
    ChefKDS <-->|WSS WebSockets| NginxProxy

    NginxProxy --> RESTRouter
    NginxProxy <--> SocketEngine

    RESTRouter --> AuthMiddleware
    AuthMiddleware --> BusinessServices
    BusinessServices <--> SocketEngine

    BusinessServices <--> MongoDB
    BusinessServices --> NPCIUPI
    BusinessServices --> RazorpayAPI
\`\`\`

---

# [Page 18] SYSTEM DESIGN (Section Divider)

---

# [Pages 19 - 22] Data Dictionary (Database Schemas)

### [Page 19] Users & Branches Schemas

#### ❖ Users Table (\`users\`):
| Column | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| **id** | ObjectId | Primary Key | Unique MongoDB document identifier. |
| **name** | Varchar(100) | Not Null | Full legal display name of user or staff member. |
| **email** | Varchar(100) | Unique, Not Null | Verified email address used for login and notifications. |
| **phone** | Varchar(20) | Null | 10-digit contact mobile number for customer OTP verification. |
| **password** | Varchar(255) | Null (Staff Only) | Salted Bcrypt hash (cost factor 10) for staff login. |
| **role** | Enum | Default 'CUSTOMER' | One of: 'SUPER_ADMIN', 'CASHIER', 'CHEF', 'CUSTOMER'. |
| **branchId** | ObjectId | Foreign Key (branches) | Restaurant branch location assigned to staff members. |
| **isActive** | Boolean | Default true | Flag indicating active account status. |
| **isBanned** | Boolean | Default false | Security suspension flag blocking orders. |
| **created_at** | Timestamp | Current timestamp | Account registration timestamp. |

#### ❖ Branches Table (\`branches\`):
| Column | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| **id** | ObjectId | Primary Key | Unique restaurant branch identifier. |
| **name** | Varchar(100) | Not Null | Official branch title (e.g., 'Premvati SG Highway'). |
| **code** | Varchar(20) | Unique, Not Null | Short identifier code (e.g., 'SGH', 'ISKCON'). |
| **address** | Varchar(255) | Not Null | Physical street address and landmark. |
| **phone** | Varchar(20) | Not Null | Front-desk hotline phone number. |
| **isFastingFaraliActive** | Boolean | Default false | Daily fasting mode toggle switch. |
| **mealSlots** | Object | Not Null | JSON configuration defining Breakfast, Lunch, Snacks, Dinner. |
| **totalTables** | Integer | Not Null | Total capacity of dining tables on premises. |
| **created_at** | Timestamp | Current timestamp | Branch creation timestamp. |

---

### [Page 20] Menu Items, Add-Ons & Orders Schemas

#### ❖ Menu Items Table (\`menuitems\`):
| Column | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| **id** | ObjectId | Primary Key | Unique menu item identifier. |
| **branchId** | ObjectId | Foreign Key (branches) | Branch offering this culinary item. |
| **name** | Varchar(100) | Not Null | Name of dish (e.g., 'Swaminarayan Special Thali'). |
| **category** | Varchar(50) | Not Null | Thali, Farali, Snacks, Sweets, Beverages. |
| **price** | Decimal(10,2) | Not Null | Base selling price in INR (₹). |
| **isSattvic** | Boolean | Default true | Pure vegetarian recipe (no onion, no garlic). |
| **isFarali** | Boolean | Default false | Certified fasting recipe for holy days. |
| **isAvailable** | Boolean | Default true | 86 Out-of-Stock flag toggled by kitchen. |
| **mealSlot** | Varchar(50) | Not Null | Permitted serving slot (Breakfast, Lunch, Dinner, All). |
| **created_at** | Timestamp | Current timestamp | Menu item creation timestamp. |

#### ❖ Add-Ons Table (\`addons\`):
| Column | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| **id** | ObjectId | Primary Key | Unique add-on identifier. |
| **menuItemId** | ObjectId | Foreign Key (menuitems) | Parent dish allowing this add-on. |
| **name** | Varchar(100) | Not Null | Customization name (e.g., 'Extra Pure Ghee Roti'). |
| **price** | Decimal(10,2) | Not Null | Supplementary price in INR (₹). |
| **isAvailable** | Boolean | Default true | In-stock availability flag. |

#### ❖ Orders Table (\`orders\`):
| Column | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| **id** | ObjectId | Primary Key | Unique order identifier. |
| **orderNumber** | Varchar(50) | Unique, Not Null | Human-readable sequence (e.g., 'ORD-2026-0042'). |
| **tokenNumber** | Integer | Not Null | Daily sequential token number (1 to 999). |
| **branchId** | ObjectId | Foreign Key (branches) | Branch executing the order. |
| **customerId** | ObjectId | Foreign Key (users) | Customer placing the order. |
| **orderType** | Enum | Not Null | 'DINE_IN', 'TAKEAWAY', 'ONLINE_DELIVERY'. |
| **tableNumber** | Varchar(20) | Null | Assigned dining table (null for takeaway). |
| **subtotal** | Decimal(10,2) | Not Null | Raw food bill before taxes and discounts. |
| **taxAmount** | Decimal(10,2) | Not Null | Statutory 5% GST (2.5% CGST + 2.5% SGST). |
| **totalAmount** | Decimal(10,2) | Not Null | Final net payable bill in INR (₹). |
| **status** | Enum | Default 'RECEIVED' | 'RECEIVED', 'PREPARING', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED'. |
| **paymentStatus** | Enum | Default 'PENDING' | 'PENDING', 'PAID', 'FAILED', 'REFUNDED'. |
| **paymentMethod** | Enum | Not Null | 'CASH', 'UPI', 'CARD', 'ONLINE_RAZORPAY'. |
| **tableVacated** | Boolean | Default false | Flag tracking when guests vacate dining table. |
| **created_at** | Timestamp | Current timestamp | Order submission timestamp. |

---

### [Page 21] Order Items, Table Bookings & Coupons Schemas

#### ❖ Order Items Table (\`orderitems\`):
| Column | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| **id** | ObjectId | Primary Key | Unique line-item identifier. |
| **orderId** | ObjectId | Foreign Key (orders) | Parent order reference. |
| **menuItemId** | ObjectId | Foreign Key (menuitems) | Dish ordered. |
| **name** | Varchar(100) | Not Null | Snapshot of dish name at time of sale. |
| **quantity** | Integer | Not Null (Min 1) | Number of portions ordered. |
| **unitPrice** | Decimal(10,2) | Not Null | Price per portion at time of order. |
| **totalPrice** | Decimal(10,2) | Not Null | \`quantity * unitPrice\` in INR. |
| **selectedAddOns**| Array | Default [] | List of selected customizations. |

#### ❖ Table Bookings Table (\`tablebookings\`):
| Column | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| **id** | ObjectId | Primary Key | Unique booking identifier. |
| **customerId** | ObjectId | Foreign Key (users) | Customer reserving the table. |
| **branchId** | ObjectId | Foreign Key (branches) | Target branch location. |
| **guestsCount** | Integer | Not Null | Number of dining guests. |
| **bookingDate** | Date | Not Null | Date of dining reservation. |
| **timeSlot** | Varchar(50) | Not Null | Reserved meal slot (Lunch, Dinner). |
| **tableNumber** | Varchar(20) | Null | Specifically allocated table code. |
| **status** | Enum | Default 'PENDING' | 'PENDING', 'CONFIRMED', 'CANCELLED', 'SEATED'. |
| **created_at** | Timestamp | Current timestamp | Booking submission timestamp. |

#### ❖ Coupons Table (\`coupons\`):
| Column | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| **id** | ObjectId | Primary Key | Unique coupon identifier. |
| **code** | Varchar(30) | Unique, Not Null | Promo voucher code (e.g., 'FESTIVE20'). |
| **discountType** | Enum | Not Null | 'PERCENTAGE' or 'FLAT_AMOUNT'. |
| **discountValue**| Decimal(10,2) | Not Null | Value (e.g., 20% or ₹100 flat). |
| **minOrderAmount**| Decimal(10,2)| Default 0.00 | Minimum bill required to activate discount. |
| **maxDiscount** | Decimal(10,2) | Null | Cap on percentage discounts. |
| **validUntil** | Date | Not Null | Coupon expiration date. |
| **isActive** | Boolean | Default true | Coupon availability switch. |

---

### [Page 22] Branch Floors & Shift Balancing Schemas

#### ❖ Branch Floors & Tables Table (\`branch_tables\`):
| Column | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| **id** | ObjectId | Primary Key | Unique table layout identifier. |
| **branchId** | ObjectId | Foreign Key (branches) | Branch containing this dining table. |
| **floorNumber** | Integer | Default 1 | Floor level (1 = Ground Floor, 2 = First Floor). |
| **tableNumber** | Varchar(20) | Not Null | Table code (e.g., 'T-01', 'T-14', 'VIP-2'). |
| **seatingCapacity**| Integer | Not Null | Seating count (2-seater, 4-seater, 8-seater). |
| **status** | Enum | Default 'VACANT' | 'VACANT', 'OCCUPIED', 'RESERVED'. |
| **activeOrderId**| ObjectId | Foreign Key (orders) | Currently seated order being served. |

#### ❖ Shift Counter Balancing Table (\`shift_balances\`):
| Column | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| **id** | ObjectId | Primary Key | Unique shift balance identifier. |
| **branchId** | ObjectId | Foreign Key (branches) | Restaurant branch location. |
| **cashierId** | ObjectId | Foreign Key (users) | Cashier completing shift balance. |
| **shiftDate** | Date | Not Null | Calendar date of operating shift. |
| **totalOrdersCount**| Integer | Not Null | Total number of tickets settled during shift. |
| **totalCashCollected**| Decimal(10,2)| Not Null | System total of cash sales recorded. |
| **totalUPIDigital** | Decimal(10,2)| Not Null | System total of digital Bharat UPI transactions. |
| **physicalCashCount**| Decimal(10,2)| Not Null | Physical cash counted in cash drawer. |
| **drawerVariance** | Decimal(10,2)| Default 0.00 | Difference between physical cash and system cash. |
| **status** | Enum | Default 'BALANCED' | 'BALANCED', 'OVERAGE', 'SHORTAGE'. |
| **closed_at** | Timestamp | Current timestamp | Timestamp of shift drawer sign-out. |

---

# [Pages 23 - 35] Screen Layouts (Wireframes & UI Specifications)

The following wireframes specify the user interface layouts across mobile and web consoles:

### [Page 23] Screen Layout 1: Customer Home & Sattvic/Farali Menu
\`\`\`
+---------------------------------------------------------------------------------------------------+
| 🌿 PREMVATI RESTAURANT                       [ Branch: SG Highway v ]        [ 🛒 Cart (2) ₹360 ]  |
| 📍 Ahmedabad, Gujarat                        [ Status: Lunch Open   ]        [ 👤 My Profile    ]  |
+---------------------------------------------------------------------------------------------------+
| [ 🔍 Search authentic Sattvic Thalis, Farali items, Sweets, and Farsan...                        ] |
+---------------------------------------------------------------------------------------------------+
| ⏰ ACTIVE MEAL SLOT: LUNCH HOURS (11:30 AM - 03:30 PM) | Daily Fasting: REGULAR SATTVIC MENU       |
+---------------------------------------------------------------------------------------------------+
| [ ALL ITEMS ]   [ SPECIAL GUJARATI THALI ]   [ FARALI ITEMS ]   [ SWEETS & PRASADAM ]   [ FARSAN ]|
+---------------------------------------------------------------------------------------------------+
| +-----------------------------------------+   +-----------------------------------------+         |
| | 🍽️ Swaminarayan Special Thali           |   | 🥔 Farali Sabudana Khichdi (Pure Ghee)  |         |
| | 4 Rotis, 2 Sabzi, Dal, Rice, Sweet, Chaas|  | Made with rock salt, potatoes & peanuts |         |
| | ₹ 240.00                  [ + ADD CART ]|   | ₹ 120.00                  [ + ADD CART ]|         |
| +-----------------------------------------+   +-----------------------------------------+         |
| +-----------------------------------------+   +-----------------------------------------+         |
| | 🥛 Kesar Pista Shrikhand (100g)         |   | 🥣 Kathiyawadi Sev Tameta Sabzi         |         |
| | Fresh curd with pure saffron & pistachios|  | Authentic spicy Sattvic tomato curry    |         |
| | ₹ 80.00                   [ + ADD CART ]|   | ₹ 140.00                  [ + ADD CART ]|         |
| +-----------------------------------------+   +-----------------------------------------+         |
+---------------------------------------------------------------------------------------------------+
\`\`\`

### [Page 24] Screen Layout 2: Daily Special Offer Dialog & Farali Fasting Banner
\`\`\`
+---------------------------------------------------------------------------------------------------+
|                                 DAILY SPECIAL OFFER & FASTING NOTICE                              |
| +-----------------------------------------------------------------------------------------------+ |
| |  🚩 TODAY IS EKADASHI - SACRED FASTING DAY (FARALI MENU ENFORCED)                             | |
| |  In accordance with sacred traditions, our kitchen is preparing 100% pure Farali delicacies. | |
| |  All regular grain, wheat, and onion/garlic dishes are temporarily paused across all counters. |
| +-----------------------------------------------------------------------------------------------+ |
|                                                                                                   |
|             +---------------------------------------------------------------+                     |
|             |  ⭐ TODAY'S PRASADAM SPECIAL: RAJBHOG THALI                   |                     |
|             |  Includes: Moraiya Khichdi, Rajgira Puris, Sukhi Bhaji,       |                     |
|             |  Singhara Kadhi, Shrikhand, and Fresh Butter Milk.            |                     |
|             |                                                               |                     |
|             |  Special Devotee Price: ₹ 180.00  (Regular: ₹ 220.00)          |                     |
|             |                                                               |                     |
|             |              [ ORDER SPECIAL NOW ]      [ DISMISS ]           |                     |
|             +---------------------------------------------------------------+                     |
+---------------------------------------------------------------------------------------------------+
\`\`\`

### [Page 25] Screen Layout 3: Customer Dish Detail & Add-on Modal
\`\`\`
+---------------------------------------------------------------------------------------------------+
|                                 DISH DETAILS & CUSTOMIZATION                                      |
|                                                                                                   |
| [ Image: Pure Ghee Gujarati Deluxe Thali with Brass Tableware ]                                  |
|                                                                                                   |
| Dish Name: Swaminarayan Executive Thali                         Price: ₹ 280.00                   |
| Category: Gujarati Thalis | Dietary: Sattvic (No Onion, No Garlic) | Portion: Serves 1 Adult       |
| Description: Authentic temple meal cooked in pure cow ghee. Includes 2 premium seasonal sabzis,   |
| 1 Kathol (pulses), Sweet Gujarati Dal, Steamed Rice, 5 Phulka Rotis, Farsan, Sweet, and Chaas.  |
|                                                                                                   |
| SELECT ADD-ONS (Optional):                                                                        |
|   [x] Extra Pure Desi Ghee Bowl (+₹ 30.00)                                                        |
|   [ ] Extra Kesar Angoor Basundi (+₹ 60.00)                                                       |
|   [x] Masala Roasted Papad - 2 Pcs (+₹ 20.00)                                                     |
|                                                                                                   |
| SPECIAL PREPARATION NOTES:                                                                        |
| [ Less spicy dal, warm phulkas please_________________________________________________________ ]  |
|                                                                                                   |
| Quantity: [ - ]  2  [ + ]                                               Total Amount: ₹ 660.00    |
|                                                                                                   |
|                      [ CANCEL ]                       [ ADD 2 ITEMS TO CART ]                     |
+---------------------------------------------------------------------------------------------------+
\`\`\`

### [Page 26] Screen Layout 4: Customer Cart & Checkout Sheet
\`\`\`
+---------------------------------------------------------------------------------------------------+
|                                MY SHOPPING CART & BILLING CHECKOUT                                |
|                                                                                                   |
| Outlet: Premvati Restaurant - SG Highway Branch             Order Type: [x] DINE-IN   [ ] TAKEAWAY|
| Seating Table: [ Table T-14 (Ground Floor) v ]                                                    |
|                                                                                                   |
| ITEMS SELECTED:                                                                                   |
| 1. Swaminarayan Executive Thali x 2 (Extra Ghee, Papad)                  ₹ 660.00   [ Edit | Del ]|
| 2. Fresh Spiced Butter Milk (Chaas) x 2                                  ₹  40.00   [ Edit | Del ]|
|                                                                                                   |
| PROMO COUPON CODE:                                                                                |
| [ TEMPLE10                         ] [ APPLY COUPON ]  -> Success! 10% Devotee Discount Applied (-₹70)|
|                                                                                                   |
| BILL BREAKDOWN:                                                                                   |
|   Subtotal:                                                              ₹ 700.00                 |
|   Discount (TEMPLE10):                                                  -₹  70.00                 |
|   GST @ 5% (CGST 2.5% ₹15.75 + SGST 2.5% ₹15.75):                         ₹  31.50                 |
|   -------------------------------------------------------------------------------                 |
|   NET PAYABLE TOTAL:                                                     ₹ 661.50                 |
|                                                                                                   |
| SELECT PAYMENT METHOD:                                                                            |
|   (o) Dynamic Bharat UPI QR Code (Instant Scan via GPay / PhonePe / Paytm / BHIM)                |
|   ( ) Online NetBanking / Debit Card (Razorpay Gateway)                                          |
|   ( ) Cash on Counter (Token paid to cashier upon seating)                                        |
|                                                                                                   |
|                                 [ CONFIRM & PAY ₹ 661.50 ]                                        |
+---------------------------------------------------------------------------------------------------+
\`\`\`

### [Page 27] Screen Layout 5: Customer Live Order Status Tracker
\`\`\`
+---------------------------------------------------------------------------------------------------+
|                                    LIVE KITCHEN ORDER TRACKER                                     |
|                                                                                                   |
| Order Number: #ORD-2026-0812                 Token Number: [ 42 ]           Table: Table T-14     |
| Branch: SG Highway, Ahmedabad                Estimated Pickup Time: 12 Minutes                    |
|                                                                                                   |
| LIVE PREPARATION PROGRESS:                                                                        |
| [=== COMPLETED ===] ---------> [=== IN PROGRESS ===] ---------> [ PENDING ] ---------> [ PENDING ]|
|    ORDER RECEIVED                   PREPARING                     FOOD READY             DELIVERED|
|     (12:40 PM)                     (12:42 PM)                     (Estimated)                     |
|                                                                                                   |
| 🔔 STATUS UPDATE:                                                                                 |
| "Chef Ramesh has started preparing your fresh Phulkas and hot Kadhi in Pure Cow Ghee."            |
|                                                                                                   |
| ORDER CONTENTS:                                                                                   |
| - 2x Swaminarayan Executive Thali                                                                 |
| - 2x Masala Chaas                                                                                 |
|                                                                                                   |
|   [ + APPEND EXTRA DISHES TO THIS ORDER ]                 [ VIEW PDF TAX INVOICE ]                |
+---------------------------------------------------------------------------------------------------+
\`\`\`

### [Page 28] Screen Layout 6: Table Reservation & Smart Capacity Screen
\`\`\`
+---------------------------------------------------------------------------------------------------+
|                                  DINE-IN TABLE RESERVATION DESK                                   |
|                                                                                                   |
| Select Branch: [ SG Highway Branch, Ahmedabad v ]                                                 |
| Reservation Date: [ 25 / 04 / 2026 ] (Saturday)             Meal Slot: [ Lunch (12:30 PM) v ]     |
| Number of Guests: [ 6 Adults, 2 Children (Total 8 Guests) ]                                       |
|                                                                                                   |
| RECOMMENDED SMART TABLE CONFIGURATION:                                                            |
| Based on party size (8 Guests), the system has selected:                                          |
| [ Table T-18: VIP Family Dining Corner - Ground Floor Garden View (Capacity: 8 to 10 Seats) ]     |
|                                                                                                   |
| GUEST CONTACT DETAILS:                                                                            |
| Full Name: [ Hareshbhai Patel                               ] Phone: [ +91 98250 12345          ] |
| Email:     [ haresh.patel@example.com                       ]                                     |
| Special Requests: [ High chair for toddler, Wheelchair accessible entrance                     ]  |
|                                                                                                   |
| ADVANCE COVER CHARGE: ₹ 0.00 (Complimentary Reservation Service)                                  |
|                                                                                                   |
|                     [ CANCEL ]                     [ CONFIRM TABLE RESERVATION ]                  |
+---------------------------------------------------------------------------------------------------+
\`\`\`

### [Page 29] Screen Layout 7: Cashier Fast-Touch POS Grid
\`\`\`
+---------------------------------------------------------------------------------------------------+
| 🌿 PREMVATI POS v2.4 | Cashier: Mahesh Joshi | SG Highway Branch             [ ⚡ FARALI MODE: OFF ]|
+---------------------------------------------------------------------------------------------------+
| SEARCH: [ Fast Item Code or Name... ] | CATEGORIES: [All] [Thalis] [Farali] [Snacks] [Drinks]    |
+--------------------------------------------------+------------------------------------------------+
| [ TH-01: Temple Thali (₹180)                   ] | ACTIVE BILL - TICKET #84                       |
| [ TH-02: Swaminarayan Special Thali (₹240)     ] | Dine-In: Table T-04 (Ground Floor)             |
| [ TH-03: Executive Rajbhog Thali (₹280)        ] | ---------------------------------------------- |
| [ SN-01: Nylon Khaman - 250g (₹70)             ] | 2x Swaminarayan Special Thali        ₹ 480.00  |
| [ SN-02: Farali Sabudana Vada 4 Pcs (₹90)      ] | 1x Extra Sweet Shrikhand Bowl        ₹  60.00  |
| [ SW-01: Kesar Pista Shrikhand (₹80)           ] | 2x Masala Chaas                      ₹  40.00  |
| [ SW-02: Mohanthal Prasad - 200g (₹110)        ] | ---------------------------------------------- |
| [ BV-01: Masala Chaas (₹20)                    ] | Subtotal:                            ₹ 580.00  |
| [ BV-02: Bottled Mineral Water (₹20)           ] | 5% GST (CGST 2.5% + SGST 2.5%):      ₹  29.00  |
|                                                  | TOTAL PAYABLE:                       ₹ 609.00  |
|                                                  | ---------------------------------------------- |
|                                                  | [ CASH PAY ]  [ DYNAMIC UPI QR ]  [ VOID BILL ]|
+--------------------------------------------------+------------------------------------------------+
\`\`\`

### [Page 30] Screen Layout 8: Cashier Dynamic Bharat UPI QR Screen
\`\`\`
+---------------------------------------------------------------------------------------------------+
|                                  BHARAT UPI DYNAMIC PAYMENT SCREEN                                |
|                                                                                                   |
| Bill Number: POS-SGH-0842                    Table Number: Table T-04        Token: #84           |
| Total Payable Bill: ₹ 609.00                 Tax Status: 5% GST Included                          |
|                                                                                                   |
|                       +-----------------------------------------------+                           |
|                       |  [QR CODE: upi://pay?pa=premvati.sgh@sbi&   ] |                           |
|                       |  [pn=Premvati%20Restaurant&am=609.00&       ] |                           |
|                       |  [tr=ORD202604250842&cu=INR                 ] |                           |
|                       |                                               |                           |
|                       |      SCAN WITH ANY UPI APP (BHIM/GPAY/PAYTM)  |                           |
|                       +-----------------------------------------------+                           |
|                                                                                                   |
| ⏳ WAITING FOR REAL-TIME SETTLEMENT CONFIRMATION FROM NPCI SWITCH...                              |
| [ Progress Indicator: Pulsing Blue Ring ]                                                         |
|                                                                                                   |
|               [ CANCEL TRANSACTION ]                   [ MANUAL OVERRIDE: CASH PAID ]             |
+---------------------------------------------------------------------------------------------------+
\`\`\`

### [Page 31] Screen Layout 9: Cashier Multi-Floor Table Map & 1-Click Vacate
\`\`\`
+---------------------------------------------------------------------------------------------------+
| 🗺️ RESTAURANT FLOOR OCCUPANCY MAP                   FLOOR: [x] Ground Floor (12)  [ ] Floor 1 (8) |
+---------------------------------------------------------------------------------------------------+
| +--------------------+  +--------------------+  +--------------------+  +--------------------+    |
| | TABLE T-01 (4 Pax) |  | TABLE T-02 (2 Pax) |  | TABLE T-03 (4 Pax) |  | TABLE T-04 (6 Pax) |    |
| | 🟢 VACANT          |  | 🔴 OCCUPIED        |  | 🔴 OCCUPIED        |  | 🟡 RESERVED        |    |
| | Order: None        |  | Order: #82 (₹420)  |  | Order: #83 (₹680)  |  | Party: Patel (4)   |    |
| | [ ASSIGN WALK-IN ] |  | [ 1-CLICK VACATE ] |  | [ 1-CLICK VACATE ] |  | [ CHECK-IN GUEST ] |    |
| +--------------------+  +--------------------+  +--------------------+  +--------------------+    |
|                                                                                                   |
| +--------------------+  +--------------------+  +--------------------+  +--------------------+    |
| | TABLE T-05 (8 Pax) |  | TABLE T-06 (4 Pax) |  | TABLE T-07 (4 Pax) |  | TABLE T-08 (2 Pax) |    |
| | 🟢 VACANT          |  | 🟢 VACANT          |  | 🔴 OCCUPIED        |  | 🟢 VACANT          |    |
| | Order: None        |  | Order: None        |  | Order: #85 (₹310)  |  | Order: None        |    |
| | [ ASSIGN WALK-IN ] |  | [ ASSIGN WALK-IN ] |  | [ 1-CLICK VACATE ] |  | [ ASSIGN WALK-IN ] |    |
| +--------------------+  +--------------------+  +--------------------+  +--------------------+    |
+---------------------------------------------------------------------------------------------------+
\`\`\`

### [Page 32] Screen Layout 10: Chef Kitchen Display System (KDS) Active Queue
\`\`\`
+---------------------------------------------------------------------------------------------------+
| 👨‍🍳 PREMVATI KDS STATION | KITCHEN DISPLAY 1 | SG HIGHWAY BRANCH       [ 🔔 Audio Chime: ACTIVE ]  |
+---------------------------------------------------------------------------------------------------+
| TICKET #41 [08:14 Elapsed] 🟢| TICKET #42 [14:22 Elapsed] 🟡| TICKET #43 [02:10 Elapsed] 🟢       |
| DINE-IN: Table T-02          | DINE-IN: Table T-04          | TAKEAWAY TOKEN #43                  |
| Status: PREPARING            | Status: RECEIVED             | Status: RECEIVED                    |
| ---------------------------- | ---------------------------- | ----------------------------------- |
| - 2x Swaminarayan Thali      | - 2x Executive Rajbhog Thali | - 1x Farali Sabudana Khichdi        |
|   (Warm Rotis, Less Spice)   |   (Extra Desi Ghee Bowl)     |   (Rock Salt, Extra Peanuts)        |
| - 1x Extra Basundi Bowl      | - 2x Masala Chaas            | - 2x Farali Potato Patties          |
| ---------------------------- | ---------------------------- | ----------------------------------- |
| [ MARK READY FOR PICKUP ]    | [ START COOKING ]            | [ START COOKING ]                   |
+------------------------------+------------------------------+-------------------------------------+
\`\`\`

### [Page 33] Screen Layout 11: Chef KDS 86 Out-of-Stock List Manager
\`\`\`
+---------------------------------------------------------------------------------------------------+
| 📦 86 OUT-OF-STOCK INVENTORY MANAGER                                [ REFRESH RECIPE STATUS ]      |
| Toggling a dish OFF immediately hides it across all Cashier POS Terminals and Customer Mobile Apps.|
+---------------------------------------------------------------------------------------------------+
| DISH NAME                      CATEGORY          CURRENT STATUS      ACTION TOGGLE                 |
| ------------------------------------------------------------------------------------------------- |
| Swaminarayan Special Thali     Gujarati Thalis   🟢 IN STOCK         [ DISABLE (MARK 86) ]         |
| Kesar Pista Shrikhand          Sweets & Desserts 🟢 IN STOCK         [ DISABLE (MARK 86) ]         |
| Farali Sabudana Vada           Farali Snacks     🔴 OUT OF STOCK     [ RE-ENABLE (RESTOCKED) ]     |
| Kathiyawadi Ringan Bhartu      Daily Specials    🔴 OUT OF STOCK     [ RE-ENABLE (RESTOCKED) ]     |
| Mohanthal Temple Prasad        Sweets & Farsan   🟢 IN STOCK         [ DISABLE (MARK 86) ]         |
| Masala Chaas (Spiced Milk)     Beverages         🟢 IN STOCK         [ DISABLE (MARK 86) ]         |
+---------------------------------------------------------------------------------------------------+
\`\`\`

### [Page 34] Screen Layout 12: Super Admin Consolidated Financial Overview
\`\`\`
+---------------------------------------------------------------------------------------------------+
| 🛡️ PREMVATI ENTERPRISE CONSOLE | SUPER ADMIN DASHBOARD                    [ Date: Today, 25 Apr ]  |
+---------------------------------------------------------------------------------------------------+
| ENTERPRISE METRICS OVERVIEW (ALL 3 BRANCHES COMBINED):                                             |
| [ TOTAL SALES TODAY: ₹ 1,48,250 ]  [ ORDERS: 512 ]  [ 5% GST: ₹ 7,412.50 ]  [ UPI RATIO: 82.4% ]  |
+---------------------------------------------------------------------------------------------------+
| BRANCH PERFORMANCE SUMMARY:                                                                       |
| Branch Name            City         Orders Today    Gross Sales (₹)    Active Farali   KDS Status |
| ------------------------------------------------------------------------------------------------- |
| SG Highway Branch      Ahmedabad    248 Orders      ₹ 74,600.00        OFF (Regular)   All Clear  |
| ISKCON Cross Roads     Ahmedabad    184 Orders      ₹ 52,150.00        OFF (Regular)   All Clear  |
| Changa Central Outlet  Anand         80 Orders      ₹ 21,500.00        ON (Ekadashi)   All Clear  |
+---------------------------------------------------------------------------------------------------+
| EXPORT AUDIT REPORTS:                                                                             |
| [ 📥 DOWNLOAD DAILY SALES SUMMARY (PDF) ]        [ 📊 EXPORT GST AUDIT SPREADSHEET (CSV) ]        |
+---------------------------------------------------------------------------------------------------+
\`\`\`

### [Page 35] Screen Layout 13: Super Admin Staff Provisioning & User Moderation
\`\`\`
+---------------------------------------------------------------------------------------------------+
| 👥 STAFF PROVISIONING & USER MODERATION DESK                                                      |
+---------------------------------------------------------------------------------------------------+
| [ + CREATE NEW STAFF ACCOUNT ]                                                                    |
| Full Name: [ Rameshwar Dave         ] Role: [ CHEF (Kitchen) v ] Branch: [ SG Highway Outlet v ]  |
| Login Email: [ ramesh.chef@premvati.com ] Initial Password: [ ********** ]  [ SUBMIT ONBOARDING ] |
+---------------------------------------------------------------------------------------------------+
| ACTIVE STAFF DIRECTORY:                                                                           |
| Name               Role        Branch Assigned       Status         Security Action               |
| ------------------------------------------------------------------------------------------------- |
| Mahesh Joshi       CASHIER     SG Highway Outlet     🟢 Active      [ Reset Password ] [ Deactivate]|
| Rameshwar Dave     CHEF        SG Highway Outlet     🟢 Active      [ Reset Password ] [ Deactivate]|
| Bhavesh Parmar     CASHIER     ISKCON Cross Roads    🟢 Active      [ Reset Password ] [ Deactivate]|
| Hardik Shah        CUSTOMER    Mobile User           🔴 SUSPENDED   [ UNBAN USER ]     [ Log Reason]|
+---------------------------------------------------------------------------------------------------+
\`\`\`

---

# [Page 36] SYSTEM TESTING (Section Divider)

---

# [Page 37] Testing Strategies

### ❖ Black Box Testing Methodology:
The primary source for testing the Premvati platform is the functional requirements specification. The testing team supplies input values and assesses system reactions against expected outputs without inspecting internal source code.

- **1. Positive Testing:** Entering valid inputs (e.g., correct mobile OTP, legitimate menu selections, valid Bharat UPI QR scan) to ensure smooth end-to-end processing.
- **2. Negative Testing:** Supplying invalid inputs (e.g., ordering lunch items during closed evening cutoff hours, punching regular grain items on an active Farali day, entering wrong passwords) to verify robust error-handling and helpful user feedback.
- **3. Boundary Value Analysis (BVA):** Testing meal-slot cutoff boundaries at exact transition minutes (e.g., 11:29 AM vs 11:30 AM for lunch opening; 03:29 PM vs 03:30 PM for lunch closing), table booking minimum/maximum party sizes, and coupon floor minimums.

### ❖ Module Verification Summary:

| Sr. No | Module / Scenario | Purpose | Input Test | Expected Output | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **1** | **Authentication & RBAC** | Verify secure role access | Valid & invalid staff logins | Correct role screen or access denial | **PASS** |
| **2** | **Meal Slot Enforcer** | Block orders outside slot hours | Submit order at 03:45 PM | "Lunch slot closed, opens at 07:00 PM" | **PASS** |
| **3** | **Daily Farali Switch** | Prevent non-fasting orders | Toggle Farali switch ON | Only certified Farali dishes appear | **PASS** |
| **4** | **86 Out-of-Stock Engine** | Prevent selling depleted items | Chef toggles Shrikhand OFF | Dish disabled on POS & Mobile instantly | **PASS** |
| **5** | **KDS FIFO Progression** | Enforce chronological queue | Advance ticket from Received to Ready | Status moves forward without rollback | **PASS** |
| **6** | **1-Click Vacate Table** | Free up occupied floor table | Click 'Vacate' on billed table | Table returns to 🟢 VACANT immediately | **PASS** |

---

# [Pages 38 - 41] Test Cases (Comprehensive Black Box Verification)

### [Page 38] Test Cases 1 – Authentication & Security

| Test Case ID | Module | Flow / Scenario | Steps to Execute | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **TC_AUTH_01** | Authentication | Valid Customer Registration | 1. Enter Name, Mobile, Email.<br/>2. Request SMS OTP.<br/>3. Enter valid 6-digit OTP.<br/>4. Click Submit. | Account created in MongoDB \`users\` collection, JWT token issued, redirected to home. | **PASS** |
| **TC_AUTH_02** | Authentication | Valid Staff Login | 1. Navigate to Web Staff Shell.<br/>2. Enter valid Cashier email & password.<br/>3. Click Login. | Authenticated successfully; redirected to Cashier Fast-Touch POS Grid. | **PASS** |
| **TC_AUTH_03** | Authentication | Invalid Staff Password (Negative Test) | 1. Enter valid email with incorrect password.<br/>2. Click Login. | Access denied; error message "Invalid email or password" displayed; login blocked. | **PASS** |
| **TC_AUTH_04** | Security | Banned User Account Block | 1. Attempt login with suspended customer account.<br/>2. Request OTP. | System detects \`isBanned: true\`; blocks OTP generation; prompts user to contact support. | **PASS** |

---

### [Page 39] Test Cases 2 – Menu, Dietary & Food Ordering

| Test Case ID | Module | Flow / Scenario | Steps to Execute | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **TC_MENU_01** | Dietary Enforcer | Fasting Farali Toggle Activation | 1. Cashier toggles Fasting Switch ON.<br/>2. Open Customer Mobile App. | Non-fasting dishes disappear immediately via WebSocket event; Farali banner displayed. | **PASS** |
| **TC_MENU_02** | Meal Slot Engine | Order Outside Permitted Cutoff Hours | 1. Attempt to order Gujarati Thali at 03:45 PM (After 03:30 PM Lunch Cutoff). | System blocks checkout with modal alert: "Lunch ordering closed. Dinner opens at 07:00 PM." | **PASS** |
| **TC_MENU_03** | 86 Stock Control | Kitchen Depleted Item Disable | 1. Chef marks 'Mohanthal Prasad' as out-of-stock on KDS.<br/>2. Check POS screen. | 'Mohanthal Prasad' grayed out with 'Out of Stock' badge; add-to-cart button disabled. | **PASS** |
| **TC_ORDER_01** | Food Ordering | Order with Discount Coupon | 1. Add ₹700 items to cart.<br/>2. Enter coupon 'TEMPLE10'.<br/>3. Validate bill breakdown. | 10% discount (-₹70) deducted; 5% GST computed accurately on net sum; total matches. | **PASS** |
| **TC_ORDER_02** | Food Ordering | In-Progress Table Order Append | 1. Customer seated at Table T-04 adds 2 extra Chaas to existing order. | Items appended to ongoing ticket #ORD-0842 without generating separate table bill. | **PASS** |

---

### [Page 40] Test Cases 3 – KDS & Table Floor Management

| Test Case ID | Module | Flow / Scenario | Steps to Execute | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **TC_KDS_01** | Kitchen KDS | FIFO Ticket Chronological Queue | 1. Submit Order A at 12:01 PM.<br/>2. Submit Order B at 12:03 PM.<br/>3. Inspect KDS screen. | Order A displays to the left of Order B; elapsed timer tracks preparation duration. | **PASS** |
| **TC_KDS_02** | Kitchen KDS | Unidirectional Stage Progression | 1. Tap 'Start Cooking' (RECEIVED -> PREPARING).<br/>2. Tap 'Food Ready' (PREPARING -> READY). | Status advances cleanly; customer receives push notification; rollback is prevented. | **PASS** |
| **TC_KDS_03** | Kitchen KDS | Table Seating Retained on Cook Completion | 1. Chef marks ticket as COMPLETED. | Ticket moves to archive; Table T-04 remains marked 🔴 OCCUPIED while guests dine. | **PASS** |
| **TC_TABLE_01** | Table Seating | Smart Capacity Reservation | 1. Request table reservation for 8 guests.<br/>2. System evaluates available tables. | Allocates 8-seater table (T-18); blocks booking smaller 2-seater tables. | **PASS** |
| **TC_TABLE_02** | Table Seating | 1-Click Vacate Table Action | 1. Cashier clicks '1-Click Vacate' on departed Table T-04. | Table status updates from 🔴 OCCUPIED to 🟢 VACANT; immediately available for walk-ins. | **PASS** |

---

### [Page 41] Test Cases 4 – Payments & Administration

| Test Case ID | Module | Flow / Scenario | Steps to Execute | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **TC_PAY_01** | Payment Module | Dynamic Bharat UPI QR Settlement | 1. Select UPI on POS.<br/>2. Scan generated dynamic QR with UPI app.<br/>3. Approve payment. | Webhook confirms transaction reference; paymentStatus updates to 'PAID'; KDS ticket chime sounds. | **PASS** |
| **TC_PAY_02** | Payment Module | Razorpay Signature Verification | 1. Initiate online checkout on mobile.<br/>2. Complete test card payment. | Server verifies HMAC SHA-256 signature; order flagged as paid; invoice generated. | **PASS** |
| **TC_PAY_03** | Shift Balancing | Cashier Shift Drawer Reconciliation | 1. Cashier signs out shift.<br/>2. Enters physical cash count. | System compares physical count with recorded cash total; logs variance; prints audit receipt. | **PASS** |
| **TC_ADM_01** | Admin Module | Branch Deletion Protection Guard | 1. Super Admin attempts to delete branch with existing orders. | Database blocks deletion; prompts that historical sales records must remain preserved. | **PASS** |
| **TC_ADM_02** | Admin Module | Staff Onboarding & Role Assignment | 1. Admin creates Chef account for SG Highway outlet.<br/>2. Login with new credentials. | Successfully authenticates; auto-joins SG Highway kitchen room; views only assigned orders. | **PASS** |
| **TC_ADM_03** | Admin Module | Export Consolidated GST Audit Report | 1. Select Date Range (1 Apr - 25 Apr).<br/>2. Click 'Export GST Audit'. | Downloads structured CSV/PDF report detailing Gross Sales, CGST (2.5%), SGST (2.5%), Net. | **PASS** |

---

# [Page 42] FUTURE ENHANCEMENT (Section Divider)

---

# [Page 43] ❖ Future Enhancement

The Premvati restaurant platform has been engineered with a modular, extensible service architecture. The following roadmap items represent planned future technical enhancements:

### 1. AI-Driven Raw Material Demand Forecasting:
Integrating machine learning models (ARIMA / LSTM networks) trained on historical order frequency, weather data, and Hindu calendar festival dates (Poonam, Ekadashi, Janmashtami). The model will forecast exact quantities of fresh milk, paneer, potatoes, sabudana, and pure cow ghee required per branch, minimizing food spoilage.

### 2. Self-Ordering Interactive Touch Kiosks:
Deploying freestanding large-format touch kiosks at restaurant entrances. Devotees can browse visual menus, customize dishes, scan their UPI QR codes, and collect printed thermal token slips without interacting with counter cashiers.

### 3. Multilingual Voice-Activated Ordering:
Implementing speech-to-text recognition models tuned for regional accents in **Gujarati**, **Hindi**, and **English**. Elderly devotees and rural visitors can speak their orders naturally (e.g., *"બે સ્વામિનારાયણ સ્પેશ્યલ થાળી અને બે છાસ આપો"*), which the system automatically translates into structured cart items.

### 4. Pilgrim Loyalty Passport & Sacred Prasadam Subscriptions:
Introducing a digital temple loyalty passport rewarding frequent dining guests with blessed prasadam gift packs, religious souvenir merchandise, and monthly home delivery courier subscriptions for authentic temple sweets (Mohanthal, Penda, Adadiya).

### 5. IoT Smart Kitchen Temperature & Oil Quality Sensors:
Connecting IoT sensors to kitchen deep-fryers and ghee storage vessels. Sensors will continuously monitor ghee frying temperatures and degradation levels, alerting the kitchen supervisor via KDS notifications when oil needs replacement to guarantee pure food safety standards.

---

# [Page 44] REFERENCES (Section Divider)

---

# [Page 45] References

### 1. Core Technologies & Official Documentation:
- **MDN Web Docs:** Standards documentation for HTML5, CSS3, JavaScript ES6+, and Web APIs.  
  *URL:* https://developer.mozilla.org/
- **Flutter Documentation:** Official architectural documentation for cross-platform UI development, state management, and rendering pipelines.  
  *URL:* https://docs.flutter.dev/
- **Dart Programming Language:** Official language specifications, sound null safety guides, and asynchronous stream handling.  
  *URL:* https://dart.dev/
- **Node.js Foundation:** Node.js runtime environment, event loop execution model, and non-blocking I/O specifications.  
  *URL:* https://nodejs.org/en/docs/
- **Express.js Framework:** Documentation for RESTful routing, middleware pipelines, and HTTP request lifecycles.  
  *URL:* https://expressjs.com/
- **Socket.io Specification:** Real-time bidirectional event-based communication library documentation and room multiplexing.  
  *URL:* https://socket.io/docs/v4/
- **MongoDB Manual:** Document database architecture, compound BSON indexing, aggregation framework, and Mongoose ODM references.  
  *URL:* https://www.mongodb.com/docs/manual/
- **Visual Studio Code:** Microsoft IDE development guides, debugging configurations, and command line tools.  
  *URL:* https://code.visualstudio.com/docs

### 2. UI Frameworks, Payment Standards & Academic References:
- **Google Material Design 3:** Material Design guidelines for touch ergonomics, color palettes, responsive grids, and accessibility.  
  *URL:* https://m3.material.io/
- **NPCI Bharat UPI Specifications:** National Payments Corporation of India Unified Payments Interface 2.0 dynamic QR string format standards.  
  *URL:* https://www.npci.org.in/
- **Pressman, Roger S.:** *Software Engineering: A Practitioner's Approach*, 8th Edition, McGraw-Hill Education (Principles of SDLC, Feasibility, and Black Box Testing).

---

# [Page 46] ❖ Reporting Sheet

### Smt. Chandaben Mohanbhai Patel Institute of Computer Applications (CMPICA)
### CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY (CHARUSAT), Changa
### Academic Project Guide Reporting Sheet (BCA / MCA)

- **Student 1 Name & ID:** Student's Full Name (STUDENTID)
- **Student 2 Name & ID:** Team Partner Name (PARTNERID)
- **Project Title:** Premvati - Multi-Branch Restaurant Management & Food Ordering Platform
- **Academic Year:** 2025–2026 | **Degree:** BCA / MCA / B.Sc.IT
- **Project Guide:** Internal Guide Name

| Sr. No | Review Date | Discussion Topic | Faculty Suggestions & Remarks | Guide Signature |
| :---: | :---: | :--- | :--- | :---: |
| **1** | 17/12/2025 | Topic Discussion & Title Approval | Approved project scope; emphasized multi-branch architecture and holy fasting (Farali) enforcement. | *Signed* |
| **2** | 06/01/2026 | System Study & Feasibility Analysis | Verified existing system drawbacks (paper slip loss); refined operational and technical feasibility parameters. | *Signed* |
| **3** | 06/02/2026 | System Analysis & UML Diagrams | Approved UML Class Diagram, Use Case diagram, and 4 detailed Activity diagrams for Customer, Cashier, Chef, and Admin. | *Signed* |
| **4** | 13/02/2026 | System Design & Data Dictionary | Reviewed MongoDB schemas; verified indexing, compound keys, and 5% GST computation model. | *Signed* |
| **5** | 06/03/2026 | Screen Layouts & Wireframes | Approved 13 UI wireframe layouts; suggested adding elapsed timers on Chef KDS and dynamic Bharat UPI QR display. | *Signed* |
| **6** | 18/03/2026 | System Testing & Test Cases | Evaluated 20 comprehensive Black Box test cases covering meal-slot cutoffs, Farali switch, and cashier shift balancing. | *Signed* |
| **7** | 25/03/2026 | Final Project Presentation & Live Demo | Verified multi-device synchronization; live WebSocket kitchen ticket updates and Bharat UPI QR payment demo approved. | *Signed* |
| **8** | 08/04/2026 | Final Documentation & Report Binding | Checked documentation against institute guidelines; approved final spiral binding and project submission. | *Signed* |

**Project Guide Name:** Internal Guide Name  
**Guide Signature:** ___________________________  
**Date:** 08 / 04 / 2026  
`;

fs.writeFileSync(targetMdPath, mdContent, 'utf8');
const stats = fs.statSync(targetMdPath);
console.log(`🎉 SUCCESS! Complete academic documentation written to: ${targetMdPath} (${stats.size} bytes)`);
