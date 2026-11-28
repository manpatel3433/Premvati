const fs = require('fs');
const { spawnSync } = require('child_process');

fs.writeFileSync('D:/Premvati/diagrams/test.html', `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:white;">
  <svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="600" fill="white"/>
    <circle cx="400" cy="300" r="100" fill="#C00000"/>
    <text x="400" y="310" text-anchor="middle" fill="white" font-size="24" font-family="Arial">TEST OK</text>
  </svg>
</body>
</html>`);

const res = spawnSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless',
  '--disable-gpu',
  '--no-sandbox',
  '--screenshot=D:\\Premvati\\diagrams\\test.png',
  '--window-size=800,600',
  'file:///D:/Premvati/diagrams/test.html'
]);

console.log('Spawn exit:', res.status, 'Error:', res.error);
console.log('PNG exists:', fs.existsSync('D:/Premvati/diagrams/test.png'));
if (fs.existsSync('D:/Premvati/diagrams/test.png')) {
  console.log('PNG size:', fs.statSync('D:/Premvati/diagrams/test.png').size, 'bytes');
}

