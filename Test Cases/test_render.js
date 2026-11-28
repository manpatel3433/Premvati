const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const testHtml = `<!DOCTYPE html>
<html>
<body style="margin:0; background:#f8fafc; font-family:Arial;">
  <div style="padding:20px; text-align:center;">
    <h1 style="color:#1e3a8a;">Test Dish Render</h1>
    <img src="file:///D:/Premvati/premvati-backend/uploads/dishes/gujarati_thali.jpg" style="width:200px; border-radius:8px;" />
  </div>
</body>
</html>`;

fs.writeFileSync('D:/Premvati/test_render.html', testHtml, 'utf8');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const res = spawnSync(chromePath, [
  '--headless',
  '--disable-gpu',
  '--no-sandbox',
  '--screenshot=D:/Premvati/test_render.png',
  '--window-size=800,600',
  'file:///D:/Premvati/test_render.html'
]);

console.log('PNG size:', fs.statSync('D:/Premvati/test_render.png').size);
