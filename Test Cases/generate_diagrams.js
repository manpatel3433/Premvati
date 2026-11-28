const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const DIAGRAMS_DIR = path.join(__dirname, 'diagrams');
if (!fs.existsSync(DIAGRAMS_DIR)) {
  fs.mkdirSync(DIAGRAMS_DIR, { recursive: true });
}

// Helper to render HTML/SVG to PNG using Chrome headless
function renderSvgToPng(htmlContent, pngPath, width = 1000, height = 1300) {
  const tempHtml = pngPath.replace('.png', '.html');
  fs.writeFileSync(tempHtml, htmlContent, 'utf8');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const res = spawnSync(chromePath, [
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    `--screenshot=${pngPath}`,
    `--window-size=${width},${height}`,
    `file:///${tempHtml.replace(/\\/g, '/')}`
  ]);

  if (res.error) {
    console.error(`Error rendering ${pngPath}:`, res.error);
  } else {
    console.log(`Rendered: ${path.basename(pngPath)} (${fs.statSync(pngPath).size} bytes)`);
  }
}

// ============================================================================
// 1. CLASS DIAGRAM (UML)
// ============================================================================
function generateClassDiagram() {
  const width = 1000;
  const height = 1350;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { margin: 0; padding: 20px; background: #ffffff; font-family: 'Segoe UI', Arial, sans-serif; }
    svg { display: block; margin: 0 auto; background: #ffffff; }
    .box { fill: #ffffff; stroke: #000000; stroke-width: 1.5; }
    .header-box { fill: #ffffff; stroke: #000000; stroke-width: 1.5; font-weight: bold; }
    .title { font-size: 15px; font-weight: bold; text-anchor: middle; fill: #000000; }
    .attr { font-size: 11px; fill: #000000; font-family: 'Segoe UI', Consolas, monospace; }
    .method { font-size: 11px; fill: #000000; font-family: 'Segoe UI', Consolas, monospace; }
    .line { stroke: #000000; stroke-width: 1.5; fill: none; }
    .dashed-line { stroke: #000000; stroke-width: 1.5; stroke-dasharray: 4,4; fill: none; }
    .badge { font-size: 13px; font-weight: bold; fill: #000000; }
    .mult { font-size: 11px; font-weight: bold; fill: #000000; }
  </style>
</head>
<body>
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Inheritance Arrow -->
      <marker id="inherit" markerWidth="14" markerHeight="14" refX="14" refY="7" orient="auto">
        <polygon points="0 0, 14 7, 0 14" fill="#ffffff" stroke="#000000" stroke-width="1.5"/>
      </marker>
      <!-- Association Arrow -->
      <marker id="arrow" markerWidth="10" markerHeight="10" refX="10" refY="5" orient="auto">
        <polygon points="0 0, 10 5, 0 10" fill="#000000"/>
      </marker>
      <!-- Composition Diamond -->
      <marker id="comp" markerWidth="14" markerHeight="14" refX="7" refY="7" orient="auto">
        <polygon points="0 7, 7 0, 14 7, 7 14" fill="#000000" stroke="#000000" stroke-width="1.5"/>
      </marker>
      <!-- Aggregation Diamond -->
      <marker id="aggr" markerWidth="14" markerHeight="14" refX="7" refY="7" orient="auto">
        <polygon points="0 7, 7 0, 14 7, 7 14" fill="#ffffff" stroke="#000000" stroke-width="1.5"/>
      </marker>
    </defs>

    <!-- Outer Frame -->
    <rect x="15" y="15" width="970" height="1320" fill="none" stroke="#000000" stroke-width="1.5"/>
    
    <!-- Top-Left Dog-ear Badge -->
    <path d="M 15 15 L 115 15 L 115 45 L 90 55 L 15 55 Z" fill="#f8fafc" stroke="#000000" stroke-width="1.5"/>
    <text x="25" y="38" class="badge">Class Diagram</text>

    <!-- ==================== USER (SUPERCLASS) ==================== -->
    <g transform="translate(370, 45)">
      <rect x="0" y="0" width="260" height="175" class="box"/>
      <rect x="0" y="0" width="260" height="30" class="header-box"/>
      <text x="130" y="20" class="title">User</text>
      <line x1="0" y1="30" x2="260" y2="30" stroke="#000000" stroke-width="1.5"/>
      <!-- Attributes -->
      <text x="12" y="48" class="attr">- userId : ObjectId</text>
      <text x="12" y="64" class="attr">- fullName : String</text>
      <text x="12" y="80" class="attr">- email : String</text>
      <text x="12" y="96" class="attr">- mobileNo : String</text>
      <text x="12" y="112" class="attr">- passwordHash : String</text>
      <text x="12" y="128" class="attr">- role : String</text>
      <line x1="0" y1="136" x2="260" y2="136" stroke="#000000" stroke-width="1.5"/>
      <!-- Methods -->
      <text x="12" y="152" class="method">+ register()</text>
      <text x="12" y="166" class="method">+ login() / logout() / updateProfile()</text>
    </g>

    <!-- Generalization Connector Lines -->
    <line x1="500" y1="220" x2="500" y2="260" class="line"/>
    <line x1="220" y1="260" x2="780" y2="260" class="line"/>
    <!-- Down to Admin -->
    <line x1="220" y1="260" x2="220" y2="300" class="line" marker-start="url(#aggr)"/>
    <!-- Down to Customer -->
    <line x1="780" y1="260" x2="780" y2="300" class="line" marker-start="url(#aggr)"/>

    <!-- ==================== ADMIN (SUBCLASS) ==================== -->
    <g transform="translate(90, 300)">
      <rect x="0" y="0" width="260" height="195" class="box"/>
      <rect x="0" y="0" width="260" height="30" class="header-box"/>
      <text x="130" y="20" class="title">Admin</text>
      <line x1="0" y1="30" x2="260" y2="30" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="50" class="attr">- adminId : ObjectId</text>
      <text x="12" y="68" class="attr">- branchAccess : List&lt;ObjectId&gt;</text>
      <line x1="0" y1="78" x2="260" y2="78" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="98" class="method">+ manageBranches()</text>
      <text x="12" y="116" class="method">+ manageMenuDishes()</text>
      <text x="12" y="134" class="method">+ setMealCutoffTimes()</text>
      <text x="12" y="152" class="method">+ viewLiveKDSQueue()</text>
      <text x="12" y="170" class="method">+ generateSalesReport()</text>
      <text x="12" y="188" class="method">+ viewAllOrders()</text>
    </g>

    <!-- ==================== CUSTOMER (SUBCLASS) ==================== -->
    <g transform="translate(650, 300)">
      <rect x="0" y="0" width="260" height="195" class="box"/>
      <rect x="0" y="0" width="260" height="30" class="header-box"/>
      <text x="130" y="20" class="title">Customer</text>
      <line x1="0" y1="30" x2="260" y2="30" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="50" class="attr">- customerId : ObjectId</text>
      <text x="12" y="68" class="attr">- loyaltyPoints : int</text>
      <line x1="0" y1="78" x2="260" y2="78" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="98" class="method">+ browseSattvicMenu()</text>
      <text x="12" y="116" class="method">+ filterFaraliFastingItems()</text>
      <text x="12" y="134" class="method">+ addItemsToCart()</text>
      <text x="12" y="152" class="method">+ placeFoodOrder()</text>
      <text x="12" y="170" class="method">+ makeUPIPayment()</text>
      <text x="12" y="188" class="method">+ postFoodReview()</text>
    </g>

    <!-- Connect Admin to Payment (dotted link as per ref) -->
    <path d="M 90 400 L 50 400 L 50 590 L 90 590" class="line"/>

    <!-- ==================== PAYMENT ==================== -->
    <g transform="translate(90, 540)">
      <rect x="0" y="0" width="240" height="160" class="box"/>
      <rect x="0" y="0" width="240" height="30" class="header-box"/>
      <text x="120" y="20" class="title">Payment</text>
      <line x1="0" y1="30" x2="240" y2="30" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="48" class="attr">- paymentId : ObjectId</text>
      <text x="12" y="65" class="attr">- paymentDate : Date</text>
      <text x="12" y="82" class="attr">- amount : double</text>
      <text x="12" y="99" class="attr">- paymentMethod : String</text>
      <text x="12" y="116" class="attr">- paymentStatus : String</text>
      <line x1="0" y1="124" x2="240" y2="124" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="142" class="method">+ processUPIQR()</text>
      <text x="12" y="155" class="method">+ verifyPaymentStatus()</text>
    </g>

    <!-- Connector: Payment to Invoice (Diamond Composition) -->
    <line x1="330" y1="620" x2="410" y2="670" class="line" marker-start="url(#comp)"/>

    <!-- ==================== INVOICE ==================== -->
    <g transform="translate(410, 640)">
      <rect x="0" y="0" width="200" height="165" class="box"/>
      <rect x="0" y="0" width="200" height="30" class="header-box"/>
      <text x="100" y="20" class="title">Invoice</text>
      <line x1="0" y1="30" x2="200" y2="30" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="48" class="attr">- invoiceNo : String</text>
      <text x="12" y="66" class="attr">- invoiceDate : Date</text>
      <text x="12" y="84" class="attr">- taxGST : double</text>
      <text x="12" y="102" class="attr">- totalAmount : double</text>
      <line x1="0" y1="110" x2="200" y2="110" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="128" class="method">+ generateInvoice()</text>
      <text x="12" y="144" class="method">+ downloadPDF()</text>
      <text x="12" y="160" class="method">+ downloadExcel()</text>
    </g>

    <!-- Connector: Customer to Order -->
    <line x1="780" y1="495" x2="780" y2="540" class="line" marker-end="url(#comp)"/>
    <text x="790" y="525" class="mult">1..*</text>

    <!-- ==================== ORDER ==================== -->
    <g transform="translate(650, 540)">
      <rect x="0" y="0" width="260" height="195" class="box"/>
      <rect x="0" y="0" width="260" height="30" class="header-box"/>
      <text x="130" y="20" class="title">Order</text>
      <line x1="0" y1="30" x2="260" y2="30" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="48" class="attr">- orderId : ObjectId</text>
      <text x="12" y="65" class="attr">- tokenNumber : int</text>
      <text x="12" y="82" class="attr">- orderDate : Date</text>
      <text x="12" y="99" class="attr">- orderType : String</text>
      <text x="12" y="116" class="attr">- totalAmount : double</text>
      <text x="12" y="133" class="attr">- orderStatus : String</text>
      <line x1="0" y1="140" x2="260" y2="140" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="158" class="method">+ createOrder()</text>
      <text x="12" y="174" class="method">+ updateOrderStatus()</text>
      <text x="12" y="190" class="method">+ cancelOrder() / viewOrder()</text>
    </g>

    <!-- Connector: Order to Invoice -->
    <line x1="650" y1="670" x2="610" y2="670" class="line" marker-start="url(#comp)"/>

    <!-- ==================== REPORT (ADMIN) ==================== -->
    <g transform="translate(90, 770)">
      <rect x="0" y="0" width="240" height="150" class="box"/>
      <rect x="0" y="0" width="240" height="30" class="header-box"/>
      <text x="120" y="20" class="title">Report</text>
      <line x1="0" y1="30" x2="240" y2="30" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="48" class="attr">- reportId : ObjectId</text>
      <text x="12" y="66" class="attr">- reportType : String</text>
      <text x="12" y="84" class="attr">- generatedDate : Date</text>
      <line x1="0" y1="92" x2="240" y2="92" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="112" class="method">+ generateSalesReport()</text>
      <text x="12" y="128" class="method">+ exportPDF()</text>
      <text x="12" y="144" class="method">+ exportExcel()</text>
    </g>

    <!-- Connector Admin to Report -->
    <path d="M 90 450 L 50 450 L 50 830 L 90 830" class="line"/>

    <!-- ==================== MENU ITEM (REPLACES COTTAGE) ==================== -->
    <g transform="translate(650, 800)">
      <rect x="0" y="0" width="260" height="200" class="box"/>
      <rect x="0" y="0" width="260" height="30" class="header-box"/>
      <text x="130" y="20" class="title">MenuItem</text>
      <line x1="0" y1="30" x2="260" y2="30" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="48" class="attr">- itemId : ObjectId</text>
      <text x="12" y="65" class="attr">- itemName : String</text>
      <text x="12" y="82" class="attr">- category : String</text>
      <text x="12" y="99" class="attr">- price : double</text>
      <text x="12" y="116" class="attr">- isSattvic / isFarali : boolean</text>
      <text x="12" y="133" class="attr">- isAvailable : boolean</text>
      <line x1="0" y1="140" x2="260" y2="140" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="158" class="method">+ addDish()</text>
      <text x="12" y="174" class="method">+ editPrice() / removeDish()</text>
      <text x="12" y="190" class="method">+ toggleAvailability()</text>
    </g>

    <!-- Connector Order to MenuItem -->
    <line x1="780" y1="735" x2="780" y2="800" class="line" marker-start="url(#comp)"/>
    <text x="790" y="770" class="mult">1..*</text>

    <!-- ==================== REVIEW ==================== -->
    <g transform="translate(380, 880)">
      <rect x="0" y="0" width="200" height="135" class="box"/>
      <rect x="0" y="0" width="200" height="30" class="header-box"/>
      <text x="100" y="20" class="title">Review</text>
      <line x1="0" y1="30" x2="200" y2="30" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="48" class="attr">- reviewId : ObjectId</text>
      <text x="12" y="66" class="attr">- rating : int</text>
      <text x="12" y="84" class="attr">- comments : String</text>
      <line x1="0" y1="92" x2="200" y2="92" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="112" class="method">+ addReview()</text>
      <text x="12" y="128" class="method">+ viewReview()</text>
    </g>

    <!-- Connector: MenuItem to Review -->
    <line x1="650" y1="930" x2="580" y2="930" class="line"/>
    <text x="635" y="920" class="mult">*</text>

    <!-- ==================== KITCHEN DISPLAY SYSTEM (KDS) ==================== -->
    <g transform="translate(90, 990)">
      <rect x="0" y="0" width="240" height="150" class="box"/>
      <rect x="0" y="0" width="240" height="30" class="header-box"/>
      <text x="120" y="20" class="title">KitchenDisplay (KDS)</text>
      <line x1="0" y1="30" x2="240" y2="30" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="48" class="attr">- queueId : ObjectId</text>
      <text x="12" y="66" class="attr">- activeOrders : int</text>
      <text x="12" y="84" class="attr">- avgPrepMinutes : int</text>
      <line x1="0" y1="92" x2="240" y2="92" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="112" class="method">+ displayFIFOOrders()</text>
      <text x="12" y="128" class="method">+ markOrderReady()</text>
      <text x="12" y="144" class="method">+ notifyCustomerToken()</text>
    </g>

    <!-- Connector: Order to KDS -->
    <path d="M 650 710 L 350 710 L 350 1060 L 330 1060" class="line" marker-start="url(#aggr)"/>

    <!-- ==================== BRANCH ==================== -->
    <g transform="translate(650, 1060)">
      <rect x="0" y="0" width="260" height="150" class="box"/>
      <rect x="0" y="0" width="260" height="30" class="header-box"/>
      <text x="130" y="20" class="title">Branch</text>
      <line x1="0" y1="30" x2="260" y2="30" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="48" class="attr">- branchId : ObjectId</text>
      <text x="12" y="66" class="attr">- branchName : String</text>
      <text x="12" y="84" class="attr">- location : String</text>
      <line x1="0" y1="92" x2="260" y2="92" stroke="#000000" stroke-width="1.5"/>
      <text x="12" y="112" class="method">+ updateBranchDetails()</text>
      <text x="12" y="128" class="method">+ getMenuCatalog()</text>
      <text x="12" y="144" class="method">+ toggleLunchDinnerSlot()</text>
    </g>

    <!-- Connector MenuItem to Branch -->
    <line x1="780" y1="1000" x2="780" y2="1060" class="line" marker-start="url(#aggr)"/>

  </svg>
</body>
</html>`;

  renderSvgToPng(html, path.join(DIAGRAMS_DIR, 'class_diagram.png'), width, height);
}

// ============================================================================
// 2. USE CASE DIAGRAM
// ============================================================================
function generateUseCaseDiagram() {
  const width = 1000;
  const height = 1200;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { margin: 0; padding: 20px; background: #ffffff; font-family: 'Segoe UI', Arial, sans-serif; }
    svg { display: block; margin: 0 auto; background: #ffffff; }
    .box { fill: #ffffff; stroke: #000000; stroke-width: 2; }
    .boundary { fill: #ffffff; stroke: #000000; stroke-width: 1.5; }
    .oval { fill: #ffffff; stroke: #000000; stroke-width: 1.5; }
    .usecase-text { font-size: 15px; font-weight: 600; text-anchor: middle; fill: #000000; }
    .actor-name { font-size: 16px; font-weight: bold; text-anchor: middle; fill: #000000; }
    .assoc-line { stroke: #000000; stroke-width: 1.5; fill: none; }
    .legend-box { fill: #ffffff; stroke: #000000; stroke-width: 1.2; rx: 6; ry: 6; }
    .legend-title { font-size: 14px; font-weight: bold; text-anchor: middle; fill: #000000; }
    .legend-text { font-size: 13px; fill: #000000; }
  </style>
</head>
<body>
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Arrow Marker -->
      <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto">
        <polygon points="0 0, 8 4, 0 8" fill="#000000"/>
      </marker>
    </defs>

    <!-- System Boundary Rectangle -->
    <rect x="220" y="30" width="560" height="1120" class="boundary"/>
    <text x="500" y="60" text-anchor="middle" font-size="16" font-weight="bold" fill="#000000">Premvati Restaurant Management System</text>

    <!-- ==================== LEFT ACTOR: USER / CUSTOMER ==================== -->
    <g transform="translate(110, 480)">
      <!-- Head -->
      <circle cx="0" cy="-60" r="22" fill="#ffffff" stroke="#000000" stroke-width="2"/>
      <!-- Body -->
      <line x1="0" y1="-38" x2="0" y2="35" stroke="#000000" stroke-width="2"/>
      <!-- Arms -->
      <line x1="-35" y1="-10" x2="35" y2="-10" stroke="#000000" stroke-width="2"/>
      <!-- Left Leg -->
      <line x1="0" y1="35" x2="-28" y2="105" stroke="#000000" stroke-width="2"/>
      <!-- Right Leg -->
      <line x1="0" y1="35" x2="28" y2="105" stroke="#000000" stroke-width="2"/>
      <text x="0" y="130" class="actor-name">User / Customer</text>
    </g>

    <!-- ==================== RIGHT ACTOR: ADMIN ==================== -->
    <g transform="translate(890, 480)">
      <!-- Head -->
      <circle cx="0" cy="-60" r="22" fill="#ffffff" stroke="#000000" stroke-width="2"/>
      <!-- Body -->
      <line x1="0" y1="-38" x2="0" y2="35" stroke="#000000" stroke-width="2"/>
      <!-- Arms -->
      <line x1="-35" y1="-10" x2="35" y2="-10" stroke="#000000" stroke-width="2"/>
      <!-- Left Leg -->
      <line x1="0" y1="35" x2="-28" y2="105" stroke="#000000" stroke-width="2"/>
      <!-- Right Leg -->
      <line x1="0" y1="35" x2="28" y2="105" stroke="#000000" stroke-width="2"/>
      <text x="0" y="130" class="actor-name">Admin</text>
    </g>

    <!-- ==================== USE CASES (OVALS) ==================== -->
    <!-- 1. Registration -->
    <g transform="translate(500, 120)">
      <ellipse cx="0" cy="0" rx="130" ry="32" class="oval"/>
      <text x="0" y="6" class="usecase-text">Registration</text>
    </g>

    <!-- 2. Login -->
    <g transform="translate(500, 230)">
      <ellipse cx="0" cy="0" rx="130" ry="32" class="oval"/>
      <text x="0" y="6" class="usecase-text">Login</text>
    </g>

    <!-- 3. Select Food Items (Farali/Sattvic) -->
    <g transform="translate(500, 350)">
      <ellipse cx="0" cy="0" rx="150" ry="34" class="oval"/>
      <text x="0" y="6" class="usecase-text">Select Food Items</text>
    </g>

    <!-- 4. Make Payments (UPI QR / Cash) -->
    <g transform="translate(500, 470)">
      <ellipse cx="0" cy="0" rx="140" ry="32" class="oval"/>
      <text x="0" y="6" class="usecase-text">Make Payments</text>
    </g>

    <!-- 5. Generate Reports -->
    <g transform="translate(500, 590)">
      <ellipse cx="0" cy="0" rx="140" ry="32" class="oval"/>
      <text x="0" y="6" class="usecase-text">Generate Reports</text>
    </g>

    <!-- 6. Manage Menu & Items -->
    <g transform="translate(500, 710)">
      <ellipse cx="0" cy="0" rx="150" ry="34" class="oval"/>
      <text x="0" y="6" class="usecase-text">Manage Menu & Items</text>
    </g>

    <!-- 7. Live KDS Order Tracking -->
    <g transform="translate(500, 830)">
      <ellipse cx="0" cy="0" rx="150" ry="34" class="oval"/>
      <text x="0" y="6" class="usecase-text">Live KDS Order Tracking</text>
    </g>

    <!-- 8. Staff & Branch Management -->
    <g transform="translate(500, 950)">
      <ellipse cx="0" cy="0" rx="160" ry="34" class="oval"/>
      <text x="0" y="6" class="usecase-text">Staff & Branch Control</text>
    </g>

    <!-- 9. Logout -->
    <g transform="translate(500, 1070)">
      <ellipse cx="0" cy="0" rx="130" ry="32" class="oval"/>
      <text x="0" y="6" class="usecase-text">Logout</text>
    </g>

    <!-- ==================== ASSOCIATIONS FROM USER ==================== -->
    <!-- User -> Registration -->
    <line x1="140" y1="460" x2="380" y2="135" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- User -> Login -->
    <line x1="140" y1="470" x2="380" y2="235" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- User -> Select Food Items -->
    <line x1="145" y1="480" x2="360" y2="350" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- User -> Make Payments -->
    <line x1="145" y1="490" x2="365" y2="470" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- User -> Live KDS Order Tracking -->
    <line x1="145" y1="510" x2="360" y2="825" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- User -> Logout -->
    <line x1="140" y1="530" x2="380" y2="1055" class="assoc-line" marker-end="url(#arrow)"/>

    <!-- ==================== ASSOCIATIONS FROM ADMIN ==================== -->
    <!-- Admin -> Login -->
    <line x1="860" y1="470" x2="620" y2="235" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Select Food Items (POS) -->
    <line x1="855" y1="480" x2="640" y2="350" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Make Payments -->
    <line x1="855" y1="490" x2="635" y2="470" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Generate Reports -->
    <line x1="855" y1="500" x2="635" y2="590" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Manage Menu & Items -->
    <line x1="855" y1="510" x2="640" y2="710" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Staff & Branch Control -->
    <line x1="855" y1="520" x2="650" y2="945" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Logout -->
    <line x1="860" y1="530" x2="620" y2="1055" class="assoc-line" marker-end="url(#arrow)"/>

    <!-- ==================== LEGEND BOX ==================== -->
    <g transform="translate(30, 960)">
      <rect x="0" y="0" width="160" height="180" class="legend-box"/>
      <text x="80" y="25" class="legend-title">Legend</text>
      <!-- Actor Icon -->
      <g transform="translate(35, 60)">
        <circle cx="0" cy="-12" r="7" fill="#ffffff" stroke="#000000" stroke-width="1.5"/>
        <line x1="0" y1="-5" x2="0" y2="14" stroke="#000000" stroke-width="1.5"/>
        <line x1="-10" y1="2" x2="10" y2="2" stroke="#000000" stroke-width="1.5"/>
        <line x1="0" y1="14" x2="-8" y2="26" stroke="#000000" stroke-width="1.5"/>
        <line x1="0" y1="14" x2="8" y2="26" stroke="#000000" stroke-width="1.5"/>
      </g>
      <text x="65" y="65" class="legend-text">Actor</text>

      <!-- Use Case Icon -->
      <ellipse cx="35" cy="115" rx="18" ry="10" class="oval"/>
      <text x="65" y="119" class="legend-text">Use Case</text>

      <!-- Association Icon -->
      <line x1="20" y1="155" x2="50" y2="155" class="assoc-line" marker-end="url(#arrow)"/>
      <text x="65" y="159" class="legend-text">Association</text>
    </g>

  </svg>
</body>
</html>`;

  renderSvgToPng(html, path.join(DIAGRAMS_DIR, 'use_case_diagram.png'), width, height);
}

// ============================================================================
// 3. ACTIVITY DIAGRAM - USER
// ============================================================================
function generateActivityUser() {
  const width = 1000;
  const height = 1350;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { margin: 0; padding: 20px; background: #ffffff; font-family: 'Segoe UI', Arial, sans-serif; }
    svg { display: block; margin: 0 auto; background: #ffffff; }
    .action-box { fill: #ffffff; stroke: #000000; stroke-width: 1.5; rx: 8; ry: 8; }
    .action-text { font-size: 13px; font-weight: 600; text-anchor: middle; fill: #000000; }
    .diamond { fill: #fff3cd; stroke: #d48806; stroke-width: 1.5; }
    .diamond-text { font-size: 12px; font-weight: bold; text-anchor: middle; fill: #000000; }
    .flow-line { stroke: #d32f2f; stroke-width: 2; fill: none; }
    .sync-bar { fill: #d32f2f; }
    .condition-text { font-size: 11px; fill: #000000; font-style: italic; }
  </style>
</head>
<body>
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Red Arrow Marker -->
      <marker id="redArrow" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
        <polygon points="0 0, 7 3.5, 0 7" fill="#d32f2f"/>
      </marker>
    </defs>

    <!-- Start Node -->
    <circle cx="500" cy="30" r="14" fill="#000000"/>

    <!-- Arrow to Login -->
    <line x1="500" y1="44" x2="500" y2="70" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- Login Box -->
    <rect x="440" y="70" width="120" height="40" class="action-box"/>
    <text x="500" y="95" class="action-text">Login</text>

    <!-- Arrow to Validation -->
    <line x1="500" y1="110" x2="500" y2="140" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- Decision Diamond: Login Validation -->
    <polygon points="500 140, 570 170, 500 200, 430 170" class="diamond"/>
    <text x="500" y="174" class="diamond-text">Login Validation</text>

    <!-- Invalid Loop Back to Login -->
    <line x1="570" y1="170" x2="620" y2="170" class="flow-line"/>
    <line x1="620" y1="170" x2="620" y2="90" class="flow-line"/>
    <line x1="620" y1="90" x2="560" y2="90" class="flow-line" marker-end="url(#redArrow)"/>
    <text x="580" y="160" class="condition-text">Invalid</text>

    <!-- Valid Arrow down to Fork Bar -->
    <line x1="500" y1="200" x2="500" y2="240" class="flow-line" marker-end="url(#redArrow)"/>
    <text x="508" y="222" class="condition-text">Valid</text>

    <!-- Top Synchronization / Fork Bar -->
    <rect x="50" y="240" width="900" height="6" class="sync-bar"/>
    <rect x="440" y="235" width="120" height="16" fill="#ffffff" stroke="#d32f2f" stroke-width="1" rx="3"/>
    <text x="500" y="247" font-size="10" font-weight="bold" fill="#000000" text-anchor="middle">Customer Action</text>

    <!-- ==================== LANE 1: PROFILE ==================== -->
    <line x1="120" y1="246" x2="120" y2="280" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="65" y="280" width="110" height="36" class="action-box"/>
    <text x="120" y="303" class="action-text">Edit Profile</text>

    <line x1="120" y1="316" x2="120" y2="340" class="flow-line"/>
    <line x1="60" y1="340" x2="180" y2="340" class="flow-line"/>
    <line x1="60" y1="340" x2="60" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="180" y1="340" x2="180" y2="370" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="15" y="370" width="90" height="42" class="action-box"/>
    <text x="60" y="396" font-size="11" font-weight="600" text-anchor="middle">Edit Name</text>

    <rect x="135" y="370" width="90" height="42" class="action-box"/>
    <text x="180" y="396" font-size="11" font-weight="600" text-anchor="middle">Edit Mobile/Email</text>

    <line x1="60" y1="412" x2="60" y2="445" class="flow-line"/>
    <line x1="180" y1="412" x2="180" y2="445" class="flow-line"/>
    <line x1="60" y1="445" x2="180" y2="445" class="flow-line"/>
    <line x1="120" y1="445" x2="120" y2="475" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="65" y="475" width="110" height="38" class="action-box"/>
    <text x="120" y="499" class="action-text">Change Password</text>

    <line x1="120" y1="513" x2="120" y2="1140" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== LANE 2: ORDER & BILLING ==================== -->
    <line x1="310" y1="246" x2="310" y2="280" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="245" y="280" width="130" height="36" class="action-box"/>
    <text x="310" y="303" class="action-text">Select Branch / Slot</text>

    <line x1="310" y1="316" x2="310" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="245" y="370" width="130" height="36" class="action-box"/>
    <text x="310" y="393" class="action-text">Select Food Items</text>

    <line x1="310" y1="406" x2="310" y2="460" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="250" y="460" width="120" height="36" class="action-box"/>
    <text x="310" y="483" class="action-text">Generate Bill</text>

    <line x1="310" y1="496" x2="310" y2="525" class="flow-line"/>
    <line x1="250" y1="525" x2="370" y2="525" class="flow-line"/>
    <line x1="250" y1="525" x2="250" y2="550" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="370" y1="525" x2="370" y2="550" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="200" y="550" width="100" height="42" class="action-box"/>
    <text x="250" y="570" font-size="10" font-weight="600" text-anchor="middle">Payment By</text>
    <text x="250" y="584" font-size="10" font-weight="600" text-anchor="middle">UPI / QR</text>

    <rect x="320" y="550" width="100" height="42" class="action-box"/>
    <text x="370" y="570" font-size="10" font-weight="600" text-anchor="middle">Payment By</text>
    <text x="370" y="584" font-size="10" font-weight="600" text-anchor="middle">Cash / POS</text>

    <line x1="250" y1="592" x2="250" y2="620" class="flow-line"/>
    <line x1="370" y1="592" x2="370" y2="620" class="flow-line"/>
    <line x1="250" y1="620" x2="370" y2="620" class="flow-line"/>
    <line x1="310" y1="620" x2="310" y2="650" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="250" y="650" width="120" height="36" class="action-box"/>
    <text x="310" y="673" class="action-text">Generate Invoice</text>

    <line x1="310" y1="686" x2="310" y2="730" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="250" y="730" width="120" height="36" class="action-box"/>
    <text x="310" y="753" class="action-text">Send SMS / Token</text>

    <line x1="310" y1="766" x2="310" y2="1140" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== LANE 3: REVIEWS ==================== -->
    <line x1="510" y1="246" x2="510" y2="280" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="460" y="280" width="100" height="36" class="action-box"/>
    <text x="510" y="303" class="action-text">Reviews</text>

    <line x1="510" y1="316" x2="510" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="455" y="370" width="110" height="36" class="action-box"/>
    <text x="510" y="393" class="action-text">View Reviews</text>

    <line x1="510" y1="406" x2="510" y2="460" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="455" y="460" width="110" height="36" class="action-box"/>
    <text x="510" y="483" class="action-text">Post Reviews</text>

    <line x1="510" y1="496" x2="510" y2="1140" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== LANE 4: INVOICE DOWNLOAD ==================== -->
    <line x1="700" y1="246" x2="700" y2="280" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="650" y="280" width="100" height="36" class="action-box"/>
    <text x="700" y="303" class="action-text">Invoice</text>

    <line x1="700" y1="316" x2="700" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="640" y="370" width="120" height="36" class="action-box"/>
    <text x="700" y="393" class="action-text">Generate Invoice</text>

    <line x1="700" y1="406" x2="700" y2="435" class="flow-line"/>
    <line x1="645" y1="435" x2="755" y2="435" class="flow-line"/>
    <line x1="645" y1="435" x2="645" y2="460" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="755" y1="435" x2="755" y2="460" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="605" y="460" width="80" height="38" class="action-box"/>
    <text x="645" y="484" class="action-text">Excel File</text>

    <rect x="715" y="460" width="80" height="38" class="action-box"/>
    <text x="755" y="484" class="action-text">PDF File</text>

    <line x1="645" y1="498" x2="645" y2="525" class="flow-line"/>
    <line x1="755" y1="498" x2="755" y2="525" class="flow-line"/>
    <line x1="645" y1="525" x2="755" y2="525" class="flow-line"/>
    <line x1="700" y1="525" x2="700" y2="550" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="650" y="550" width="100" height="36" class="action-box"/>
    <text x="700" y="573" class="action-text">Download</text>

    <line x1="700" y1="586" x2="700" y2="1140" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== LANE 5: LIVE ORDER TRACKING ==================== -->
    <line x1="880" y1="246" x2="880" y2="280" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="830" y="280" width="100" height="36" class="action-box"/>
    <text x="880" y="303" class="action-text">Order Track</text>

    <line x1="880" y1="316" x2="880" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="825" y="370" width="110" height="36" class="action-box"/>
    <text x="880" y="393" class="action-text">View KDS Queue</text>

    <line x1="880" y1="406" x2="880" y2="460" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="825" y="460" width="110" height="36" class="action-box"/>
    <text x="880" y="483" class="action-text">Token Call</text>

    <line x1="880" y1="496" x2="880" y2="525" class="flow-line"/>
    <line x1="825" y1="525" x2="935" y2="525" class="flow-line"/>
    <line x1="825" y1="525" x2="825" y2="550" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="935" y1="525" x2="935" y2="550" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="785" y="550" width="80" height="38" class="action-box"/>
    <text x="825" y="574" font-size="10" font-weight="600" text-anchor="middle">Dine-In Table</text>

    <rect x="895" y="550" width="80" height="38" class="action-box"/>
    <text x="935" y="574" font-size="10" font-weight="600" text-anchor="middle">Counter Pickup</text>

    <line x1="825" y1="588" x2="825" y2="620" class="flow-line"/>
    <line x1="935" y1="588" x2="935" y2="620" class="flow-line"/>
    <line x1="825" y1="620" x2="935" y2="620" class="flow-line"/>
    <line x1="880" y1="620" x2="880" y2="650" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="830" y="650" width="100" height="36" class="action-box"/>
    <text x="880" y="673" class="action-text">Save Changes</text>

    <line x1="880" y1="686" x2="880" y2="730" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="830" y="730" width="100" height="36" class="action-box"/>
    <text x="880" y="753" class="action-text">Cancel Order</text>

    <line x1="880" y1="766" x2="880" y2="1140" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== BOTTOM JOIN BAR ==================== -->
    <rect x="50" y="1140" width="900" height="6" class="sync-bar"/>

    <!-- Arrow down to Exit -->
    <line x1="500" y1="1146" x2="500" y2="1180" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="450" y="1180" width="100" height="36" class="action-box"/>
    <text x="500" y="1203" class="action-text">Exit</text>

    <!-- Arrow down to Logout -->
    <line x1="500" y1="1216" x2="500" y2="1245" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="450" y="1245" width="100" height="36" class="action-box"/>
    <text x="500" y="1268" class="action-text">Logout</text>

    <!-- Arrow down to End Node -->
    <line x1="500" y1="1281" x2="500" y2="1310" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- Final End Node (Bullseye) -->
    <circle cx="500" cy="1325" r="14" fill="#ffffff" stroke="#000000" stroke-width="2"/>
    <circle cx="500" cy="1325" r="8" fill="#000000"/>

  </svg>
</body>
</html>`;

  renderSvgToPng(html, path.join(DIAGRAMS_DIR, 'activity_user.png'), width, height);
}

// ============================================================================
// 4. ACTIVITY DIAGRAM - ADMIN 1 (OPERATIONS)
// ============================================================================
function generateActivityAdmin1() {
  const width = 1000;
  const height = 1350;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { margin: 0; padding: 20px; background: #ffffff; font-family: 'Segoe UI', Arial, sans-serif; }
    svg { display: block; margin: 0 auto; background: #ffffff; }
    .action-box { fill: #ffffff; stroke: #000000; stroke-width: 1.5; rx: 8; ry: 8; }
    .action-text { font-size: 13px; font-weight: 600; text-anchor: middle; fill: #000000; }
    .diamond { fill: #fff3cd; stroke: #d48806; stroke-width: 1.5; }
    .diamond-text { font-size: 12px; font-weight: bold; text-anchor: middle; fill: #000000; }
    .flow-line { stroke: #d32f2f; stroke-width: 2; fill: none; }
    .sync-bar { fill: #d32f2f; }
    .condition-text { font-size: 11px; fill: #000000; font-style: italic; }
    .boundary { fill: none; stroke: #000000; stroke-width: 1.5; }
  </style>
</head>
<body>
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="redArrow" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
        <polygon points="0 0, 7 3.5, 0 7" fill="#d32f2f"/>
      </marker>
    </defs>

    <!-- Outer Frame -->
    <rect x="15" y="15" width="970" height="1320" class="boundary"/>
    <text x="500" y="38" text-anchor="middle" font-size="13" font-weight="bold">Admin 1 - Operations</text>

    <!-- Start Node -->
    <circle cx="500" cy="65" r="14" fill="#000000"/>

    <!-- Arrow to Login -->
    <line x1="500" y1="79" x2="500" y2="120" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="440" y="120" width="120" height="40" class="action-box"/>
    <text x="500" y="145" class="action-text">Login</text>

    <!-- Arrow to Validation -->
    <line x1="500" y1="160" x2="500" y2="200" class="flow-line" marker-end="url(#redArrow)"/>
    <polygon points="500 200, 570 230, 500 260, 430 230" class="diamond"/>
    <text x="500" y="234" class="diamond-text">Login Validation</text>

    <!-- Invalid Loop Back -->
    <line x1="570" y1="230" x2="630" y2="230" class="flow-line"/>
    <line x1="630" y1="230" x2="630" y2="140" class="flow-line"/>
    <line x1="630" y1="140" x2="560" y2="140" class="flow-line" marker-end="url(#redArrow)"/>
    <text x="590" y="220" class="condition-text">Invalid</text>

    <!-- Valid Flow to Fork Bar -->
    <line x1="500" y1="260" x2="500" y2="310" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- Top Sync Bar -->
    <rect x="80" y="310" width="840" height="6" class="sync-bar"/>

    <!-- ==================== BRANCH 1: ADMIN PROFILE ==================== -->
    <line x1="180" y1="316" x2="180" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="120" y="370" width="120" height="40" class="action-box"/>
    <text x="180" y="395" class="action-text">Admin Profile</text>

    <line x1="180" y1="410" x2="180" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="110" y="480" width="140" height="40" class="action-box"/>
    <text x="180" y="505" class="action-text">Branch & Outlet Info</text>

    <line x1="180" y1="520" x2="180" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== BRANCH 2: ORDER MANAGEMENT ==================== -->
    <line x1="450" y1="316" x2="450" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="370" y="370" width="160" height="40" class="action-box"/>
    <text x="450" y="395" class="action-text">Order Management</text>

    <line x1="450" y1="410" x2="450" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="390" y="480" width="120" height="40" class="action-box"/>
    <text x="450" y="505" class="action-text">Live Orders</text>

    <line x1="450" y1="520" x2="450" y2="590" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="375" y="590" width="150" height="40" class="action-box"/>
    <text x="450" y="615" class="action-text">Cancelled / Void Orders</text>

    <line x1="450" y1="630" x2="450" y2="700" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="390" y="700" width="120" height="40" class="action-box"/>
    <text x="450" y="725" class="action-text">All Orders</text>

    <line x1="450" y1="740" x2="450" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== BRANCH 3: MENU MANAGEMENT ==================== -->
    <line x1="780" y1="316" x2="780" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="700" y="370" width="160" height="40" class="action-box"/>
    <text x="780" y="395" class="action-text">Menu Operations</text>

    <line x1="780" y1="410" x2="780" y2="445" class="flow-line"/>
    <line x1="640" y1="445" x2="920" y2="445" class="flow-line"/>
    <line x1="640" y1="445" x2="640" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="780" y1="445" x2="780" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="920" y1="445" x2="920" y2="480" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="585" y="480" width="110" height="42" class="action-box"/>
    <text x="640" y="505" font-size="11" font-weight="600" text-anchor="middle">Add New Dish</text>

    <rect x="725" y="480" width="110" height="42" class="action-box"/>
    <text x="780" y="505" font-size="11" font-weight="600" text-anchor="middle">Edit Price/Cutoff</text>

    <rect x="865" y="480" width="110" height="42" class="action-box"/>
    <text x="920" y="505" font-size="11" font-weight="600" text-anchor="middle">Tag Farali/Sattvic</text>

    <line x1="640" y1="522" x2="640" y2="560" class="flow-line"/>
    <line x1="780" y1="522" x2="780" y2="560" class="flow-line"/>
    <line x1="920" y1="522" x2="920" y2="560" class="flow-line"/>
    <line x1="640" y1="560" x2="920" y2="560" class="flow-line"/>
    <line x1="780" y1="560" x2="780" y2="600" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="715" y="600" width="130" height="40" class="action-box"/>
    <text x="780" y="625" class="action-text">View Menu Catalog</text>

    <line x1="780" y1="640" x2="780" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== BOTTOM SYNC BAR ==================== -->
    <rect x="80" y="1080" width="840" height="6" class="sync-bar"/>

    <!-- Exit -> Logout -> End -->
    <line x1="500" y1="1086" x2="500" y2="1130" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="450" y="1130" width="100" height="36" class="action-box"/>
    <text x="500" y="1153" class="action-text">Exit</text>

    <line x1="500" y1="1166" x2="500" y2="1205" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="450" y="1205" width="100" height="36" class="action-box"/>
    <text x="500" y="1228" class="action-text">Logout</text>

    <line x1="500" y1="1241" x2="500" y2="1275" class="flow-line" marker-end="url(#redArrow)"/>
    <circle cx="500" cy="1295" r="14" fill="#ffffff" stroke="#000000" stroke-width="2"/>
    <circle cx="500" cy="1295" r="8" fill="#000000"/>

  </svg>
</body>
</html>`;

  renderSvgToPng(html, path.join(DIAGRAMS_DIR, 'activity_admin1.png'), width, height);
}

// ============================================================================
// 5. ACTIVITY DIAGRAM - ADMIN 2 (REPORTS & ANALYTICS)
// ============================================================================
function generateActivityAdmin2() {
  const width = 1000;
  const height = 1350;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { margin: 0; padding: 20px; background: #ffffff; font-family: 'Segoe UI', Arial, sans-serif; }
    svg { display: block; margin: 0 auto; background: #ffffff; }
    .action-box { fill: #ffffff; stroke: #000000; stroke-width: 1.5; rx: 8; ry: 8; }
    .action-text { font-size: 13px; font-weight: 600; text-anchor: middle; fill: #000000; }
    .diamond { fill: #fff3cd; stroke: #d48806; stroke-width: 1.5; }
    .diamond-text { font-size: 12px; font-weight: bold; text-anchor: middle; fill: #000000; }
    .flow-line { stroke: #d32f2f; stroke-width: 2; fill: none; }
    .sync-bar { fill: #d32f2f; }
    .condition-text { font-size: 11px; fill: #000000; font-style: italic; }
    .boundary { fill: none; stroke: #000000; stroke-width: 1.5; }
  </style>
</head>
<body>
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="redArrow" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
        <polygon points="0 0, 7 3.5, 0 7" fill="#d32f2f"/>
      </marker>
    </defs>

    <!-- Outer Frame -->
    <rect x="15" y="15" width="970" height="1320" class="boundary"/>
    <text x="500" y="38" text-anchor="middle" font-size="13" font-weight="bold">Admin 2 - Reports & Analytics</text>

    <!-- Start Node -->
    <circle cx="500" cy="65" r="14" fill="#000000"/>

    <line x1="500" y1="79" x2="500" y2="120" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="440" y="120" width="120" height="40" class="action-box"/>
    <text x="500" y="145" class="action-text">Login</text>

    <line x1="500" y1="160" x2="500" y2="200" class="flow-line" marker-end="url(#redArrow)"/>
    <polygon points="500 200, 570 230, 500 260, 430 230" class="diamond"/>
    <text x="500" y="234" class="diamond-text">Login Validation</text>

    <!-- Invalid Loop Back -->
    <line x1="570" y1="230" x2="630" y2="230" class="flow-line"/>
    <line x1="630" y1="230" x2="630" y2="140" class="flow-line"/>
    <line x1="630" y1="140" x2="560" y2="140" class="flow-line" marker-end="url(#redArrow)"/>
    <text x="590" y="220" class="condition-text">Invalid</text>

    <line x1="500" y1="260" x2="500" y2="310" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- Top Sync Bar -->
    <rect x="100" y="310" width="800" height="6" class="sync-bar"/>

    <!-- ==================== LEFT BRANCH: REPORTS ==================== -->
    <line x1="260" y1="316" x2="260" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="200" y="370" width="120" height="40" class="action-box"/>
    <text x="260" y="395" class="action-text">Reports</text>

    <line x1="260" y1="410" x2="260" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="185" y="480" width="150" height="40" class="action-box"/>
    <text x="260" y="505" class="action-text">Generate Reports</text>

    <line x1="260" y1="520" x2="260" y2="550" class="flow-line"/>
    <line x1="190" y1="550" x2="330" y2="550" class="flow-line"/>
    <line x1="190" y1="550" x2="190" y2="580" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="330" y1="550" x2="330" y2="580" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="150" y="580" width="80" height="40" class="action-box"/>
    <text x="190" y="605" class="action-text">Excel File</text>

    <rect x="290" y="580" width="80" height="40" class="action-box"/>
    <text x="330" y="605" class="action-text">PDF File</text>

    <line x1="190" y1="620" x2="190" y2="655" class="flow-line"/>
    <line x1="330" y1="620" x2="330" y2="655" class="flow-line"/>
    <line x1="190" y1="655" x2="330" y2="655" class="flow-line"/>
    <line x1="260" y1="655" x2="260" y2="690" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="210" y="690" width="100" height="40" class="action-box"/>
    <text x="260" y="715" class="action-text">Download</text>

    <line x1="260" y1="730" x2="260" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== RIGHT BRANCH: VIEW ANALYTICS ==================== -->
    <line x1="680" y1="316" x2="680" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="620" y="370" width="120" height="40" class="action-box"/>
    <text x="680" y="395" class="action-text">View Analytics</text>

    <line x1="680" y1="410" x2="680" y2="445" class="flow-line"/>
    <line x1="430" y1="445" x2="930" y2="445" class="flow-line"/>
    <line x1="430" y1="445" x2="430" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="580" y1="445" x2="580" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="780" y1="445" x2="780" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="930" y1="445" x2="930" y2="480" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- 1. Booking Status Overview -->
    <rect x="360" y="480" width="140" height="46" class="action-box"/>
    <text x="430" y="500" font-size="11" font-weight="600" text-anchor="middle">Sales Status</text>
    <text x="430" y="516" font-size="11" font-weight="600" text-anchor="middle">Overview</text>
    <line x1="430" y1="526" x2="430" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- 2. Most Ordered Dishes -->
    <rect x="515" y="480" width="130" height="46" class="action-box"/>
    <text x="580" y="500" font-size="11" font-weight="600" text-anchor="middle">Most Ordered</text>
    <text x="580" y="516" font-size="11" font-weight="600" text-anchor="middle">Dishes</text>
    <line x1="580" y1="526" x2="580" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- 3. Summary Box -->
    <rect x="730" y="480" width="100" height="40" class="action-box"/>
    <text x="780" y="505" class="action-text">Summary</text>

    <line x1="780" y1="520" x2="780" y2="550" class="flow-line"/>
    <line x1="720" y1="550" x2="840" y2="550" class="flow-line"/>
    <line x1="720" y1="550" x2="720" y2="580" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="840" y1="550" x2="840" y2="580" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="670" y="580" width="100" height="42" class="action-box"/>
    <text x="720" y="605" font-size="11" font-weight="600" text-anchor="middle">Order Summary</text>

    <rect x="790" y="580" width="100" height="42" class="action-box"/>
    <text x="840" y="605" font-size="11" font-weight="600" text-anchor="middle">Revenue Summary</text>

    <line x1="720" y1="622" x2="720" y2="655" class="flow-line"/>
    <line x1="840" y1="622" x2="840" y2="655" class="flow-line"/>
    <line x1="720" y1="655" x2="840" y2="655" class="flow-line"/>
    <line x1="780" y1="655" x2="780" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- 4. View All Bookings -->
    <rect x="870" y="480" width="120" height="46" class="action-box"/>
    <text x="930" y="500" font-size="11" font-weight="600" text-anchor="middle">View All</text>
    <text x="930" y="516" font-size="11" font-weight="600" text-anchor="middle">Transactions</text>
    <line x1="930" y1="526" x2="930" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== BOTTOM SYNC BAR ==================== -->
    <rect x="100" y="1080" width="800" height="6" class="sync-bar"/>

    <!-- Exit -> Logout -> End -->
    <line x1="500" y1="1086" x2="500" y2="1130" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="450" y="1130" width="100" height="36" class="action-box"/>
    <text x="500" y="1153" class="action-text">Exit</text>

    <line x1="500" y1="1166" x2="500" y2="1205" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="450" y="1205" width="100" height="36" class="action-box"/>
    <text x="500" y="1228" class="action-text">Logout</text>

    <line x1="500" y1="1241" x2="500" y2="1275" class="flow-line" marker-end="url(#redArrow)"/>
    <circle cx="500" cy="1295" r="14" fill="#ffffff" stroke="#000000" stroke-width="2"/>
    <circle cx="500" cy="1295" r="8" fill="#000000"/>

  </svg>
</body>
</html>`;

  renderSvgToPng(html, path.join(DIAGRAMS_DIR, 'activity_admin2.png'), width, height);
}

// ============================================================================
// 6. ACTIVITY DIAGRAM - ADMIN 3 (STAFF & INVENTORY)
// ============================================================================
function generateActivityAdmin3() {
  const width = 1000;
  const height = 1350;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { margin: 0; padding: 20px; background: #ffffff; font-family: 'Segoe UI', Arial, sans-serif; }
    svg { display: block; margin: 0 auto; background: #ffffff; }
    .action-box { fill: #ffffff; stroke: #000000; stroke-width: 1.5; rx: 8; ry: 8; }
    .action-text { font-size: 13px; font-weight: 600; text-anchor: middle; fill: #000000; }
    .diamond { fill: #fff3cd; stroke: #d48806; stroke-width: 1.5; }
    .diamond-text { font-size: 12px; font-weight: bold; text-anchor: middle; fill: #000000; }
    .flow-line { stroke: #d32f2f; stroke-width: 2; fill: none; }
    .sync-bar { fill: #d32f2f; }
    .condition-text { font-size: 11px; fill: #000000; font-style: italic; }
    .boundary { fill: none; stroke: #000000; stroke-width: 1.5; }
  </style>
</head>
<body>
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="redArrow" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
        <polygon points="0 0, 7 3.5, 0 7" fill="#d32f2f"/>
      </marker>
    </defs>

    <!-- Outer Frame -->
    <rect x="15" y="15" width="970" height="1320" class="boundary"/>
    <text x="500" y="38" text-anchor="middle" font-size="13" font-weight="bold">Admin 3 - Staff & Kitchen Inventory</text>

    <!-- Start Node -->
    <circle cx="500" cy="65" r="14" fill="#000000"/>

    <line x1="500" y1="79" x2="500" y2="120" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="440" y="120" width="120" height="40" class="action-box"/>
    <text x="500" y="145" class="action-text">Login</text>

    <line x1="500" y1="160" x2="500" y2="200" class="flow-line" marker-end="url(#redArrow)"/>
    <polygon points="500 200, 570 230, 500 260, 430 230" class="diamond"/>
    <text x="500" y="234" class="diamond-text">Login Validation</text>

    <!-- Invalid Loop Back -->
    <line x1="570" y1="230" x2="630" y2="230" class="flow-line"/>
    <line x1="630" y1="230" x2="630" y2="140" class="flow-line"/>
    <line x1="630" y1="140" x2="560" y2="140" class="flow-line" marker-end="url(#redArrow)"/>
    <text x="590" y="220" class="condition-text">Invalid</text>

    <line x1="500" y1="260" x2="500" y2="310" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- Top Sync Bar -->
    <rect x="100" y="310" width="800" height="6" class="sync-bar"/>

    <!-- ==================== LEFT BRANCH: STAFF MANAGEMENT ==================== -->
    <line x1="260" y1="316" x2="260" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="180" y="370" width="160" height="40" class="action-box"/>
    <text x="260" y="395" class="action-text">Staff Management</text>

    <line x1="260" y1="410" x2="260" y2="445" class="flow-line"/>
    <line x1="80" y1="445" x2="440" y2="445" class="flow-line"/>
    <line x1="80" y1="445" x2="80" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="190" y1="445" x2="190" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="320" y1="445" x2="320" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="440" y1="445" x2="440" y2="480" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="35" y="480" width="90" height="46" class="action-box"/>
    <text x="80" y="500" font-size="10" font-weight="600" text-anchor="middle">Add New Staff</text>
    <text x="80" y="515" font-size="10" font-weight="600" text-anchor="middle">Member</text>

    <rect x="140" y="480" width="105" height="46" class="action-box"/>
    <text x="192" y="500" font-size="9" font-weight="600" text-anchor="middle">Update Staff</text>
    <text x="192" y="515" font-size="9" font-weight="600" text-anchor="middle">(Role, Salary, Shift)</text>

    <rect x="270" y="480" width="100" height="46" class="action-box"/>
    <text x="320" y="500" font-size="10" font-weight="600" text-anchor="middle">Delete Staff</text>
    <text x="320" y="515" font-size="10" font-weight="600" text-anchor="middle">Member</text>

    <rect x="395" y="480" width="90" height="46" class="action-box"/>
    <text x="440" y="508" font-size="11" font-weight="600" text-anchor="middle">Staff Leave</text>

    <!-- Connect Staff Actions to Decision/Save -->
    <line x1="80" y1="526" x2="80" y2="580" class="flow-line"/>
    <line x1="80" y1="580" x2="190" y2="580" class="flow-line"/>
    <line x1="190" y1="526" x2="190" y2="600" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="140" y="600" width="100" height="40" class="action-box"/>
    <text x="190" y="625" class="action-text">Save Changes</text>

    <line x1="320" y1="526" x2="320" y2="560" class="flow-line"/>
    <line x1="440" y1="526" x2="440" y2="560" class="flow-line"/>
    <line x1="320" y1="560" x2="440" y2="560" class="flow-line"/>
    <line x1="320" y1="560" x2="320" y2="600" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="440" y1="560" x2="440" y2="600" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="280" y="600" width="80" height="40" class="action-box"/>
    <text x="320" y="625" class="action-text">Accept</text>

    <rect x="400" y="600" width="80" height="40" class="action-box"/>
    <text x="440" y="625" class="action-text">Reject</text>

    <line x1="320" y1="640" x2="320" y2="670" class="flow-line"/>
    <line x1="440" y1="640" x2="440" y2="670" class="flow-line"/>
    <line x1="320" y1="670" x2="440" y2="670" class="flow-line"/>
    <line x1="380" y1="670" x2="380" y2="690" class="flow-line"/>
    <line x1="380" y1="690" x2="190" y2="690" class="flow-line"/>
    <line x1="190" y1="640" x2="190" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== RIGHT BRANCH: INVENTORY & STOCK ==================== -->
    <line x1="720" y1="316" x2="720" y2="370" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="630" y="370" width="180" height="40" class="action-box"/>
    <text x="720" y="395" class="action-text">Kitchen Stock Control</text>

    <line x1="720" y1="410" x2="720" y2="445" class="flow-line"/>
    <line x1="550" y1="445" x2="910" y2="445" class="flow-line"/>
    <line x1="550" y1="445" x2="550" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="660" y1="445" x2="660" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="780" y1="445" x2="780" y2="480" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="910" y1="445" x2="910" y2="480" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="500" y="480" width="100" height="46" class="action-box"/>
    <text x="550" y="500" font-size="10" font-weight="600" text-anchor="middle">Add Raw Material</text>
    <text x="550" y="515" font-size="10" font-weight="600" text-anchor="middle">(Ghee, Flour)</text>
    <line x1="550" y1="526" x2="550" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="615" y="480" width="95" height="46" class="action-box"/>
    <text x="662" y="500" font-size="10" font-weight="600" text-anchor="middle">Update Stock</text>
    <text x="662" y="515" font-size="10" font-weight="600" text-anchor="middle">(Quantity, Alert)</text>
    <line x1="662" y1="526" x2="662" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="730" y="480" width="95" height="46" class="action-box"/>
    <text x="777" y="508" font-size="11" font-weight="600" text-anchor="middle">Delete Item</text>
    <line x1="777" y1="526" x2="777" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="850" y="480" width="110" height="46" class="action-box"/>
    <text x="905" y="508" font-size="11" font-weight="600" text-anchor="middle">Stock Deduction</text>

    <!-- Stock Issue Sub-branch -->
    <line x1="905" y1="526" x2="905" y2="560" class="flow-line"/>
    <line x1="820" y1="560" x2="960" y2="560" class="flow-line"/>
    <line x1="820" y1="560" x2="820" y2="590" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="890" y1="560" x2="890" y2="590" class="flow-line" marker-end="url(#redArrow)"/>
    <line x1="960" y1="560" x2="960" y2="590" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="780" y="590" width="80" height="40" class="action-box"/>
    <text x="820" y="615" font-size="10" font-weight="600" text-anchor="middle">Order Token ID</text>

    <rect x="870" y="590" width="80" height="40" class="action-box"/>
    <text x="910" y="615" font-size="10" font-weight="600" text-anchor="middle">Select Recipe</text>

    <rect x="940" y="590" width="50" height="40" class="action-box"/>
    <text x="965" y="615" font-size="10" font-weight="600" text-anchor="middle">Qty</text>

    <line x1="820" y1="630" x2="820" y2="660" class="flow-line"/>
    <line x1="890" y1="630" x2="890" y2="660" class="flow-line"/>
    <line x1="960" y1="630" x2="960" y2="660" class="flow-line"/>
    <line x1="820" y1="660" x2="960" y2="660" class="flow-line"/>
    <line x1="890" y1="660" x2="890" y2="695" class="flow-line" marker-end="url(#redArrow)"/>

    <rect x="830" y="695" width="120" height="42" class="action-box"/>
    <text x="890" y="721" font-size="11" font-weight="600" text-anchor="middle">Auto-Deduct Stock</text>

    <line x1="890" y1="737" x2="890" y2="1080" class="flow-line" marker-end="url(#redArrow)"/>

    <!-- ==================== BOTTOM SYNC BAR ==================== -->
    <rect x="100" y="1080" width="800" height="6" class="sync-bar"/>

    <!-- Logout -> End -->
    <line x1="500" y1="1086" x2="500" y2="1140" class="flow-line" marker-end="url(#redArrow)"/>
    <rect x="450" y="1140" width="100" height="36" class="action-box"/>
    <text x="500" y="1163" class="action-text">Logout</text>

    <line x1="500" y1="1176" x2="500" y2="1220" class="flow-line" marker-end="url(#redArrow)"/>
    <circle cx="500" cy="1240" r="14" fill="#ffffff" stroke="#000000" stroke-width="2"/>
    <circle cx="500" cy="1240" r="8" fill="#000000"/>

  </svg>
</body>
</html>`;

  renderSvgToPng(html, path.join(DIAGRAMS_DIR, 'activity_admin3.png'), width, height);
}

// Run all generators
console.log('Generating high-resolution diagram images...');
generateClassDiagram();
generateUseCaseDiagram();
generateActivityUser();
generateActivityAdmin1();
generateActivityAdmin2();
generateActivityAdmin3();
console.log('All 6 diagrams generated successfully!');

