const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const SCREENSHOTS_DIR = path.join(__dirname, 'screenshots');
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function renderHtmlToPng(html, filename, width = 1000, height = 700) {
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
// 1. Customer Login & OTP Screen (Mobile Phone Format: 420x760)
// ============================================================================
const s1_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #e2e8f0; display:flex; justify-content:center; align-items:center; min-height:100vh; padding:15px; }
    .phone { width: 380px; height: 700px; background: #ffffff; border-radius: 28px; box-shadow: 0 15px 35px rgba(0,0,0,0.2); border: 8px solid #1e293b; overflow: hidden; display: flex; flex-direction: column; position: relative; }
    .notch { width: 140px; height: 18px; background: #1e293b; border-radius: 0 0 12px 12px; margin: 0 auto; }
    .header-bar { background: #ea580c; color: white; padding: 25px 20px 20px; text-align: center; }
    .header-bar h2 { font-size: 20px; font-weight: 800; letter-spacing: 0.5px; }
    .header-bar p { font-size: 11px; opacity: 0.9; margin-top: 4px; }
    .content { padding: 25px 20px; flex: 1; display:flex; flex-direction:column; justify-content:space-between; }
    .tag { display: inline-flex; align-items: center; gap: 5px; background: #fef3c7; color: #92400e; padding: 6px 12px; border-radius: 16px; font-size: 11px; font-weight: bold; margin-bottom: 20px; border: 1px solid #fde68a; }
    .input-group label { display: block; font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 6px; }
    .phone-input { display: flex; border: 1.5px solid #cbd5e1; border-radius: 8px; overflow: hidden; margin-bottom: 20px; }
    .phone-prefix { background: #f8fafc; padding: 10px 12px; font-size: 13px; font-weight: 600; color: #334155; border-right: 1px solid #cbd5e1; }
    .phone-field { flex: 1; border: none; padding: 10px 12px; font-size: 14px; font-weight: bold; color: #1e293b; outline: none; }
    .otp-label { font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 8px; }
    .otp-boxes { display: flex; gap: 8px; justify-content: space-between; margin-bottom: 12px; }
    .otp-box { width: 44px; height: 48px; border: 1.5px solid #ea580c; border-radius: 8px; background: #fff7ed; text-align: center; line-height: 48px; font-size: 20px; font-weight: bold; color: #ea580c; }
    .otp-resend { font-size: 11px; color: #64748B; text-align: right; margin-bottom: 25px; }
    .otp-resend a { color: #ea580c; text-decoration: none; font-weight: bold; }
    .btn-verify { background: #ea580c; color: white; width: 100%; padding: 14px; border-radius: 10px; font-size: 14px; font-weight: bold; border: none; box-shadow: 0 4px 12px rgba(234,88,12,0.3); }
    .footer-note { text-align: center; font-size: 10.5px; color: #64748b; line-height: 1.5; padding: 10px; background: #f8fafc; border-radius: 8px; border: 1px dashed #cbd5e1; }
  </style>
</head>
<body>
  <div class="phone">
    <div class="notch"></div>
    <div class="header-bar">
      <h2>🌿 PREMVATI</h2>
      <p>Pure Sattvic &amp; Farali Food Ordering</p>
    </div>
    <div class="content">
      <div>
        <div style="text-align: center;">
          <div class="tag">🕉️ 100% Onion-Garlic Free Promise</div>
        </div>
        <h3 style="font-size: 17px; color: #1e293b; margin-bottom: 6px;">Sign In to Dine</h3>
        <p style="font-size: 12px; color: #64748b; margin-bottom: 20px;">Enter your phone number to receive a secure one-time OTP</p>

        <div class="input-group">
          <label>Mobile Number</label>
          <div class="phone-input">
            <span class="phone-prefix">+91</span>
            <input type="text" class="phone-field" value="98765 43210" readonly>
          </div>
        </div>

        <div class="otp-label">Enter 6-Digit Verification Code</div>
        <div class="otp-boxes">
          <div class="otp-box">1</div>
          <div class="otp-box">2</div>
          <div class="otp-box">3</div>
          <div class="otp-box">4</div>
          <div class="otp-box">5</div>
          <div class="otp-box">6</div>
        </div>
        <div class="otp-resend">Auto-verified via SMS • <a href="#">Resend OTP in 24s</a></div>

        <button class="btn-verify">VERIFY OTP &amp; EXPLORE MENU →</button>
      </div>

      <div class="footer-note">
        🔒 <b>Stateless JWT Security</b><br>
        Your session is cryptographically secured with role-based access control.
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s1_html, '01_customer_login.png', 450, 780);

// ============================================================================
// 2. Customer Home & Sattvic/Farali Menu (Web/Tablet Format: 1020x720)
// ============================================================================
const s2_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #f8fafc; padding: 15px; }
    .screen { background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; box-shadow: 0 10px 25px rgba(0,0,0,0.06); overflow: hidden; }
    .top-nav { background: #ffffff; padding: 12px 24px; border-bottom: 1.5px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; }
    .logo-area { display: flex; align-items: center; gap: 12px; }
    .brand { font-size: 20px; font-weight: 900; color: #ea580c; letter-spacing: 0.5px; }
    .branch-select { font-size: 13px; font-weight: bold; background: #fff7ed; color: #c2410c; padding: 6px 14px; border-radius: 20px; border: 1px solid #ffedd5; }
    .cart-pill { background: #16a34a; color: white; padding: 7px 16px; border-radius: 20px; font-size: 13px; font-weight: bold; display: flex; align-items: center; gap: 8px; }
    .slot-banner { background: #fffbeb; border-bottom: 1.5px solid #fef3c7; padding: 10px 24px; display:flex; justify-content:space-between; align-items:center; font-size: 12px; font-weight: 600; color: #92400e; }
    .slot-badge { background: #f59e0b; color: white; padding: 3px 8px; border-radius: 4px; font-size: 10.5px; margin-right: 6px; }
    .search-row { padding: 14px 24px; background: white; }
    .search-box { width: 100%; padding: 10px 16px; border-radius: 8px; border: 1.5px solid #cbd5e1; font-size: 13px; color: #475569; background: #f8fafc; }
    .cat-bar { display: flex; gap: 10px; padding: 0 24px 14px; overflow-x: auto; }
    .cat-pill { padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: bold; border: 1px solid #cbd5e1; background: white; color: #475569; }
    .cat-active { background: #ea580c; color: white; border-color: #ea580c; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; padding: 10px 24px 24px; }
    .dish-card { border: 1.5px solid #e2e8f0; border-radius: 10px; overflow: hidden; background: white; box-shadow: 0 2px 6px rgba(0,0,0,0.03); display: flex; flex-direction: column; }
    .dish-img { width: 100%; height: 130px; object-fit: cover; }
    .dish-info { padding: 12px; flex: 1; display:flex; flex-direction:column; justify-content:space-between; }
    .veg-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: bold; color: #16a34a; margin-bottom: 4px; }
    .dish-title { font-size: 14px; font-weight: bold; color: #1e293b; margin-bottom: 4px; }
    .dish-desc { font-size: 11px; color: #64748b; margin-bottom: 10px; line-height: 1.35; height: 30px; overflow:hidden; }
    .card-footer { display: flex; justify-content: space-between; align-items: center; }
    .price { font-size: 15px; font-weight: 800; color: #1e293b; }
    .btn-add { background: #ea580c; color: white; border: none; padding: 6px 14px; border-radius: 6px; font-size: 12px; font-weight: bold; cursor: pointer; }
  </style>
</head>
<body>
  <div class="screen">
    <div class="top-nav">
      <div class="logo-area">
        <span class="brand">🌿 PREMVATI</span>
        <span class="branch-select">📍 SG Highway, Ahmedabad ▾</span>
      </div>
      <div style="display:flex; gap:12px; align-items:center;">
        <span style="font-size: 12px; color:#64748b;">Table 4 (Dine-In)</span>
        <div class="cart-pill">🛒 Cart (2) • ₹360</div>
      </div>
    </div>

    <div class="slot-banner">
      <div><span class="slot-badge">ACTIVE</span> ⏰ <b>Lunch Hours Open</b> (11:30 AM - 03:30 PM)</div>
      <div>🕉️ Fasting Mode: <span style="color:#15803d; font-weight:bold;">Regular Sattvic Active</span></div>
    </div>

    <div class="search-row">
      <input type="text" class="search-box" value="🔍 Search authentic Gujarati Thalis, Farali items, Sweets, and Farsan..." readonly>
    </div>

    <div class="cat-bar">
      <div class="cat-pill cat-active">🍱 All Dishes</div>
      <div class="cat-pill">👑 Royal Thalis</div>
      <div class="cat-pill">🥨 Farsan / Snacks</div>
      <div class="cat-pill">🚩 Farali (Fasting)</div>
      <div class="cat-pill">🍧 Traditional Sweets</div>
      <div class="cat-pill">🥛 Beverages</div>
    </div>

    <div class="grid">
      <!-- Dish 1 -->
      <div class="dish-card">
        <img class="dish-img" src="file:///D:/Premvati/premvati-backend/uploads/dishes/gujarati_thali.jpg" />
        <div class="dish-info">
          <div>
            <div class="veg-badge">🟢 100% PURE SATTVIC</div>
            <div class="dish-title">Premvati Special Gujarati Thali</div>
            <div class="dish-desc">4 Phulka Rotli, 2 Seasonal Sabzi, Gujarati Dal, Rice, Salad &amp; Chas.</div>
          </div>
          <div class="card-footer">
            <span class="price">₹180.00</span>
            <button class="btn-add">+ ADD TO CART</button>
          </div>
        </div>
      </div>

      <!-- Dish 2 -->
      <div class="dish-card">
        <img class="dish-img" src="file:///D:/Premvati/premvati-backend/uploads/dishes/handvo.jpg" />
        <div class="dish-info">
          <div>
            <div class="veg-badge">🟢 100% PURE SATTVIC</div>
            <div class="dish-title">Swaminarayan Crispy Handvo</div>
            <div class="dish-desc">Traditional baked savory lentil cake seasoned with mustard seeds.</div>
          </div>
          <div class="card-footer">
            <span class="price">₹90.00</span>
            <button class="btn-add">+ ADD TO CART</button>
          </div>
        </div>
      </div>

      <!-- Dish 3 -->
      <div class="dish-card">
        <img class="dish-img" src="file:///D:/Premvati/premvati-backend/uploads/dishes/khaman_dhokla.jpg" />
        <div class="dish-info">
          <div>
            <div class="veg-badge">🟢 100% PURE SATTVIC</div>
            <div class="dish-title">Special Surati Khaman Dhokla</div>
            <div class="dish-desc">Puff steamed gram flour bites with fresh coriander and green chili tadka.</div>
          </div>
          <div class="card-footer">
            <span class="price">₹70.00</span>
            <button class="btn-add">+ ADD TO CART</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s2_html, '02_customer_home_menu.png', 1020, 680);

// ============================================================================
// 3. Daily Special Offer Dialog & Farali Fasting Banner (1020x700)
// ============================================================================
const s3_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: rgba(15,23,42,0.6); padding: 30px; display:flex; justify-content:center; align-items:center; min-height:100vh; }
    .dialog { background: white; border-radius: 16px; width: 680px; box-shadow: 0 25px 50px rgba(0,0,0,0.3); border: 2px solid #ea580c; overflow: hidden; }
    .dialog-header { background: #ea580c; color: white; padding: 16px 20px; display:flex; justify-content:space-between; align-items:center; }
    .dialog-header h3 { font-size: 17px; font-weight: 800; }
    .fasting-banner { background: #fef2f2; border-bottom: 2px solid #fee2e2; padding: 12px 20px; display:flex; align-items:center; gap: 10px; font-size: 12px; color: #991b1b; font-weight: bold; }
    .dialog-body { padding: 24px; display: flex; gap: 20px; }
    .offer-img { width: 220px; height: 180px; object-fit: cover; border-radius: 10px; border: 1.5px solid #cbd5e1; }
    .offer-details { flex: 1; }
    .highlight-pill { background: #fef3c7; color: #b45309; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 800; display: inline-block; margin-bottom: 8px; }
    .offer-title { font-size: 18px; font-weight: 900; color: #1e293b; margin-bottom: 8px; }
    .offer-desc { font-size: 12px; color: #475569; line-height: 1.5; margin-bottom: 16px; }
    .coupon-box { background: #fff7ed; border: 1.5px dashed #ea580c; border-radius: 8px; padding: 10px 14px; display:flex; justify-content:space-between; align-items:center; margin-bottom: 16px; }
    .coupon-code { font-size: 16px; font-weight: 900; color: #c2410c; letter-spacing: 1px; }
    .btn-apply { background: #ea580c; color: white; border: none; padding: 8px 14px; border-radius: 6px; font-size: 12px; font-weight: bold; cursor: pointer; }
    .dialog-actions { padding: 14px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; display:flex; justify-content:flex-end; gap: 12px; }
    .btn-close { background: white; border: 1px solid #cbd5e1; color: #475569; padding: 8px 16px; border-radius: 6px; font-size: 12px; font-weight: bold; }
    .btn-primary { background: #16a34a; color: white; border: none; padding: 8px 20px; border-radius: 6px; font-size: 12px; font-weight: bold; }
  </style>
</head>
<body>
  <div class="dialog">
    <div class="dialog-header">
      <h3>🚩 TODAY'S FASTING &amp; SATTVIC CELEBRATION SPECIAL</h3>
      <span style="font-size: 18px; cursor: pointer;">✕</span>
    </div>

    <div class="fasting-banner">
      <span style="font-size: 18px;">🕉️</span>
      <div>
        <b>EKADASHI / SOMVAR FASTING NOTICE:</b> Fasting filter is available for this branch.
        Regular grain items are automatically suppressed when Fasting Mode is toggled.
      </div>
    </div>

    <div class="dialog-body">
      <img class="offer-img" src="file:///D:/Premvati/premvati-backend/uploads/dishes/sabudana_khichdi.jpg" />
      <div class="offer-details">
        <span class="highlight-pill">⭐ FESTIVE HIGHLIGHT: FLAT 20% DISCOUNT</span>
        <div class="offer-title">Somvar Mahadev Farali Feast</div>
        <div class="offer-desc">
          Prepared using pure cow desi ghee, Himalayan rock salt (sendha namak), and roasted peanuts.
          Includes fresh Sabudana Khichdi, Farali Pattice, Moraiya Kheer, and Sweet Curd.
        </div>

        <div class="coupon-box">
          <div>
            <div style="font-size: 10px; color: #9a3412; font-weight: bold;">PROMOTIONAL VOUCHER</div>
            <div class="coupon-code">SOMVAR20</div>
          </div>
          <button class="btn-apply">APPLY CODE</button>
        </div>
      </div>
    </div>

    <div class="dialog-actions">
      <button class="btn-close">Remind Me Later</button>
      <button class="btn-primary">EXPLORE TODAY'S MENU →</button>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s3_html, '03_daily_special_modal.png', 800, 600);

// ============================================================================
// 4. Dish Detail & Add-on Customization Modal (800x680)
// ============================================================================
const s4_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: rgba(15,23,42,0.6); padding: 20px; display:flex; justify-content:center; align-items:center; min-height:100vh; }
    .modal { background: white; border-radius: 14px; width: 620px; box-shadow: 0 20px 40px rgba(0,0,0,0.25); overflow: hidden; border: 1px solid #cbd5e1; }
    .modal-head { display:flex; gap: 16px; padding: 20px; border-bottom: 1.5px solid #e2e8f0; background: #fff7ed; }
    .dish-thumb { width: 130px; height: 110px; object-fit: cover; border-radius: 8px; border: 1.5px solid #fed7aa; }
    .dish-meta h3 { font-size: 17px; font-weight: 800; color: #1e293b; margin-bottom: 4px; }
    .dish-meta .tags { display: flex; gap: 8px; font-size: 10.5px; font-weight: bold; margin-bottom: 6px; }
    .tag-veg { background: #dcfce7; color: #15803d; padding: 2px 8px; border-radius: 4px; }
    .tag-time { background: #f1f5f9; color: #475569; padding: 2px 8px; border-radius: 4px; }
    .modal-body { padding: 20px; }
    .section-title { font-size: 13px; font-weight: 800; color: #1e293b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; }
    .addon-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 8px; font-size: 13px; font-weight: 600; color: #334155; }
    .addon-item:hover { background: #f8fafc; }
    .addon-checked { background: #f0fdf4; border-color: #86efac; color: #166534; }
    .custom-inst { width: 100%; padding: 10px 12px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 12px; margin-bottom: 16px; font-family: inherit; }
    .footer-bar { padding: 14px 20px; background: #f8fafc; border-top: 1.5px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; }
    .qty-stepper { display: flex; align-items: center; border: 1.5px solid #ea580c; border-radius: 8px; overflow: hidden; background: white; }
    .qty-btn { background: #fff7ed; color: #ea580c; border: none; width: 32px; height: 32px; font-weight: bold; font-size: 15px; cursor: pointer; }
    .qty-val { width: 36px; text-align: center; font-weight: 800; font-size: 13px; color: #1e293b; }
    .btn-confirm { background: #ea580c; color: white; border: none; padding: 10px 24px; border-radius: 8px; font-size: 13px; font-weight: bold; cursor: pointer; box-shadow: 0 4px 12px rgba(234,88,12,0.3); }
  </style>
</head>
<body>
  <div class="modal">
    <div class="modal-head">
      <img class="dish-thumb" src="file:///D:/Premvati/premvati-backend/uploads/dishes/gujarati_thali.jpg" />
      <div class="dish-meta">
        <h3>Premvati Special Gujarati Thali</h3>
        <div class="tags">
          <span class="tag-veg">🟢 PURE SATTVIC</span>
          <span class="tag-time">⏱️ ~15 mins prep</span>
          <span style="color:#eab308;">★ 4.9 (480 reviews)</span>
        </div>
        <p style="font-size: 11.5px; color:#475569; line-height:1.4;">
          Traditional Sattvic lunch with 4 Phulka Rotlis, 2 Seasonal Sabzi, Gujarati Dal, Rice, Salad &amp; Chas.
        </p>
      </div>
    </div>

    <div class="modal-body">
      <div class="section-title">Customize Add-ons &amp; Extras</div>

      <div class="addon-item addon-checked">
        <div><input type="checkbox" checked> &nbsp; Extra Pure Cow Desi Ghee on Rotlis</div>
        <div style="font-weight: 800;">+₹20.00</div>
      </div>

      <div class="addon-item addon-checked">
        <div><input type="checkbox" checked> &nbsp; Extra Glass of Chilled Masala Chas</div>
        <div style="font-weight: 800;">+₹30.00</div>
      </div>

      <div class="addon-item">
        <div><input type="checkbox"> &nbsp; Additional Bowl of Sweet Gujarati Dal</div>
        <div style="font-weight: 800;">+₹35.00</div>
      </div>

      <div class="addon-item">
        <div><input type="checkbox"> &nbsp; Extra Surati Khaman Piece (2 pcs)</div>
        <div style="font-weight: 800;">+₹25.00</div>
      </div>

      <div class="section-title" style="margin-top: 14px;">Special Cooking Instruction</div>
      <input type="text" class="custom-inst" value="Mild sweet dal preferred, please add green chillies separately." readonly>
    </div>

    <div class="footer-bar">
      <div class="qty-stepper">
        <button class="qty-btn">-</button>
        <span class="qty-val">1</span>
        <button class="qty-btn">+</button>
      </div>

      <div>
        <span style="font-size: 11px; color:#64748b; margin-right: 12px;">Total: <b>₹230.00</b></span>
        <button class="btn-confirm">CONFIRM &amp; ADD TO CART</button>
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s4_html, '04_dish_detail_modal.png', 720, 680);

// ============================================================================
// 5. Customer Cart & Dynamic Payment Checkout (1000x720)
// ============================================================================
const s5_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #f8fafc; padding: 20px; }
    .screen { max-width: 960px; margin: 0 auto; background: white; border-radius: 12px; border: 1.5px solid #cbd5e1; box-shadow: 0 10px 25px rgba(0,0,0,0.06); overflow: hidden; }
    .header { background: #ea580c; color: white; padding: 14px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 18px; font-weight: 800; }
    .layout { display: grid; grid-template-columns: 1.3fr 1fr; gap: 24px; padding: 24px; }
    .section-head { font-size: 13px; font-weight: 800; color: #1e293b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1.5px solid #e2e8f0; }
    .order-type-bar { display: flex; gap: 12px; margin-bottom: 16px; }
    .type-btn { flex: 1; padding: 10px; border: 1.5px solid #cbd5e1; border-radius: 8px; text-align: center; font-size: 12px; font-weight: bold; color: #475569; background: white; }
    .type-active { border-color: #ea580c; background: #fff7ed; color: #c2410c; }
    .cart-item { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f1f5f9; }
    .item-title { font-size: 13.5px; font-weight: 700; color: #1e293b; }
    .item-sub { font-size: 11px; color: #64748b; margin-top: 2px; }
    .item-price { font-size: 14px; font-weight: 800; color: #1e293b; }
    .bill-card { background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 18px; }
    .bill-row { display: flex; justify-content: space-between; font-size: 12.5px; color: #475569; margin-bottom: 8px; }
    .bill-row-total { display: flex; justify-content: space-between; font-size: 16px; font-weight: 900; color: #1e293b; padding-top: 10px; border-top: 1.5px solid #cbd5e1; margin-top: 10px; }
    .coupon-row { display: flex; gap: 8px; margin: 14px 0; }
    .coupon-input { flex: 1; padding: 8px 12px; border: 1.5px solid #86efac; background: #f0fdf4; border-radius: 6px; font-size: 12px; font-weight: bold; color: #166534; }
    .pay-methods { display: flex; flex-direction: column; gap: 8px; margin-top: 14px; }
    .pay-card { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .pay-selected { border-color: #ea580c; background: #fff7ed; color: #c2410c; font-weight: bold; }
    .btn-checkout { background: #16a34a; color: white; border: none; width: 100%; padding: 14px; border-radius: 8px; font-size: 14px; font-weight: 800; cursor: pointer; margin-top: 16px; box-shadow: 0 4px 12px rgba(22,163,74,0.3); }
  </style>
</head>
<body>
  <div class="screen">
    <div class="header">
      <h2>🛒 YOUR DINING CART &amp; CHECKOUT</h2>
      <span style="font-size: 12px;">Branch: SG Highway, Ahmedabad</span>
    </div>

    <div class="layout">
      <!-- Left: Items & Table -->
      <div>
        <div class="section-head">Fulfillment Mode &amp; Table Number</div>
        <div class="order-type-bar">
          <div class="type-btn type-active">🍽️ Dine-In Seated (Table 4)</div>
          <div class="type-btn">🛍️ Takeaway Counter Pickup</div>
        </div>

        <div class="section-head" style="margin-top: 20px;">Review Order Items (2 Items)</div>
        
        <div class="cart-item">
          <div>
            <div class="item-title">2x Premvati Special Gujarati Thali</div>
            <div class="item-sub">• Add-on: Extra Cow Desi Ghee (2) (+₹40)<br>• Add-on: Chilled Masala Chas (1) (+₹30)</div>
          </div>
          <div class="item-price">₹430.00</div>
        </div>

        <div class="cart-item">
          <div>
            <div class="item-title">1x Swaminarayan Crispy Handvo</div>
            <div class="item-sub">• Mild tadka, served with sweet dates chutney</div>
          </div>
          <div class="item-price">₹90.00</div>
        </div>

        <div style="font-size: 11px; color: #16a34a; font-weight: bold; margin-top: 14px;">
          ✅ Kitchen Slot: LUNCH PRODUCTION QUEUE ACTIVE
        </div>
      </div>

      <!-- Right: Bill & Payment -->
      <div>
        <div class="section-head">Bill Breakdown &amp; Payment</div>

        <div class="bill-card">
          <div class="bill-row"><span>Item Subtotal</span> <span>₹520.00</span></div>
          <div class="bill-row" style="color: #16a34a; font-weight: bold;">
            <span>Coupon Promo (PREMVATI50)</span> <span>-₹50.00</span>
          </div>
          <div class="bill-row"><span>Taxable Net Amount</span> <span>₹470.00</span></div>
          <div class="bill-row"><span>CGST (2.5%)</span> <span>₹11.75</span></div>
          <div class="bill-row"><span>SGST (2.5%)</span> <span>₹11.75</span></div>
          <div class="bill-row-total">
            <span>Payable Total</span> <span>₹493.50</span>
          </div>

          <div class="pay-methods">
            <div class="pay-card pay-selected">
              <span>📱</span> <span>Dynamic Bharat UPI QR (Instant)</span>
            </div>
            <div class="pay-card">
              <span>💳</span> <span>Razorpay / Debit Card / Net Banking</span>
            </div>
            <div class="pay-card">
              <span>💵</span> <span>Pay with Cash at Billing Counter</span>
            </div>
          </div>

          <button class="btn-checkout">PROCEED TO PAY ₹493.50 →</button>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s5_html, '05_customer_cart_checkout.png', 1000, 680);

// ============================================================================
// 6. Live Order Status Tracker (KDS Sync: 800x720)
// ============================================================================
const s6_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #f8fafc; padding: 20px; display:flex; justify-content:center; align-items:center; min-height:100vh; }
    .card { background: white; border-radius: 14px; width: 680px; border: 1.5px solid #cbd5e1; box-shadow: 0 10px 25px rgba(0,0,0,0.08); overflow: hidden; }
    .header { background: #ea580c; color: white; padding: 16px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .ticket-badge { background: white; color: #ea580c; font-size: 12px; font-weight: 900; padding: 4px 10px; border-radius: 6px; }
    .body { padding: 24px; }
    .meta-bar { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 8px; padding: 10px 16px; display:flex; justify-content:space-between; font-size: 12px; font-weight: bold; color: #9a3412; margin-bottom: 24px; }
    
    /* Stepper */
    .stepper { display: flex; flex-direction: column; gap: 20px; position: relative; padding-left: 20px; }
    .stepper::before { content: ''; position: absolute; left: 34px; top: 15px; bottom: 25px; width: 3px; background: #e2e8f0; }
    .step-item { display: flex; gap: 16px; position: relative; z-index: 1; }
    .step-icon { width: 32px; height: 32px; border-radius: 50%; display: flex; justify-content: center; align-items: center; font-size: 14px; font-weight: bold; background: white; border: 3px solid #cbd5e1; color: #64748b; }
    .step-done { border-color: #16a34a; background: #dcfce7; color: #16a34a; }
    .step-active { border-color: #ea580c; background: #ea580c; color: white; box-shadow: 0 0 0 4px #ffedd5; }
    .step-text h4 { font-size: 14px; font-weight: 800; color: #1e293b; }
    .step-text p { font-size: 11.5px; color: #64748b; margin-top: 2px; }
    
    .dish-summary { margin-top: 24px; padding: 14px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; }
    .dish-summary h5 { font-size: 12px; font-weight: 800; color: #475569; text-transform: uppercase; margin-bottom: 8px; }
    .action-row { display: flex; gap: 12px; margin-top: 20px; }
    .btn-append { flex: 1; background: #fff7ed; border: 1.5px solid #ea580c; color: #c2410c; padding: 10px; border-radius: 8px; font-size: 12px; font-weight: bold; cursor: pointer; }
    .btn-invoice { flex: 1; background: #f1f5f9; border: 1.5px solid #cbd5e1; color: #334155; padding: 10px; border-radius: 8px; font-size: 12px; font-weight: bold; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h2>LIVE KDS ORDER TRACKING</h2>
      <span class="ticket-badge">TICKET #ORD-9021</span>
    </div>

    <div class="body">
      <div class="meta-bar">
        <span>📍 Branch: SG Highway</span>
        <span>🍽️ Dine-In Table 4</span>
        <span>⏱️ Est. Cook Time: ~12 Mins</span>
      </div>

      <div class="stepper">
        <div class="step-item">
          <div class="step-icon step-done">✓</div>
          <div class="step-text">
            <h4>Order Received at Kitchen</h4>
            <p>12:45 PM • Ticket generated and printed digitally on Chef KDS monitor.</p>
          </div>
        </div>

        <div class="step-item">
          <div class="step-icon step-active">👨‍🍳</div>
          <div class="step-text">
            <h4>Kitchen Preparing Your Meal</h4>
            <p>12:47 PM • Head Chef started rolling hot Phulkas &amp; plating Gujarati Thali.</p>
          </div>
        </div>

        <div class="step-item">
          <div class="step-icon">3</div>
          <div class="step-text">
            <h4>Ready for Pickup / Table Delivery</h4>
            <p>Food plated hot at service pass counter. Runner dispatching to Table 4.</p>
          </div>
        </div>

        <div class="step-item">
          <div class="step-icon">4</div>
          <div class="step-text">
            <h4>Completed &amp; Served</h4>
            <p>Enjoy your sacred Sattvic meal! You may append dishes anytime while dining.</p>
          </div>
        </div>
      </div>

      <div class="dish-summary">
        <h5>Dishes on this Seated Ticket</h5>
        <div style="font-size: 12px; color:#1e293b; font-weight:600; line-height:1.6;">
          • 2x Premvati Special Gujarati Thali (+ Cow Desi Ghee)<br>
          • 1x Swaminarayan Crispy Handvo Platter<br>
          • 1x Chilled Masala Chas • <b>Paid: ₹493.50 [UPI SUCCESS]</b>
        </div>
      </div>

      <div class="action-row">
        <button class="btn-append">+ APPEND EXTRA DISHES TO TABLE</button>
        <button class="btn-invoice">🧾 DOWNLOAD GST TAX INVOICE</button>
      </div>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s6_html, '06_order_tracking_kds.png', 780, 700);

// ============================================================================
// 7. Table Reservation Screen (800x700)
// ============================================================================
const s7_html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #f8fafc; padding: 20px; display:flex; justify-content:center; align-items:center; min-height:100vh; }
    .card { background: white; border-radius: 14px; width: 720px; border: 1.5px solid #cbd5e1; box-shadow: 0 10px 25px rgba(0,0,0,0.06); overflow: hidden; }
    .header { background: #ea580c; color: white; padding: 16px 24px; display:flex; justify-content:space-between; align-items:center; }
    .header h2 { font-size: 17px; font-weight: 800; }
    .body { padding: 24px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
    .field label { display: block; font-size: 12px; font-weight: 700; color: #475569; margin-bottom: 6px; }
    .field input, .field select { width: 100%; padding: 10px 12px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 13px; font-weight: 600; color: #1e293b; background: white; }
    .smart-engine-box { background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 10px; padding: 14px 18px; margin: 18px 0; display:flex; align-items:center; gap: 14px; }
    .engine-icon { font-size: 26px; }
    .engine-title { font-size: 13.5px; font-weight: 800; color: #166534; }
    .engine-desc { font-size: 11.5px; color: #15803d; margin-top: 2px; }
    .btn-reserve { background: #ea580c; color: white; border: none; width: 100%; padding: 14px; border-radius: 8px; font-size: 14px; font-weight: 800; cursor: pointer; box-shadow: 0 4px 12px rgba(234,88,12,0.3); }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h2>🍽️ ADVANCE DINING TABLE RESERVATION</h2>
      <span style="font-size: 12px; font-weight: bold;">SG Highway, Ahmedabad</span>
    </div>

    <div class="body">
      <div class="form-grid">
        <div class="field">
          <label>Full Name</label>
          <input type="text" value="Aarav Patel" readonly>
        </div>
        <div class="field">
          <label>Contact Phone (for SMS Token)</label>
          <input type="text" value="+91 98765 43210" readonly>
        </div>
        <div class="field">
          <label>Reservation Date</label>
          <input type="text" value="15-Nov-2026 (Sunday)" readonly>
        </div>
        <div class="field">
          <label>Meal Slot &amp; Time Window</label>
          <select disabled><option>Dinner Window (07:30 PM - 09:30 PM)</option></select>
        </div>
        <div class="field">
          <label>Number of Guests (Party Size)</label>
          <select disabled><option>6 Guests (Family Table)</option></select>
        </div>
        <div class="field">
          <label>Floor / Hall Preference</label>
          <select disabled><option>1st Floor Main Hall (AC)</option></select>
        </div>
      </div>

      <div class="smart-engine-box">
        <span class="engine-icon">⚡</span>
        <div>
          <div class="engine-title">SMART CAPACITY ENGINE MATCH SUCCESS</div>
          <div class="engine-desc">
            Allocated <b>Table 14</b> (Capacity: 6 Persons) on 1st Floor. Zero wait time guaranteed upon arrival.
          </div>
        </div>
      </div>

      <button class="btn-reserve">CONFIRM RESERVATION &amp; GENERATE PASS →</button>
    </div>
  </div>
</body>
</html>`;
renderHtmlToPng(s7_html, '07_table_reservation.png', 780, 650);

console.log('Customer batch rendered successfully!');
