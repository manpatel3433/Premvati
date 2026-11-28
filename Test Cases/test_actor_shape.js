const fs = require('fs');

const testHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10.9.0/dist/mermaid.min.js"></script>
  <script>
    mermaid.initialize({ startOnLoad: true });
  </script>
</head>
<body>
  <div class="mermaid">
flowchart LR
    Customer@{ shape: actor, label: "Customer" }
    Order(["Place Order"])
    Customer --> Order
  </div>
</body>
</html>`;

fs.writeFileSync('D:/Premvati/test_actor_shape.html', testHtml, 'utf8');
console.log('Saved test_actor_shape.html');
