const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const SCREENSHOTS_DIR = path.join(__dirname, 'screenshots');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function renderHtmlToPng(html, filename, width = 1050, height = 720) {
  const htmlPath = path.join(SCREENSHOTS_DIR, filename.replace('.png', '.html'));
  const pngPath = path.join(SCREENSHOTS_DIR, filename);

  fs.writeFileSync(htmlPath, html, 'utf8');

  const res = spawnSync(chromePath, [
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    `--screenshot=${pngPath}`,
    `--window-size=${width},${height}`,
    `file:///${htmlPath.replace(/\\/g, '/')}`
  ]);

  if (res.error) {
    console.error(`Error rendering ${filename}:`, res.error);
  } else {
    console.log(`Rendered: ${filename} (${fs.statSync(pngPath).size} bytes)`);
  }
}

// ============================================================================
// 12. Chef KDS Active FIFO Queue (1050x700)
// ============================================================================
const s12_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #0b0f19; padding: 15px; color: #f8fafc; }
    .screen { background: #111827; border-radius: 12px; border: 1.5px solid #1f2937; overflow: hidden; display: flex; flex-direction: column; }
    .kds-head { background: #1f2937; padding: 14px 24px; display:flex; justify-content:space-between; align-items:center; border-bottom: 2px solid #374151; }
    .kds-title { font-size: 18px; font-weight: 900; color: #f97316; letter-spacing: 0.5px; }
    .kds-meta { font-size: 12px; display: flex; gap: 16px; align-items: center; }
    .unidir-banner { background: #374151; padding: 8px 24px; font-size: 11.5px; font-weight: bold; color: #e5e7eb; display:flex; justify-content:space-between; border-bottom: 1px solid #4b5563; }
    .queue-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; padding: 20px 24px; }
    .ticket-card { background: #1f2937; border-radius: 10px; border: 2px solid #374151; display:flex; flex-direction:column; justify-content:space-between; overflow:hidden; }
    .t-top { padding: 12px 14px; display:flex; justify-content:space-between; align-items:center; border-bottom: 1px solid #374151; }
    .t-num { font-size: 15px; font-weight: 900; }
    .timer-badge { padding: 3px 8px; border-radius: 4px; font-size: 12px; font-weight: 900; }
    .timer-green { background: #064e3b; color: #34d399; }
    .timer-yellow { background: #78350f; color: #fbbf24; }
    .timer-red { background: #7f1d1d; color: #f87171; animation: pulse 1s infinite; }
    .t-body { padding: 14px; flex: 1; }
    .t-table { font-size: 13px; font-weight: bold; color: #cbd5e1; margin-bottom: 8px; }
    .item-list { list-style: none; font-size: 12.5px; line-height: 1.5; color: #e2e8f0; }
    .item-note { font-size: 11px; color: #f97316; font-style: italic; }
    .t-footer { padding: 10px 14px; background: #182234; border-top: 1px solid #374151; }
    .btn-action { width: 100%; padding: 10px; border-radius: 6px; font-size: 12.5px; font-weight: 800; border: none; cursor: pointer; text-transform: uppercase; }
    .btn-prep { background: #0284c7; color: white; }
    .btn-ready { background: #16a34a; color: white; }
    .btn-complete { background: #4b5563; color: white; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="kds-head">
      <div class="kds-title">👨‍🍳 KITCHEN DISPLAY SYSTEM (KDS) - FIFO QUEUE</div>
      <div class="kds-meta">
        <span>📍 Station: SG Highway Main Kitchen</span>
        <span style="background: #065f46; color: #6ee7b7; padding: 4px 10px; border-radius: 20px; font-weight:bold;">🟢 ACTIVE (3 TICKETS)</span>
      </div>
    </div>

    <div class="unidir-banner">
      <span>UNIDIRECTIONAL STATE MACHINE: RECEIVED ➔ PREPARING ➔ READY FOR PICKUP ➔ COMPLETED</span>
      <span>STRICT FIFO CHRONOLOGICAL ORDER ENFORCED</span>
    </div>

    <div class="queue-grid">
      <!-- Ticket 1 -->
      <div class="ticket-card" style="border-color: #34d399;">
        <div class="t-top" style="background: #064e3b;">
          <span class="t-num">#ORD-101 (DINE-IN)</span>
          <span class="timer-badge timer-green">⏱️ 04:12</span>
        </div>
        <div class="t-body">
          <div class="t-table">🍽️ Seated at Table 4 (Placed: 12:45 PM)</div>
          <ul class="item-list">
            <li><b>2x</b> Premvati Special Gujarati Thali</li>
            <li class="item-note">↳ Note: Pure Cow Desi Ghee on Rotlis</li>
            <li><b>1x</b> Swaminarayan Crispy Handvo</li>
            <li><b>1x</b> Chilled Masala Chas</li>
            <li style="color: #38bdf8; font-weight:bold; margin-top:4px;">↳ [APPENDED] +4 Extra Phulka Rotlis</li>
          </ul>
        </div>
        <div class="t-footer">
          <div style="font-size: 11px; color:#94a3b8; margin-bottom: 6px;">Status: <b>PREPARING IN PROGRESS</b></div>
          <button class="btn-action btn-ready">READY FOR PICKUP ➔</button>
        </div>
      </div>

      <!-- Ticket 2 -->
      <div class="ticket-card" style="border-color: #f59e0b;">
        <div class="t-top" style="background: #78350f;">
          <span class="t-num">#ORD-102 (TAKEAWAY)</span>
          <span class="timer-badge timer-yellow">⏱️ 11:45</span>
        </div>
        <div class="t-body">
          <div class="t-table">🛍️ Counter Pickup (Placed: 12:38 PM)</div>
          <ul class="item-list">
            <li><b>3x</b> Surati Khaman Dhokla Platter</li>
            <li class="item-note">↳ Note: Extra green chutney in box</li>
            <li><b>2x</b> Swaminarayan Handvo</li>
            <li><b>2x</b> Mohanthal Sweet Box (250g)</li>
          </ul>
        </div>
        <div class="t-footer">
          <div style="font-size: 11px; color:#94a3b8; margin-bottom: 6px;">Status: <b>RECEIVED IN QUEUE</b></div>
          <button class="btn-action btn-prep">START COOKING ➔</button>
        </div>
      </div>

      <!-- Ticket 3 -->
      <div class="ticket-card" style="border-color: #f87171;">
        <div class="t-top" style="background: #7f1d1d;">
          <span class="t-num">#ORD-103 (DINE-IN)</span>
          <span class="timer-badge timer-red">⚠️ 18:22 (DELAY)</span>
        </div>
        <div class="t-body">
          <div class="t-table">🍽️ Seated at Table 7 (Placed: 12:31 PM)</div>
          <ul class="item-list">
            <li><b>1x</b> Swaminarayan Vaghareli Khichdi</li>
            <li><b>2x</b> Farali Sabudana Vada</li>
            <li class="item-note">↳ Note: Fasting Rock Salt (Sendha Namak)</li>
            <li><b>1x</b> Moraiya Kheer</li>
          </ul>
        </div>
        <div class="t-footer">
          <div style="font-size: 11px; color:#94a3b8; margin-bottom: 6px;">Status: <b>PREPARING (OVERDUE)</b></div>
          <button class="btn-action btn-ready">EXPEDITE &amp; MARK READY ➔</button>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s12_html, '12_chef_kds_queue.png', 1050, 680);

// ============================================================================
// 13. Chef KDS 86 Out-of-Stock List Manager (1000x680)
// ============================================================================
const s13_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #0f172a; padding: 20px; color: #1e293b; }
    .screen { background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; overflow: hidden; }
    .header { background: #ea580c; color: white; padding: 14px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .body { padding: 20px 24px; }
    .sync-alert { background: #fef2f2; border: 1.5px solid #fecaca; border-radius: 8px; padding: 12px 16px; display:flex; align-items:center; gap: 12px; font-size: 12px; color: #991b1b; margin-bottom: 16px; font-weight: 600; }
    .stock-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .stock-table th { background: #f8fafc; padding: 10px 14px; text-align: left; font-size: 11.5px; font-weight: bold; color: #475569; border-bottom: 1.5px solid #e2e8f0; }
    .stock-table td { padding: 12px 14px; border-bottom: 1px solid #f1f5f9; font-weight: 600; vertical-align: middle; }
    .tag-available { background: #dcfce7; color: #166534; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 800; }
    .tag-out { background: #fee2e2; color: #991b1b; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 800; }
    .btn-toggle-out { background: #ef4444; color: white; border: none; padding: 6px 14px; border-radius: 6px; font-size: 11px; font-weight: bold; cursor: pointer; }
    .btn-toggle-in { background: #16a34a; color: white; border: none; padding: 6px 14px; border-radius: 6px; font-size: 11px; font-weight: bold; cursor: pointer; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="header">
      <h2>👨‍🍳 CHEF KDS 86 OUT-OF-STOCK INVENTORY MANAGER</h2>
      <span style="font-size: 12px;">Branch: SG Highway Kitchen Station</span>
    </div>

    <div class="body">
      <div class="sync-alert">
        <span style="font-size: 18px;">⚡</span>
        <div>
          <b>REAL-TIME WEBSOCKET SUPPRESSION:</b> When an item is marked '86' (Out of Stock), it is instantaneously disabled across all Customer Mobile Apps and Cashier POS terminals, preventing invalid orders and food waste.
        </div>
      </div>

      <table class="stock-table">
        <thead>
          <tr>
            <th>Dish Name</th>
            <th>Category</th>
            <th>Kitchen Portions Left</th>
            <th>Current Availability</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Premvati Special Gujarati Thali</td>
            <td>Royal Thalis</td>
            <td>Ample Stock Available (45+ portions)</td>
            <td><span class="tag-available">🟢 AVAILABLE IN POS</span></td>
            <td><button class="btn-toggle-out">MARK 86 (OUT)</button></td>
          </tr>
          <tr>
            <td>Swaminarayan Crispy Handvo</td>
            <td>Farsan / Snacks</td>
            <td>Batter Ready (20 portions)</td>
            <td><span class="tag-available">🟢 AVAILABLE IN POS</span></td>
            <td><button class="btn-toggle-out">MARK 86 (OUT)</button></td>
          </tr>
          <tr style="background: #fff1f2;">
            <td><b>Surati Khaman Dhokla Platter</b></td>
            <td>Farsan / Snacks</td>
            <td><b>Ingredients Exhausted for Today</b></td>
            <td><span class="tag-out">🔴 OUT OF STOCK (86)</span></td>
            <td><button class="btn-toggle-in">RESTOCK DISH</button></td>
          </tr>
          <tr>
            <td>Farali Sabudana Khichdi</td>
            <td>Farali Fasting</td>
            <td>Fasting Batch Cooked (30 portions)</td>
            <td><span class="tag-available">🟢 AVAILABLE IN POS</span></td>
            <td><button class="btn-toggle-out">MARK 86 (OUT)</button></td>
          </tr>
          <tr>
            <td>Moraiya Kheer Bowl</td>
            <td>Farali Special</td>
            <td>Fresh Milk Stock (15 bowls)</td>
            <td><span class="tag-available">🟢 AVAILABLE IN POS</span></td>
            <td><button class="btn-toggle-out">MARK 86 (OUT)</button></td>
          </tr>
          <tr>
            <td>Chilled Masala Chas</td>
            <td>Beverages</td>
            <td>Ample Cold Curd Available</td>
            <td><span class="tag-available">🟢 AVAILABLE IN POS</span></td>
            <td><button class="btn-toggle-out">MARK 86 (OUT)</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s13_html, '13_chef_86_stock.png', 1000, 650);

// ============================================================================
// 14. Chef Completed History (1000x680)
// ============================================================================
const s14_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #0f172a; padding: 20px; }
    .screen { background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; overflow: hidden; }
    .header { background: #374151; color: white; padding: 14px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .body { padding: 20px 24px; }
    .hist-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .hist-table th { background: #f8fafc; padding: 10px 14px; text-align: left; font-size: 11.5px; font-weight: bold; color: #475569; border-bottom: 1.5px solid #e2e8f0; }
    .hist-table td { padding: 10px 14px; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #334155; }
    .badge-done { background: #dcfce7; color: #166534; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 800; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="header">
      <h2>📋 CHEF KDS COMPLETED ORDERS &amp; KITCHEN PRODUCTION LOG</h2>
      <span style="font-size: 12px;">Shift: Today Lunch • 45 Tickets Dispatched</span>
    </div>

    <div class="body">
      <table class="hist-table">
        <thead>
          <tr>
            <th>Ticket #</th>
            <th>Type / Table</th>
            <th>Dishes Cooked</th>
            <th>Received</th>
            <th>Fulfilled</th>
            <th>Duration</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>#ORD-100</td>
            <td>Dine-In (Table 2)</td>
            <td>1x Gujarati Thali, 1x Chas</td>
            <td>12:30 PM</td>
            <td>12:42 PM</td>
            <td>12 mins</td>
            <td><span class="badge-done">COMPLETED</span></td>
          </tr>
          <tr>
            <td>#ORD-099</td>
            <td>Takeaway</td>
            <td>2x Handvo, 2x Khaman</td>
            <td>12:24 PM</td>
            <td>12:35 PM</td>
            <td>11 mins</td>
            <td><span class="badge-done">COMPLETED</span></td>
          </tr>
          <tr>
            <td>#ORD-098</td>
            <td>Dine-In (Table 8)</td>
            <td>3x Gujarati Thali, 1x Mohanthal</td>
            <td>12:15 PM</td>
            <td>12:28 PM</td>
            <td>13 mins</td>
            <td><span class="badge-done">COMPLETED</span></td>
          </tr>
          <tr>
            <td>#ORD-097</td>
            <td>Dine-In (Table 5)</td>
            <td>2x Farali Khichdi, 2x Vada</td>
            <td>12:02 PM</td>
            <td>12:14 PM</td>
            <td>12 mins</td>
            <td><span class="badge-done">COMPLETED</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s14_html, '14_chef_completed_history.png', 1000, 600);

// ============================================================================
// 15. Super Admin Central Executive Console (1050x720)
// ============================================================================
const s15_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #f8fafc; padding: 20px; }
    .screen { background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; box-shadow: 0 10px 25px rgba(0,0,0,0.06); overflow: hidden; }
    .header { background: #1e293b; color: white; padding: 14px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .body { padding: 24px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 24px; }
    .kpi-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; border-left: 4px solid #ea580c; }
    .kpi-title { font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; }
    .kpi-val { font-size: 22px; font-weight: 900; color: #1e293b; margin-top: 4px; }
    .kpi-sub { font-size: 11px; color: #16a34a; font-weight: bold; margin-top: 2px; }
    
    .charts-row { display: grid; grid-template-columns: 1.5fr 1fr; gap: 20px; margin-bottom: 20px; }
    .chart-box { border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; background: white; }
    .chart-title { font-size: 13px; font-weight: 800; color: #1e293b; margin-bottom: 12px; }
    .bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-size: 12px; }
    .bar-lbl { width: 140px; font-weight: bold; color: #475569; }
    .bar-track { flex: 1; height: 16px; background: #f1f5f9; border-radius: 4px; overflow: hidden; }
    .bar-fill { height: 100%; background: #ea580c; border-radius: 4px; }
    .bar-val { width: 80px; text-align: right; font-weight: bold; color: #1e293b; }
    .actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 10px; }
    .btn-act { padding: 8px 16px; border-radius: 6px; font-size: 12px; font-weight: bold; cursor: pointer; border: none; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="header">
      <h2>👑 PREMVATI CENTRAL EXECUTIVE CONSOLE - MULTI-BRANCH FINANCIALS</h2>
      <span style="font-size: 12px;">Super Admin: admin@premvati.com</span>
    </div>

    <div class="body">
      <div class="kpi-grid">
        <div class="kpi-card" style="border-left-color: #ea580c;">
          <div class="kpi-title">Gross System Sales (Today)</div>
          <div class="kpi-val">₹1,48,920.00</div>
          <div class="kpi-sub">↑ +14.2% vs Last Week</div>
        </div>
        <div class="kpi-card" style="border-left-color: #0284c7;">
          <div class="kpi-title">Total Orders Fulfilled</div>
          <div class="kpi-val">412 Orders</div>
          <div class="kpi-sub">Avg Ticket: ₹361.45</div>
        </div>
        <div class="kpi-card" style="border-left-color: #16a34a;">
          <div class="kpi-title">5% GST Collected (CGST+SGST)</div>
          <div class="kpi-val">₹7,446.00</div>
          <div class="kpi-sub">Audit-Ready Ledger</div>
        </div>
        <div class="kpi-card" style="border-left-color: #8b5cf6;">
          <div class="kpi-title">Active Restaurant Fleet</div>
          <div class="kpi-val">5 Branches</div>
          <div class="kpi-sub">100% Online Sync</div>
        </div>
      </div>

      <div class="charts-row">
        <!-- Branch Comparison -->
        <div class="chart-box">
          <div class="chart-title">Regional Branch Revenue Comparison (Today)</div>
          <div class="bar-row">
            <span class="bar-lbl">1. Ahmedabad SG Highway</span>
            <div class="bar-track"><div class="bar-fill" style="width: 100%;"></div></div>
            <span class="bar-val">₹58,400</span>
          </div>
          <div class="bar-row">
            <span class="bar-lbl">2. BAPS Temple Complex</span>
            <div class="bar-track"><div class="bar-fill" style="width: 72%;"></div></div>
            <span class="bar-val">₹42,120</span>
          </div>
          <div class="bar-row">
            <span class="bar-lbl">3. Vadodara Central</span>
            <div class="bar-track"><div class="bar-fill" style="width: 45%;"></div></div>
            <span class="bar-val">₹26,500</span>
          </div>
          <div class="bar-row">
            <span class="bar-lbl">4. Surat Ring Road</span>
            <div class="bar-track"><div class="bar-fill" style="width: 37%;"></div></div>
            <span class="bar-val">₹21,900</span>
          </div>
        </div>

        <!-- Payment Breakdown -->
        <div class="chart-box">
          <div class="chart-title">Collections by Payment Channel</div>
          <div style="font-size: 13px; color: #334155; line-height: 2.2; font-weight:600;">
            • 📱 Dynamic Bharat UPI QR: <b>₹98,420 (66.1%)</b><br>
            • 💵 Physical Counter Cash: <b>₹41,200 (27.7%)</b><br>
            • 💳 Razorpay Online App: <b>₹9,300 (6.2%)</b>
          </div>
        </div>
      </div>

      <div class="actions">
        <button class="btn-act" style="background:#f1f5f9; color:#334155; border:1px solid #cbd5e1;">📈 EXPORT FINANCIAL EXCEL</button>
        <button class="btn-act" style="background:#ea580c; color:white;">📊 DOWNLOAD CONSOLIDATED AUDIT (PDF)</button>
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s15_html, '15_admin_executive_overview.png', 1050, 700);

// ============================================================================
// 16. Multi-Branch Fleet Management (1000x680)
// ============================================================================
const s16_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #f8fafc; padding: 20px; }
    .screen { background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; overflow: hidden; }
    .header { background: #1e293b; color: white; padding: 14px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .body { padding: 20px 24px; }
    .b-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .b-table th { background: #f8fafc; padding: 10px 14px; text-align: left; font-size: 11.5px; font-weight: bold; color: #475569; border-bottom: 1.5px solid #e2e8f0; }
    .b-table td { padding: 12px 14px; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #334155; }
    .btn-edit { background: #f1f5f9; border: 1px solid #cbd5e1; color: #0284c7; padding: 4px 10px; border-radius: 4px; font-weight: bold; cursor: pointer; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="header">
      <h2>🏢 MULTI-BRANCH RESTAURANT FLEET &amp; OPERATIONAL SLOTS</h2>
      <button style="background:#ea580c; color:white; border:none; padding:6px 14px; border-radius:6px; font-weight:bold; font-size:12px;">+ Add New Branch</button>
    </div>

    <div class="body">
      <table class="b-table">
        <thead>
          <tr>
            <th>Branch Name</th>
            <th>Code</th>
            <th>City</th>
            <th>Helpline</th>
            <th>Tables</th>
            <th>Meal Slot Schedule</th>
            <th>Fasting Switch</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><b>Premvati SG Highway</b></td>
            <td>AHM-SG</td>
            <td>Ahmedabad</td>
            <td>+91 79 2685 0001</td>
            <td>20 Tables</td>
            <td>Breakfast, Lunch, Dinner</td>
            <td><span style="color:#16a34a; font-weight:bold;">Regular</span></td>
            <td><button class="btn-edit">Edit Slots</button></td>
          </tr>
          <tr>
            <td><b>Premvati BAPS Complex</b></td>
            <td>AHM-BAPS</td>
            <td>Ahmedabad</td>
            <td>+91 79 2685 0002</td>
            <td>16 Tables</td>
            <td>Lunch, Snacks, Dinner</td>
            <td><span style="color:#dc2626; font-weight:bold;">Farali Active</span></td>
            <td><button class="btn-edit">Edit Slots</button></td>
          </tr>
          <tr>
            <td><b>Premvati Central</b></td>
            <td>VAD-01</td>
            <td>Vadodara</td>
            <td>+91 265 241 0003</td>
            <td>14 Tables</td>
            <td>Breakfast, Lunch, Dinner</td>
            <td><span style="color:#16a34a; font-weight:bold;">Regular</span></td>
            <td><button class="btn-edit">Edit Slots</button></td>
          </tr>
          <tr>
            <td><b>Premvati Ring Road</b></td>
            <td>SUR-01</td>
            <td>Surat</td>
            <td>+91 261 285 0004</td>
            <td>12 Tables</td>
            <td>Lunch, Dinner</td>
            <td><span style="color:#16a34a; font-weight:bold;">Regular</span></td>
            <td><button class="btn-edit">Edit Slots</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s16_html, '16_admin_branch_fleet.png', 1000, 600);

// ============================================================================
// 17. Staff Provisioning & Role Management (1000x680)
// ============================================================================
const s17_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #f8fafc; padding: 20px; }
    .screen { background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; overflow: hidden; }
    .header { background: #1e293b; color: white; padding: 14px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .body { padding: 20px 24px; }
    .s-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .s-table th { background: #f8fafc; padding: 10px 14px; text-align: left; font-size: 11.5px; font-weight: bold; color: #475569; border-bottom: 1.5px solid #e2e8f0; }
    .s-table td { padding: 12px 14px; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #334155; }
    .role-badge { padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 800; }
    .role-cashier { background: #e0f2fe; color: #0369a1; }
    .role-chef { background: #fef3c7; color: #92400e; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="header">
      <h2>👥 STAFF ONBOARDING &amp; ROLE-BASED ACCESS CONTROL (RBAC)</h2>
      <button style="background:#ea580c; color:white; border:none; padding:6px 14px; border-radius:6px; font-weight:bold; font-size:12px;">+ Onboard New Staff</button>
    </div>

    <div class="body">
      <table class="s-table">
        <thead>
          <tr>
            <th>Staff Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Assigned Branch</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Ramesh Patel</td>
            <td>cashier.sg@premvati.com</td>
            <td><span class="role-badge role-cashier">CASHIER (POS)</span></td>
            <td>SG Highway, Ahmedabad</td>
            <td><span style="color:#16a34a; font-weight:bold;">Active</span></td>
            <td><button style="background:white; border:1px solid #cbd5e1; padding:4px 8px; border-radius:4px; font-size:11px;">Reset Password</button></td>
          </tr>
          <tr>
            <td>Mukund V.</td>
            <td>chef.sg@premvati.com</td>
            <td><span class="role-badge role-chef">CHEF (KDS)</span></td>
            <td>SG Highway, Ahmedabad</td>
            <td><span style="color:#16a34a; font-weight:bold;">Active</span></td>
            <td><button style="background:white; border:1px solid #cbd5e1; padding:4px 8px; border-radius:4px; font-size:11px;">Reset Password</button></td>
          </tr>
          <tr>
            <td>Suresh Joshi</td>
            <td>cashier.baps@premvati.com</td>
            <td><span class="role-badge role-cashier">CASHIER (POS)</span></td>
            <td>BAPS Complex, Ahmedabad</td>
            <td><span style="color:#16a34a; font-weight:bold;">Active</span></td>
            <td><button style="background:white; border:1px solid #cbd5e1; padding:4px 8px; border-radius:4px; font-size:11px;">Reset Password</button></td>
          </tr>
          <tr>
            <td>Jignesh Shah</td>
            <td>chef.baps@premvati.com</td>
            <td><span class="role-badge role-chef">CHEF (KDS)</span></td>
            <td>BAPS Complex, Ahmedabad</td>
            <td><span style="color:#16a34a; font-weight:bold;">Active</span></td>
            <td><button style="background:white; border:1px solid #cbd5e1; padding:4px 8px; border-radius:4px; font-size:11px;">Reset Password</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s17_html, '17_admin_staff_onboarding.png', 1000, 600);

// ============================================================================
// 18. Customer Security & Moderation Suite (1000x680)
// ============================================================================
const s18_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #f8fafc; padding: 20px; }
    .screen { background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; overflow: hidden; }
    .header { background: #1e293b; color: white; padding: 14px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .body { padding: 20px 24px; }
    .m-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .m-table th { background: #f8fafc; padding: 10px 14px; text-align: left; font-size: 11.5px; font-weight: bold; color: #475569; border-bottom: 1.5px solid #e2e8f0; }
    .m-table td { padding: 12px 14px; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #334155; }
    .badge-banned { background: #fee2e2; color: #991b1b; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 900; }
    .badge-norm { background: #dcfce7; color: #15803d; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 800; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="header">
      <h2>🛡️ CUSTOMER SECURITY &amp; USER MODERATION SUITE</h2>
      <span style="font-size: 12px;">Active Moderation Engine</span>
    </div>

    <div class="body">
      <table class="m-table">
        <thead>
          <tr>
            <th>User Name</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Last Active</th>
            <th>Account Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Aarav Patel</td>
            <td>+91 98765 43210</td>
            <td>aarav.patel@gmail.com</td>
            <td>Today, 12:45 PM</td>
            <td><span class="badge-norm">🟢 NORMAL USER</span></td>
            <td><button style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; padding:4px 10px; border-radius:4px; font-size:11px; font-weight:bold;">BAN USER</button></td>
          </tr>
          <tr style="background: #fff1f2;">
            <td><b>Fake Spammer Account</b></td>
            <td>+91 91234 56789</td>
            <td>spammer@fake.com</td>
            <td>10 Nov 2026</td>
            <td><span class="badge-banned">🔴 BANNED ACCOUNT</span></td>
            <td><button style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:4px 10px; border-radius:4px; font-size:11px; font-weight:bold;">UNBAN USER</button></td>
          </tr>
          <tr style="background: #fff1f2; font-size: 11.5px; color: #7f1d1d;">
            <td colspan="6" style="padding-top: 0; padding-bottom: 12px;">
              ↳ <b>Formal Suspension Reason:</b> Repeated fake walk-in reservations and uncollected counter takeaway orders.
            </td>
          </tr>
          <tr>
            <td>Pooja Shah</td>
            <td>+91 98980 12345</td>
            <td>pooja.shah@gmail.com</td>
            <td>Yesterday</td>
            <td><span class="badge-norm">🟢 NORMAL USER</span></td>
            <td><button style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; padding:4px 10px; border-radius:4px; font-size:11px; font-weight:bold;">BAN USER</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s18_html, '18_admin_user_moderation.png', 1000, 600);

// ============================================================================
// 19. Consolidated Sales & 5% GST Analytical Audit Reports (1000x680)
// ============================================================================
const s19_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #f8fafc; padding: 20px; }
    .screen { background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; overflow: hidden; }
    .header { background: #1e293b; color: white; padding: 14px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .body { padding: 20px 24px; }
    .gst-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .gst-table th { background: #f8fafc; padding: 10px 14px; text-align: left; font-size: 11.5px; font-weight: bold; color: #475569; border-bottom: 1.5px solid #e2e8f0; }
    .gst-table td { padding: 12px 14px; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #334155; }
    .btn-export { background: #ea580c; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-size: 12px; font-weight: bold; cursor: pointer; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="header">
      <h2>📑 CONSOLIDATED SALES &amp; 5% GST REVENUE ANALYTICS</h2>
      <button class="btn-export">📥 EXPORT GST AUDIT REPORT (PDF)</button>
    </div>

    <div class="body">
      <div style="font-size: 12px; color: #64748b; margin-bottom: 14px;">
        Tax Standard: <b>5% GST</b> (2.5% CGST + 2.5% SGST) applied on restaurant services under Indian GST Law.
      </div>

      <table class="gst-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Branch</th>
            <th>Total Bills</th>
            <th>Gross Taxable</th>
            <th>CGST (2.5%)</th>
            <th>SGST (2.5%)</th>
            <th>Total GST</th>
            <th>Net Revenue</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>13-Nov-2026</td>
            <td>Ahmedabad SG Highway</td>
            <td>162</td>
            <td>₹55,619.05</td>
            <td>₹1,390.48</td>
            <td>₹1,390.48</td>
            <td>₹2,780.95</td>
            <td><b>₹58,400.00</b></td>
          </tr>
          <tr>
            <td>13-Nov-2026</td>
            <td>Ahmedabad BAPS Complex</td>
            <td>124</td>
            <td>₹40,114.29</td>
            <td>₹1,002.86</td>
            <td>₹1,002.86</td>
            <td>₹2,005.71</td>
            <td><b>₹42,120.00</b></td>
          </tr>
          <tr>
            <td>13-Nov-2026</td>
            <td>Vadodara Central</td>
            <td>74</td>
            <td>₹25,238.10</td>
            <td>₹630.95</td>
            <td>₹630.95</td>
            <td>₹1,261.90</td>
            <td><b>₹26,500.00</b></td>
          </tr>
          <tr>
            <td>13-Nov-2026</td>
            <td>Surat Ring Road</td>
            <td>52</td>
            <td>₹20,857.14</td>
            <td>₹521.43</td>
            <td>₹521.43</td>
            <td>₹1,042.86</td>
            <td><b>₹21,900.00</b></td>
          </tr>
          <tr style="background: #f8fafc; font-weight: 900; font-size: 13.5px;">
            <td colspan="2">TOTALS (TODAY)</td>
            <td>412</td>
            <td>₹1,41,828.58</td>
            <td>₹3,545.72</td>
            <td>₹3,545.72</td>
            <td>₹7,091.42</td>
            <td><b style="color: #ea580c;">₹1,48,920.00</b></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s19_html, '19_admin_gst_analytics.png', 1000, 600);

console.log('Chef & Admin batches rendered successfully!');
