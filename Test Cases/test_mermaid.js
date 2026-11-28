const fs = require('fs');
const { spawnSync } = require('child_process');

const html = `<!DOCTYPE html>
<html>
<head>
  <script type="module">
    import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs';
    mermaid.initialize({ startOnLoad: true });
  </script>
</head>
<body>
  <div class="mermaid">
flowchart LR
    subgraph PrimaryActors [" "]
        Customer["👤 Customer"]
        Cashier["💼 Cashier"]
    end

    subgraph SystemBoundary ["Premvati Restaurant Management System"]
        UC_Reg(["Register & Verify OTP"])
        UC_Login(["Login to System"])
        UC_Browse(["Browse Sattvic & Farali Menu"])
        UC_Order(["Place Food Order"])
        UC_MealSlot(["Verify Meal Slot Hours"])
        UC_Pay(["Process Payment"])
        UC_Coupon(["Apply Promo Coupon"])
        UC_Append(["Append Items to Seated Order"])
        UC_Track(["Track Live KDS Order Status"])
        UC_Table(["Book Dining Table"])
        UC_WalkIn(["Punch Walk-In POS Order"])
        UC_Vacate(["1-Click Vacate Table"])
        UC_Farali(["Toggle Daily Fasting Switch"])
        UC_Shift(["Perform Shift Counter Balancing"])
        UC_KDS(["View FIFO KDS Ticket Queue"])
        UC_Status(["Advance Order Status"])
        UC_86(["Toggle 86 Out-of-Stock List"])
        UC_Branch(["Manage Multi-Branch Outlets"])
        UC_Staff(["Provision Staff Accounts"])
        UC_Ban(["Moderate & Ban Abusive Users"])
        UC_Reports(["Generate Sales & GST Reports"])
        UC_Logout(["Logout"])
    end

    subgraph StaffActors [" "]
        Chef["👨‍🍳 Chef (Kitchen)"]
        Admin["🛡️ Super Admin"]
        Bank["💳 Payment Gateway"]
    end

    %% Customer Connections
    Customer --> UC_Reg
    Customer --> UC_Login
    Customer --> UC_Browse
    Customer --> UC_Order
    Customer --> UC_Track
    Customer --> UC_Table
    Customer --> UC_Logout

    %% Cashier Connections
    Cashier --> UC_Login
    Cashier --> UC_WalkIn
    Cashier --> UC_Vacate
    Cashier --> UC_Farali
    Cashier --> UC_Shift
    Cashier --> UC_Logout

    %% Chef Connections
    Chef --> UC_Login
    Chef --> UC_KDS
    Chef --> UC_Status
    Chef --> UC_86
    Chef --> UC_Logout

    %% Admin Connections
    Admin --> UC_Login
    Admin --> UC_Farali
    Admin --> UC_Branch
    Admin --> UC_Staff
    Admin --> UC_Ban
    Admin --> UC_Reports
    Admin --> UC_Logout

    %% Includes & Extends
    UC_Order -.->|&lt;&lt;include&gt;&gt;| UC_MealSlot
    UC_Order -.->|&lt;&lt;include&gt;&gt;| UC_Pay
    UC_WalkIn -.->|&lt;&lt;include&gt;&gt;| UC_Pay
    UC_Coupon -.->|&lt;&lt;extend&gt;&gt;| UC_Pay
    UC_Append -.->|&lt;&lt;extend&gt;&gt;| UC_Order
    UC_Pay --> Bank
  </div>
</body>
</html>`;

fs.writeFileSync('D:/Premvati/test_mermaid.html', html, 'utf8');
console.log('Written test_mermaid.html');
