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
// 8. Cashier Fast-Touch POS Grid (1050x720)
// ============================================================================
const s8_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #0f172a; padding: 15px; }
    .screen { background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; box-shadow: 0 10px 30px rgba(0,0,0,0.3); overflow: hidden; display: flex; flex-direction: column; }
    .pos-header { background: #ea580c; color: white; padding: 12px 20px; display:flex; justify-content:space-between; align-items:center; }
    .pos-title { font-size: 17px; font-weight: 900; letter-spacing: 0.5px; }
    .pos-meta { font-size: 12px; font-weight: bold; display: flex; gap: 16px; align-items: center; }
    .status-online { background: #dcfce7; color: #15803d; padding: 3px 10px; border-radius: 20px; font-size: 11px; }
    .pos-body { display: grid; grid-template-columns: 1.4fr 1fr; height: 600px; }
    
    /* Left: Category & Dish Grid */
    .menu-side { padding: 16px; border-right: 1.5px solid #e2e8f0; display:flex; flex-direction:column; background: #f8fafc; }
    .pos-cats { display: flex; gap: 8px; margin-bottom: 12px; }
    .p-cat { padding: 6px 12px; border-radius: 6px; font-size: 11.5px; font-weight: bold; background: white; border: 1px solid #cbd5e1; color: #475569; }
    .p-cat-active { background: #ea580c; color: white; border-color: #ea580c; }
    .pos-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; overflow-y: auto; flex: 1; }
    .pos-card { background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; display:flex; flex-direction:column; justify-content:space-between; cursor: pointer; }
    .pos-card:hover { border-color: #ea580c; }
    .pos-card h4 { font-size: 12.5px; font-weight: bold; color: #1e293b; margin-bottom: 4px; }
    .pos-card .card-price { font-size: 13.5px; font-weight: 800; color: #c2410c; }
    
    /* Right: Active Ticket & Tender */
    .ticket-side { padding: 16px; display:flex; flex-direction:column; justify-content:space-between; background: white; }
    .ticket-head { display:flex; justify-content:space-between; align-items:center; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 12px; }
    .ticket-items { flex: 1; overflow-y: auto; }
    .t-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 12.5px; }
    .totals-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin: 12px 0; }
    .tot-row { display: flex; justify-content: space-between; font-size: 12px; color: #475569; margin-bottom: 4px; }
    .grand-total { display: flex; justify-content: space-between; font-size: 16px; font-weight: 900; color: #1e293b; border-top: 1px solid #cbd5e1; padding-top: 6px; margin-top: 6px; }
    .tender-grid { display: grid; grid-template-columns: 1fr 1fr 1.2fr; gap: 8px; }
    .btn-tender { padding: 12px; border-radius: 6px; font-size: 12.5px; font-weight: bold; border: none; cursor: pointer; color: white; text-align: center; }
    .btn-cash { background: #0284c7; }
    .btn-card { background: #475569; }
    .btn-upi { background: #16a34a; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="pos-header">
      <div class="pos-title">🌿 PREMVATI TOUCH POS - CASHIER PORTAL</div>
      <div class="pos-meta">
        <span>📍 Branch: SG Highway</span>
        <span>👤 Cashier: Ramesh P.</span>
        <span class="status-online">● SOCKET ONLINE</span>
      </div>
    </div>

    <div class="pos-body">
      <!-- Menu Grid -->
      <div class="menu-side">
        <div class="pos-cats">
          <div class="p-cat p-cat-active">🍱 All Items</div>
          <div class="p-cat">Thalis</div>
          <div class="p-cat">Farsan</div>
          <div class="p-cat">Farali Fasting</div>
          <div class="p-cat">Sweets &amp; Drinks</div>
        </div>

        <div class="pos-grid">
          <div class="pos-card">
            <h4>Premvati Gujarati Thali</h4>
            <span class="card-price">₹180.00</span>
          </div>
          <div class="pos-card">
            <h4>Crispy Handvo</h4>
            <span class="card-price">₹90.00</span>
          </div>
          <div class="pos-card">
            <h4>Surati Khaman Platter</h4>
            <span class="card-price">₹70.00</span>
          </div>
          <div class="pos-card">
            <h4>Farali Sabudana Khichdi</h4>
            <span class="card-price">₹120.00</span>
          </div>
          <div class="pos-card">
            <h4>Moraiya Kheer Bowl</h4>
            <span class="card-price">₹80.00</span>
          </div>
          <div class="pos-card">
            <h4>Chilled Masala Chas</h4>
            <span class="card-price">₹30.00</span>
          </div>
          <div class="pos-card">
            <h4>Swaminarayan Kaju Curry</h4>
            <span class="card-price">₹190.00</span>
          </div>
          <div class="pos-card">
            <h4>Pure Desi Ghee Mohanthal</h4>
            <span class="card-price">₹110.00</span>
          </div>
          <div class="pos-card">
            <h4>Farali Buff Vada (2 pcs)</h4>
            <span class="card-price">₹75.00</span>
          </div>
        </div>

        <div style="margin-top: 12px; display:flex; justify-content:space-between; align-items:center;">
          <button style="background: #fff7ed; border: 1.5px solid #ea580c; color: #c2410c; padding: 6px 14px; border-radius: 6px; font-size: 11px; font-weight: bold;">
            ⚡ TOGGLE FASTING (FARALI) DAY
          </button>
          <span style="font-size: 11px; color:#64748b;">Active Mode: <b>Regular Sattvic</b></span>
        </div>
      </div>

      <!-- Active Ticket Side -->
      <div class="ticket-side">
        <div>
          <div class="ticket-head">
            <div>
              <div style="font-size: 14px; font-weight: 800; color: #1e293b;">Walk-In Dine-In Ticket</div>
              <div style="font-size: 11px; color: #64748b;">Assigned Table: <b>Table 4 (1st Floor)</b></div>
            </div>
            <span style="font-size: 11px; font-weight:bold; color: #ea580c; background: #fff7ed; padding: 4px 8px; border-radius: 4px;">#ORD-9021</span>
          </div>

          <div class="ticket-items">
            <div class="t-row">
              <span>2x Premvati Gujarati Thali (+ Cow Ghee)</span>
              <span style="font-weight: bold;">₹400.00</span>
            </div>
            <div class="t-row">
              <span>1x Swaminarayan Crispy Handvo</span>
              <span style="font-weight: bold;">₹90.00</span>
            </div>
            <div class="t-row">
              <span>1x Chilled Masala Chas</span>
              <span style="font-weight: bold;">₹30.00</span>
            </div>
          </div>
        </div>

        <div>
          <div class="totals-box">
            <div class="tot-row"><span>Subtotal</span> <span>₹520.00</span></div>
            <div class="tot-row" style="color: #16a34a; font-weight:bold;"><span>Promo Coupon (PREMVATI50)</span> <span>-₹50.00</span></div>
            <div class="tot-row"><span>GST (5% Combined)</span> <span>₹23.50</span></div>
            <div class="grand-total">
              <span>Total Payable</span> <span>₹493.50</span>
            </div>
          </div>

          <div style="font-size: 11px; font-weight: 800; color: #475569; margin-bottom: 6px;">SELECT TENDER PAYMENT</div>
          <div class="tender-grid">
            <button class="btn-tender btn-cash">💵 CASH</button>
            <button class="btn-tender btn-card">💳 CARD</button>
            <button class="btn-tender btn-upi">📱 DYNAMIC UPI QR</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s8_html, '08_cashier_pos_grid.png', 1050, 700);

// ============================================================================
// 9. Cashier Dynamic Bharat UPI QR Screen (800x680)
// ============================================================================
const s9_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: rgba(15,23,42,0.7); padding: 25px; display:flex; justify-content:center; align-items:center; min-height:100vh; }
    .qr-modal { background: white; border-radius: 16px; width: 560px; box-shadow: 0 25px 50px rgba(0,0,0,0.3); border: 2px solid #16a34a; overflow: hidden; text-align: center; }
    .qr-head { background: #16a34a; color: white; padding: 16px 20px; }
    .qr-head h3 { font-size: 17px; font-weight: 800; }
    .qr-body { padding: 25px; }
    .qr-box { display: inline-block; padding: 15px; border: 2px solid #e2e8f0; border-radius: 12px; background: white; margin-bottom: 16px; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
    .qr-pattern { width: 190px; height: 190px; background: repeating-conic-gradient(#000 0% 25%, #fff 0% 50%) 50% / 18px 18px; border: 4px solid #000; }
    .upi-meta { font-size: 13px; color: #475569; margin-bottom: 8px; }
    .upi-amt { font-size: 26px; font-weight: 900; color: #1e293b; margin-bottom: 16px; }
    .upi-apps { display: flex; justify-content: center; gap: 12px; margin-bottom: 20px; }
    .app-badge { font-size: 11px; font-weight: bold; background: #f8fafc; border: 1px solid #cbd5e1; padding: 4px 10px; border-radius: 14px; color: #334155; }
    .actions { display: flex; gap: 12px; justify-content: center; }
    .btn-verify { background: #16a34a; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-size: 13px; font-weight: bold; cursor: pointer; }
    .btn-cancel { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; padding: 12px 20px; border-radius: 8px; font-size: 13px; font-weight: bold; cursor: pointer; }
  </style>
</head>
<body>
  <div class="qr-modal">
    <div class="qr-head">
      <h3>📱 BHARAT DYNAMIC UPI PAYMENT GATEWAY</h3>
      <div style="font-size: 11.5px; opacity: 0.9; margin-top: 2px;">Automatic Webhook Signature Verification Active</div>
    </div>

    <div class="qr-body">
      <div class="qr-box">
        <div class="qr-pattern"></div>
      </div>

      <div class="upi-meta">Scan with any UPI App • Ticket #ORD-9021 (Table 4)</div>
      <div class="upi-amt">₹493.50</div>

      <div class="upi-apps">
        <div class="app-badge">GPay</div>
        <div class="app-badge">PhonePe</div>
        <div class="app-badge">Paytm</div>
        <div class="app-badge">BHIM UPI</div>
        <div class="app-badge">Cred UPI</div>
      </div>

      <div style="font-size: 11.5px; color: #64748b; margin-bottom: 18px;">
        Virtual Payment Address: <b>premvati.baps@upi</b>
      </div>

      <div class="actions">
        <button class="btn-cancel">✖ CANCEL TRANSACTION</button>
        <button class="btn-verify">✅ VERIFY &amp; MARK AS PAID</button>
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s9_html, '09_cashier_upi_qr.png', 720, 680);

// ============================================================================
// 10. Multi-Floor Table Map & 1-Click Vacate (1050x700)
// ============================================================================
const s10_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #0f172a; padding: 20px; }
    .screen { background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; overflow: hidden; }
    .header { background: #ea580c; color: white; padding: 14px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .floor-bar { background: #f8fafc; border-bottom: 1.5px solid #e2e8f0; padding: 12px 24px; display:flex; justify-content:space-between; align-items:center; }
    .floor-tabs { display: flex; gap: 8px; }
    .f-tab { padding: 6px 14px; border-radius: 6px; font-size: 12px; font-weight: bold; border: 1px solid #cbd5e1; background: white; color: #475569; }
    .f-tab-active { background: #0284c7; color: white; border-color: #0284c7; }
    .stats { font-size: 12px; font-weight: bold; color: #334155; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; padding: 20px 24px; }
    .table-box { border-radius: 10px; border: 1.5px solid #cbd5e1; padding: 14px; display:flex; flex-direction:column; justify-content:space-between; height: 160px; }
    .tbl-vacant { background: #f0fdf4; border-color: #86efac; }
    .tbl-occupied { background: #fef2f2; border-color: #fca5a5; }
    .tbl-reserved { background: #fffbeb; border-color: #fde68a; }
    .t-top { display: flex; justify-content: space-between; align-items: center; }
    .t-name { font-size: 15px; font-weight: 900; color: #1e293b; }
    .t-cap { font-size: 11px; font-weight: bold; background: white; padding: 2px 6px; border-radius: 4px; border: 1px solid #cbd5e1; }
    .t-status { font-size: 12px; font-weight: 800; margin-top: 6px; }
    .st-vacant { color: #16a34a; }
    .st-occupied { color: #dc2626; }
    .st-reserved { color: #d97706; }
    .t-info { font-size: 11px; color: #475569; line-height: 1.35; margin-top: 4px; }
    .btn-vacate { background: #16a34a; color: white; border: none; padding: 8px; border-radius: 6px; font-size: 11.5px; font-weight: 800; width: 100%; cursor: pointer; box-shadow: 0 2px 6px rgba(22,163,74,0.3); }
    .btn-assign { background: white; color: #0284c7; border: 1px solid #0284c7; padding: 8px; border-radius: 6px; font-size: 11.5px; font-weight: 800; width: 100%; cursor: pointer; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="header">
      <h2>🍽️ REAL-TIME TABLE OCCUPANCY &amp; MULTI-FLOOR MAP</h2>
      <span style="font-size: 12px;">Branch: SG Highway (Total: 20 Tables)</span>
    </div>

    <div class="floor-bar">
      <div class="floor-tabs">
        <div class="f-tab f-tab-active">🏢 1st Floor Main Hall (10)</div>
        <div class="f-tab">🌳 Ground Floor Garden (6)</div>
        <div class="f-tab">👑 Rooftop VIP Deck (4)</div>
      </div>
      <div class="stats">
        🟢 Vacant: 5 &nbsp;|&nbsp; 🔴 Occupied: 4 &nbsp;|&nbsp; 🟡 Reserved: 1
      </div>
    </div>

    <div class="grid">
      <!-- Table 1 -->
      <div class="table-box tbl-vacant">
        <div>
          <div class="t-top"><span class="t-name">TABLE 1</span> <span class="t-cap">4p</span></div>
          <div class="t-status st-vacant">● VACANT</div>
          <div class="t-info">Ready for walk-in or app seating.</div>
        </div>
        <button class="btn-assign">+ ASSIGN WALK-IN</button>
      </div>

      <!-- Table 2 -->
      <div class="table-box tbl-occupied">
        <div>
          <div class="t-top"><span class="t-name">TABLE 2</span> <span class="t-cap">4p</span></div>
          <div class="t-status st-occupied">● OCCUPIED</div>
          <div class="t-info">Ticket: #ORD-9018<br>Food Cooking in Kitchen</div>
        </div>
        <button style="background: #f1f5f9; border: 1px solid #cbd5e1; color:#475569; padding:6px; font-size:11px; font-weight:bold; border-radius:4px;">VIEW TICKET</button>
      </div>

      <!-- Table 3 -->
      <div class="table-box tbl-occupied">
        <div>
          <div class="t-top"><span class="t-name">TABLE 3</span> <span class="t-cap">4p</span></div>
          <div class="t-status st-occupied">● OCCUPIED</div>
          <div class="t-info">Ticket: #ORD-9020<br>Food Served / Dining</div>
        </div>
        <button class="btn-vacate">1-CLICK VACATE TABLE</button>
      </div>

      <!-- Table 4 -->
      <div class="table-box tbl-occupied" style="border: 2px solid #ea580c;">
        <div>
          <div class="t-top"><span class="t-name">TABLE 4</span> <span class="t-cap">4p</span></div>
          <div class="t-status st-occupied">● OCCUPIED (ACTIVE)</div>
          <div class="t-info">Ticket: #ORD-9021 (₹493.50)<br>Food Served / Guests Eating</div>
        </div>
        <button class="btn-vacate">1-CLICK VACATE TABLE</button>
      </div>

      <!-- Table 5 -->
      <div class="table-box tbl-vacant">
        <div>
          <div class="t-top"><span class="t-name">TABLE 5</span> <span class="t-cap">6p</span></div>
          <div class="t-status st-vacant">● VACANT</div>
          <div class="t-info">Ready for seating.</div>
        </div>
        <button class="btn-assign">+ ASSIGN WALK-IN</button>
      </div>

      <!-- Table 6 -->
      <div class="table-box tbl-vacant">
        <div>
          <div class="t-top"><span class="t-name">TABLE 6</span> <span class="t-cap">6p</span></div>
          <div class="t-status st-vacant">● VACANT</div>
          <div class="t-info">Ready for seating.</div>
        </div>
        <button class="btn-assign">+ ASSIGN WALK-IN</button>
      </div>

      <!-- Table 7 -->
      <div class="table-box tbl-reserved">
        <div>
          <div class="t-top"><span class="t-name">TABLE 7</span> <span class="t-cap">6p</span></div>
          <div class="t-status st-reserved">● RESERVED</div>
          <div class="t-info">Aarav Patel (6 Guests)<br>Time: 07:30 PM Tonight</div>
        </div>
        <button style="background: #fef3c7; border: 1px solid #f59e0b; color:#92400e; padding:6px; font-size:11px; font-weight:bold; border-radius:4px;">SEAT RESERVATION</button>
      </div>

      <!-- Table 8 -->
      <div class="table-box tbl-vacant">
        <div>
          <div class="t-top"><span class="t-name">TABLE 8</span> <span class="t-cap">6p</span></div>
          <div class="t-status st-vacant">● VACANT</div>
          <div class="t-info">Ready for seating.</div>
        </div>
        <button class="btn-assign">+ ASSIGN WALK-IN</button>
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s10_html, '10_cashier_table_map.png', 1050, 680);

// ============================================================================
// 11. Shift Counter Balancing (800x680)
// ============================================================================
const s11_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #f8fafc; padding: 25px; display:flex; justify-content:center; align-items:center; min-height:100vh; }
    .card { background: white; border-radius: 14px; width: 680px; border: 1.5px solid #cbd5e1; box-shadow: 0 10px 25px rgba(0,0,0,0.08); overflow: hidden; }
    .header { background: #0284c7; color: white; padding: 16px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .body { padding: 24px; }
    .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
    .s-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; text-align: center; }
    .s-box .val { font-size: 18px; font-weight: 900; color: #1e293b; margin-top: 4px; }
    .s-box .lbl { font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; }
    .audit-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
    .audit-table th { background: #f1f5f9; padding: 10px 14px; text-align: left; font-size: 11.5px; font-weight: bold; color: #475569; }
    .audit-table td { padding: 10px 14px; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #334155; }
    .balanced-tag { background: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 900; display: inline-flex; align-items: center; gap: 6px; }
    .actions { display: flex; justify-content: flex-end; gap: 12px; }
    .btn-print { background: #0284c7; color: white; border: none; padding: 10px 20px; border-radius: 6px; font-size: 12.5px; font-weight: bold; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h2>📊 CASHIER SHIFT BALANCING &amp; CLOSING AUDIT</h2>
      <span style="font-size: 12px; font-weight: bold;">Shift: Lunch Window</span>
    </div>

    <div class="body">
      <div style="font-size: 12px; color: #64748b; margin-bottom: 16px;">
        Staff Operator: <b>Ramesh Patel (CASHIER)</b> • Date: <b>13 Nov 2026</b> • Branch: <b>SG Highway</b>
      </div>

      <div class="summary-grid">
        <div class="s-box">
          <div class="lbl">Total Tickets</div>
          <div class="val">48</div>
        </div>
        <div class="s-box">
          <div class="lbl">Gross Sales</div>
          <div class="val">₹25,470.00</div>
        </div>
        <div class="s-box">
          <div class="lbl">Drawer Status</div>
          <div class="val" style="color: #16a34a;">0.00 Var</div>
        </div>
      </div>

      <table class="audit-table">
        <thead>
          <tr>
            <th>Payment Channel</th>
            <th>Expected System Sum</th>
            <th>Actual Counted Tender</th>
            <th>Variance</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>💵 Physical Currency in Drawer</td>
            <td>₹8,420.00</td>
            <td>₹8,420.00</td>
            <td style="color: #16a34a;">₹0.00 (Match)</td>
          </tr>
          <tr>
            <td>📱 Dynamic Bharat UPI QR Collections</td>
            <td>₹14,950.00</td>
            <td>₹14,950.00</td>
            <td style="color: #16a34a;">₹0.00 (Match)</td>
          </tr>
          <tr>
            <td>💳 Card Swipe POS Terminal</td>
            <td>₹2,100.00</td>
            <td>₹2,100.00</td>
            <td style="color: #16a34a;">₹0.00 (Match)</td>
          </tr>
        </tbody>
      </table>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top: 10px;">
        <div class="balanced-tag">✅ SHIFT PERFECTLY BALANCED - NO DISCREPANCY</div>
        <div class="actions">
          <button class="btn-print">🖨️ PRINT SHIFT AUDIT SLIP</button>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s11_html, '11_cashier_shift_counter.png', 780, 650);

console.log('Cashier batch rendered successfully!');
