const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const SCREENSHOTS_DIR = path.join(__dirname, 'screenshots');
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function renderHtmlToPng(html, filename, width = 1100, height = 750) {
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

// Common styles
const baseStyle = `
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
  body { background: #f1f5f9; padding: 20px; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
  .screen-container { width: 100%; max-width: 1020px; background: #ffffff; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); border: 1px solid #cbd5e1; overflow: hidden; }
  .app-header { background: #ea580c; color: white; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; font-weight: bold; }
  .app-header h1 { font-size: 18px; display: flex; align-items: center; gap: 8px; }
  .badge { padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
  .badge-green { background: #dcfce7; color: #15803d; }
  .badge-orange { background: #ffedd5; color: #c2410c; }
  .badge-red { background: #fee2e2; color: #b91c1c; }
  .badge-blue { background: #e0f2fe; color: #0369a1; }
  .btn { padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; border: none; transition: 0.2s; }
  .btn-primary { background: #ea580c; color: white; }
  .btn-success { background: #16a34a; color: white; }
  .btn-outline { background: white; border: 1px solid #cbd5e1; color: #334155; }
  .card { background: white; border-radius: 8px; border: 1px solid #e2e8f0; padding: 16px; }
`;

console.log('Starting screenshot generation batch 1...');
