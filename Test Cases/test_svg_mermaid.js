const fs = require('fs');

const testHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
  <script>
    mermaid.initialize({ startOnLoad: true, securityLevel: 'loose' });
  </script>
</head>
<body style="background: white; padding: 20px;">
  <div class="mermaid">
flowchart LR
    Cust["&lt;svg viewBox='0 0 100 160' width='30' height='50'&gt;&lt;circle cx='50' cy='25' r='20' fill='none' stroke='black' stroke-width='6'/&gt;&lt;line x1='50' y1='45' x2='50' y2='105' stroke='black' stroke-width='6'/&gt;&lt;line x1='15' y1='70' x2='85' y2='70' stroke='black' stroke-width='6'/&gt;&lt;line x1='50' y1='105' x2='20' y2='155' stroke='black' stroke-width='6'/&gt;&lt;line x1='50' y1='105' x2='80' y2='155' stroke='black' stroke-width='6'/&gt;&lt;/svg&gt;&lt;br/&gt;&lt;b&gt;Customer&lt;/b&gt;"]
    Order(["Place Food Order"])
    Cust --> Order
  </div>
</body>
</html>`;

fs.writeFileSync('D:/Premvati/test_svg_mermaid.html', testHtml, 'utf8');
console.log('Saved test_svg_mermaid.html');
