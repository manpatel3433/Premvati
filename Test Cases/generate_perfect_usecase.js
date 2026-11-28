const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const DIAGRAMS_DIR = path.join(__dirname, 'diagrams');
if (!fs.existsSync(DIAGRAMS_DIR)) {
  fs.mkdirSync(DIAGRAMS_DIR, { recursive: true });
}

function drawStickFigure(cx, cy, label, roleSubtitle) {
  return `
    <g transform="translate(${cx}, ${cy})">
      <!-- Head -->
      <circle cx="0" cy="-55" r="20" fill="#ffffff" stroke="#000000" stroke-width="2.2"/>
      <!-- Torso / Spine -->
      <line x1="0" y1="-35" x2="0" y2="35" stroke="#000000" stroke-width="2.2"/>
      <!-- Arms -->
      <line x1="-32" y1="-10" x2="32" y2="-10" stroke="#000000" stroke-width="2.2"/>
      <!-- Left Leg -->
      <line x1="0" y1="35" x2="-26" y2="95" stroke="#000000" stroke-width="2.2"/>
      <!-- Right Leg -->
      <line x1="0" y1="35" x2="26" y2="95" stroke="#000000" stroke-width="2.2"/>
      <!-- Label -->
      <text x="0" y="122" text-anchor="middle" font-size="14" font-weight="bold" fill="#000000">${label}</text>
      ${roleSubtitle ? `<text x="0" y="139" text-anchor="middle" font-size="11" font-weight="600" fill="#4b5563">${roleSubtitle}</text>` : ''}
    </g>
  `;
}

function drawOval(cx, cy, rx, ry, line1, line2 = '', isDashed = false) {
  const dashAttr = isDashed ? 'stroke-dasharray="4,4"' : '';
  const fill = isDashed ? '#f8fafc' : '#ffffff';
  return `
    <g transform="translate(${cx}, ${cy})">
      <ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#000000" stroke-width="1.8" ${dashAttr}/>
      ${line2 ? `
        <text x="0" y="-4" text-anchor="middle" font-size="13" font-weight="600" fill="#000000">${line1}</text>
        <text x="0" y="14" text-anchor="middle" font-size="12" fill="#374151">${line2}</text>
      ` : `
        <text x="0" y="5" text-anchor="middle" font-size="13" font-weight="600" fill="#000000">${line1}</text>
      `}
    </g>
  `;
}

function buildSvg() {
  const width = 1350;
  const height = 1500;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { margin: 0; padding: 20px; background: #ffffff; font-family: 'Segoe UI', Arial, sans-serif; }
    svg { display: block; margin: 0 auto; background: #ffffff; }
    .boundary { fill: #ffffff; stroke: #000000; stroke-width: 2; }
    .assoc-line { stroke: #000000; stroke-width: 1.6; fill: none; }
    .rel-line { stroke: #475569; stroke-width: 1.4; stroke-dasharray: 4,4; fill: none; }
    .rel-text { font-size: 11px; font-weight: bold; fill: #1e293b; text-anchor: middle; }
    .legend-box { fill: #ffffff; stroke: #000000; stroke-width: 1.4; rx: 6; ry: 6; }
    .legend-title { font-size: 13px; font-weight: bold; text-anchor: middle; fill: #000000; }
    .legend-text { font-size: 12px; fill: #000000; }
  </style>
</head>
<body>
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Association Arrow Marker -->
      <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto">
        <polygon points="0 0, 8 4, 0 8" fill="#000000"/>
      </marker>
      <!-- Include / Extend Dashed Arrow Marker -->
      <marker id="open-arrow" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto">
        <polygon points="0 0, 8 4, 0 8" fill="none" stroke="#475569" stroke-width="1.5"/>
      </marker>
    </defs>

    <!-- Outer Frame Tag / Header -->
    <path d="M 20 20 L 150 20 L 150 50 L 120 60 L 20 60 Z" fill="#f8fafc" stroke="#000000" stroke-width="1.5"/>
    <text x="30" y="44" font-size="14" font-weight="bold" fill="#000000">Use Case Diagram</text>

    <!-- System Boundary Rectangle -->
    <rect x="250" y="45" width="850" height="1420" class="boundary"/>
    <text x="675" y="80" text-anchor="middle" font-size="17" font-weight="bold" fill="#000000">Premvati Multi-Branch Restaurant Management System</text>

    <!-- ==================== ACTORS (UML STICK FIGURES) ==================== -->
    <!-- 1. Customer (Left, Dine-in & Mobile) -->
    ${drawStickFigure(125, 300, 'Customer', '(Dine-in / Mobile)')}

    <!-- 2. Cashier (Left, POS Operator) -->
    ${drawStickFigure(125, 960, 'Cashier', '(POS Operator)')}

    <!-- 3. Chef (Right, Kitchen Staff) -->
    ${drawStickFigure(1225, 270, 'Chef', '(Kitchen Staff)')}

    <!-- 4. Super Admin (Right, Management) -->
    ${drawStickFigure(1225, 780, 'Super Admin', '(Executive / Admin)')}

    <!-- 5. Payment Gateway (Right, External Actor) -->
    ${drawStickFigure(1225, 1220, 'Payment Gateway', '(Bharat UPI / Switch)')}

    <!-- ==================== USE CASES (OVALS) ==================== -->
    <!-- Top Shared: Verify Auth (Included) -->
    ${drawOval(675, 115, 120, 26, 'Verify OTP / Auth', '<<include>>', true)}

    <!-- Row 1: Registration & Login -->
    ${drawOval(440, 160, 125, 28, 'Registration', 'Mobile OTP Verify')}
    ${drawOval(675, 195, 115, 28, 'Login to System', '')}

    <!-- Column 1: Customer Use Cases -->
    ${drawOval(440, 260, 135, 28, 'Browse Food Menu', 'Sattvic & Farali Catalog')}
    ${drawOval(440, 360, 135, 29, 'Place Food Order', 'Dine-In / Takeaway')}
    ${drawOval(440, 460, 135, 28, 'Track Order Status', 'Live KDS Token Display')}
    ${drawOval(440, 560, 130, 28, 'Book Dining Table', 'Select Slot & Guests')}
    ${drawOval(440, 660, 130, 28, 'Post Review & Rating', 'Dish Quality Feedback')}

    <!-- Column 1 (Lower): Cashier Use Cases -->
    ${drawOval(440, 800, 140, 29, 'Punch POS Order', 'Counter Walk-In Billing')}
    ${drawOval(440, 900, 140, 28, '1-Click Vacate Table', 'Real-Time Table Free')}
    ${drawOval(440, 1000, 140, 28, 'Toggle Fasting Switch', 'Farali Quick Filter')}
    ${drawOval(440, 1100, 145, 28, 'Reconcile Shift Cash', 'Daily Register Balance')}

    <!-- Column 2 (Upper): Chef / Kitchen Use Cases -->
    ${drawOval(910, 220, 145, 28, 'Monitor Kitchen Queue', 'FIFO Order Tickets')}
    ${drawOval(910, 310, 145, 28, 'Update Prep Stage', 'Preparing → Ready')}
    ${drawOval(910, 400, 145, 28, 'Manage 86 Items', 'Out-of-Stock Switch')}

    <!-- Column 2 (Lower): Super Admin Use Cases -->
    ${drawOval(910, 540, 145, 28, 'Manage Branches', 'Outlet Slots & Timings')}
    ${drawOval(910, 640, 145, 28, 'Staff Provisioning', 'Cashier & Chef Accounts')}
    ${drawOval(910, 740, 145, 28, 'Moderate & Ban Users', 'Security & Blacklisting')}
    ${drawOval(910, 840, 145, 28, 'Generate Sales Reports', '5% GST & Audit Exports')}
    ${drawOval(910, 940, 145, 28, 'Manage Menu & Pricing', 'Dish Master & Farali')}

    <!-- Center Shared: Payment Operations -->
    ${drawOval(675, 1220, 145, 30, 'Process Payment', 'Dynamic UPI QR / Cash')}
    ${drawOval(675, 1320, 125, 26, 'Apply Coupon', '<<extend>>', true)}

    <!-- Bottom Center: Logout -->
    ${drawOval(675, 1410, 120, 28, 'Logout from System', '')}

    <!-- ==================== INCLUDES & EXTENDS ==================== -->
    <!-- Reg -> Auth (include) -->
    <path d="M 540 142 L 590 125" class="rel-line" marker-end="url(#open-arrow)"/>
    <!-- Login -> Auth (include) -->
    <path d="M 675 167 L 675 141" class="rel-line" marker-end="url(#open-arrow)"/>

    <!-- Order -> Payment (include) -->
    <path d="M 520 385 L 640 1190" class="rel-line" marker-end="url(#open-arrow)"/>
    <text x="590" y="780" class="rel-text" transform="rotate(78 590,780)">&lt;&lt;include&gt;&gt;</text>

    <!-- POS Walk-In -> Payment (include) -->
    <path d="M 540 825 L 640 1190" class="rel-line" marker-end="url(#open-arrow)"/>
    <text x="605" y="1010" class="rel-text" transform="rotate(72 605,1010)">&lt;&lt;include&gt;&gt;</text>

    <!-- Coupon -> Payment (extend) -->
    <path d="M 675 1294 L 675 1250" class="rel-line" marker-end="url(#open-arrow)"/>
    <text x="640" y="1275" class="rel-text">&lt;&lt;extend&gt;&gt;</text>

    <!-- ==================== ASSOCIATIONS: CUSTOMER ==================== -->
    <!-- Customer -> Reg -->
    <line x1="160" y1="280" x2="315" y2="165" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Customer -> Login -->
    <line x1="160" y1="285" x2="560" y2="198" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Customer -> Browse Menu -->
    <line x1="160" y1="290" x2="305" y2="260" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Customer -> Place Order -->
    <line x1="160" y1="300" x2="305" y2="355" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Customer -> Track Order -->
    <line x1="160" y1="310" x2="305" y2="455" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Customer -> Book Table -->
    <line x1="160" y1="320" x2="310" y2="555" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Customer -> Review -->
    <line x1="160" y1="330" x2="310" y2="655" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Customer -> Logout -->
    <path d="M 160 340 L 220 340 L 220 1410 L 555 1410" class="assoc-line" marker-end="url(#arrow)"/>

    <!-- ==================== ASSOCIATIONS: CASHIER ==================== -->
    <!-- Cashier -> Login -->
    <path d="M 160 930 L 230 930 L 230 200 L 560 200" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Cashier -> Punch POS -->
    <line x1="160" y1="945" x2="300" y2="805" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Cashier -> Vacate Table -->
    <line x1="160" y1="960" x2="300" y2="900" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Cashier -> Toggle Fasting -->
    <line x1="160" y1="975" x2="300" y2="1000" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Cashier -> Shift Balance -->
    <line x1="160" y1="990" x2="295" y2="1095" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Cashier -> Logout -->
    <path d="M 160 1010 L 210 1010 L 210 1415 L 555 1415" class="assoc-line" marker-end="url(#arrow)"/>

    <!-- ==================== ASSOCIATIONS: CHEF ==================== -->
    <!-- Chef -> Login -->
    <line x1="1190" y1="260" x2="790" y2="200" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Chef -> Monitor Queue -->
    <line x1="1190" y1="270" x2="1055" y2="225" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Chef -> Update Stage -->
    <line x1="1190" y1="280" x2="1055" y2="310" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Chef -> 86 List -->
    <line x1="1190" y1="290" x2="1055" y2="395" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Chef -> Logout -->
    <path d="M 1190 310 L 1120 310 L 1120 1405 L 795 1405" class="assoc-line" marker-end="url(#arrow)"/>

    <!-- ==================== ASSOCIATIONS: SUPER ADMIN ==================== -->
    <!-- Admin -> Login -->
    <path d="M 1190 760 L 1140 760 L 1140 190 L 790 190" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Branches -->
    <line x1="1190" y1="770" x2="1055" y2="550" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Staff -->
    <line x1="1190" y1="780" x2="1055" y2="645" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Ban Users -->
    <line x1="1190" y1="790" x2="1055" y2="740" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Sales Reports -->
    <line x1="1190" y1="800" x2="1055" y2="835" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Menu & Pricing -->
    <line x1="1190" y1="810" x2="1055" y2="935" class="assoc-line" marker-end="url(#arrow)"/>
    <!-- Admin -> Logout -->
    <path d="M 1190 830 L 1130 830 L 1130 1415 L 795 1415" class="assoc-line" marker-end="url(#arrow)"/>

    <!-- ==================== ASSOCIATIONS: PAYMENT GATEWAY ==================== -->
    <line x1="1190" y1="1220" x2="820" y2="1220" class="assoc-line" marker-end="url(#arrow)"/>

    <!-- ==================== LEGEND BOX ==================== -->
    <g transform="translate(40, 1260)">
      <rect x="0" y="0" width="180" height="190" class="legend-box"/>
      <text x="90" y="24" class="legend-title">Legend</text>
      <line x1="10" y1="32" x2="170" y2="32" stroke="#e2e8f0" stroke-width="1"/>

      <!-- Stick Figure Item -->
      <g transform="translate(30, 60)">
        <circle cx="0" cy="-12" r="5" fill="#ffffff" stroke="#000000" stroke-width="1.2"/>
        <line x1="0" y1="-7" x2="0" y2="5" stroke="#000000" stroke-width="1.2"/>
        <line x1="-7" y1="-2" x2="7" y2="-2" stroke="#000000" stroke-width="1.2"/>
        <line x1="0" y1="5" x2="-5" y2="15" stroke="#000000" stroke-width="1.2"/>
        <line x1="0" y1="5" x2="5" y2="15" stroke="#000000" stroke-width="1.2"/>
      </g>
      <text x="65" y="66" class="legend-text">Actor (Role)</text>

      <!-- Oval Item -->
      <ellipse cx="30" cy="100" rx="18" ry="10" fill="#ffffff" stroke="#000000" stroke-width="1.2"/>
      <text x="65" y="104" class="legend-text">Use Case</text>

      <!-- Association Arrow Item -->
      <line x1="15" y1="135" x2="45" y2="135" class="assoc-line" marker-end="url(#arrow)"/>
      <text x="65" y="139" class="legend-text">Association</text>

      <!-- Include / Extend Dashed Item -->
      <line x1="15" y1="168" x2="45" y2="168" class="rel-line" marker-end="url(#open-arrow)"/>
      <text x="65" y="172" class="legend-text">&lt;&lt;include&gt;&gt; / &lt;&lt;extend&gt;&gt;</text>
    </g>

  </svg>
</body>
</html>`;
}

function run() {
  const html = buildSvg();
  const htmlPath = path.join(DIAGRAMS_DIR, 'use_case_diagram.html');
  const pngPath = path.join(DIAGRAMS_DIR, 'use_case_diagram.png');

  fs.writeFileSync(htmlPath, html, 'utf8');
  console.log('Saved use_case_diagram.html');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const res = spawnSync(chromePath, [
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    `--screenshot=${pngPath}`,
    '--window-size=1400,1550',
    `file:///${htmlPath.replace(/\\/g, '/')}`
  ]);

  if (res.error) {
    console.error('Error rendering PNG:', res.error);
  } else {
    console.log(`Rendered: ${pngPath} (${fs.statSync(pngPath).size} bytes)`);
  }
}

run();
