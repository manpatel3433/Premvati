const fs = require('fs');
const { spawnSync } = require('child_process');

const testHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
  <script>
    mermaid.initialize({ startOnLoad: true, theme: 'default' });
  </script>
</head>
<body style="background: white; padding: 20px;">
  <div class="mermaid">
flowchart LR
    %% Primary Actors
    subgraph PrimaryActors [" "]
        Customer["👤 Customer<br/>(Dine-in / Mobile)"]
        Cashier["💼 Cashier<br/>(POS Operator)"]
    end

    %% Secondary & External Actors
    subgraph SecondaryActors [" "]
        Chef["👨‍🍳 Chef<br/>(Kitchen Staff)"]
        Admin["🛡️ Super Admin<br/>(Executive)"]
        Gateway["💳 Payment Gateway<br/>(UPI / Bank Switch)"]
    end

    %% System Boundary
    subgraph SystemBoundary ["Premvati Multi-Branch Restaurant Management System Boundary"]
        direction TB

        %% Customer Use Cases
        UC_Reg(["Register Account"])
        UC_Login(["Login to System"])
        UC_Browse(["Browse Sattvic and Farali Menu"])
        UC_Order(["Place Food Order"])
        UC_Track(["Track Live KDS Order Status"])
        UC_Table(["Book Dining Table"])
        UC_Review(["Post Review and Feedback"])

        %% Cashier Use Cases
        UC_WalkIn(["Punch Walk-In POS Order"])
        UC_Vacate(["1-Click Vacate Dining Table"])
        UC_Farali(["Toggle Daily Fasting Switch"])
        UC_Shift(["Reconcile Cash and Shift Balance"])

        %% Chef Use Cases
        UC_KDS(["Monitor FIFO Kitchen Ticket Queue"])
        UC_Status(["Advance Order Preparation Stage"])
        UC_86(["Manage 86 Out-of-Stock List"])

        %% Super Admin Use Cases
        UC_Branch(["Manage Branches and Operating Slots"])
        UC_Staff(["Provision Staff Accounts"])
        UC_Ban(["Moderate and Suspend Abusive Users"])
        UC_Reports(["Generate Sales and 5% GST Reports"])

        %% Supporting / Included / Extended Use Cases
        UC_Auth(["Verify Credentials or OTP"])
        UC_MealSlot(["Verify Active Meal Slot Hours"])
        UC_Pay(["Process Dynamic UPI or Cash Payment"])
        UC_Coupon(["Apply Promotional Coupon"])
        UC_Append(["Append Dishes to Active Seated Bill"])
    end

    %% Customer Associations
    Customer --- UC_Reg
    Customer --- UC_Login
    Customer --- UC_Browse
    Customer --- UC_Order
    Customer --- UC_Track
    Customer --- UC_Table
    Customer --- UC_Review

    %% Cashier Associations
    Cashier --- UC_Login
    Cashier --- UC_WalkIn
    Cashier --- UC_Vacate
    Cashier --- UC_Farali
    Cashier --- UC_Shift

    %% Chef Associations
    Chef --- UC_Login
    Chef --- UC_KDS
    Chef --- UC_Status
    Chef --- UC_86

    %% Super Admin Associations
    Admin --- UC_Login
    Admin --- UC_Farali
    Admin --- UC_Branch
    Admin --- UC_Staff
    Admin --- UC_Ban
    Admin --- UC_Reports

    %% Include Relationships
    UC_Reg -.->|&lt;&lt;include&gt;&gt;| UC_Auth
    UC_Login -.->|&lt;&lt;include&gt;&gt;| UC_Auth
    UC_Order -.->|&lt;&lt;include&gt;&gt;| UC_MealSlot
    UC_Order -.->|&lt;&lt;include&gt;&gt;| UC_Pay
    UC_WalkIn -.->|&lt;&lt;include&gt;&gt;| UC_Pay

    %% Extend Relationships
    UC_Coupon -.->|&lt;&lt;extend&gt;&gt;| UC_Pay
    UC_Append -.->|&lt;&lt;extend&gt;&gt;| UC_Order
    UC_86 -.->|&lt;&lt;extend&gt;&gt;| UC_KDS

    %% External System Association
    UC_Pay --- Gateway
  </div>
</body>
</html>`;

fs.writeFileSync('D:/Premvati/test_usecase_render.html', testHtml, 'utf8');
console.log('Saved test_usecase_render.html');
