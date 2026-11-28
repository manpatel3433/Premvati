const fs = require('fs');
const path = require('path');

const mdPath = path.join(__dirname, 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.md');
const htmlPath = path.join(__dirname, 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.html');

const mdContent = fs.readFileSync(mdPath, 'utf8');

const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Premvati - Academic Project Documentation</title>
  
  <!-- CDNs for Markdown, Mermaid, and KaTeX -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Lora:ital,wght@0,400;0,600;1,400&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  
  <script src="https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.1/marked.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/mermaid/10.9.0/mermaid.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js"></script>

  <style>
    :root {
      --primary: #1b5e20;
      --primary-light: #e8f5e9;
      --secondary: #d97706;
      --text: #1f2937;
      --text-muted: #4b5563;
      --border: #d1d5db;
      --bg: #ffffff;
      --code-bg: #f8fafc;
    }

    * {
      box-sizing: border-box;
    }

    body {
      font-family: 'Lora', Georgia, serif;
      color: var(--text);
      background-color: #f3f4f6;
      margin: 0;
      padding: 0;
      line-height: 1.7;
      font-size: 15px;
    }

    /* Floating Print Action Bar */
    .print-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: #111827;
      color: #fff;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 99999;
      font-family: 'Outfit', sans-serif;
    }

    .print-bar h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .print-bar .hints {
      font-size: 13px;
      color: #9ca3af;
    }

    .print-bar button {
      background: #16a34a;
      color: #fff;
      border: none;
      padding: 8px 20px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: background 0.2s;
    }

    .print-bar button:hover {
      background: #15803d;
    }

    .page-wrapper {
      max-width: 900px;
      margin: 70px auto 40px auto;
      background: var(--bg);
      padding: 60px 70px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      border-radius: 4px;
    }

    /* Typography */
    h1, h2, h3, h4, h5, h6 {
      font-family: 'Outfit', sans-serif;
      color: #111827;
      font-weight: 700;
      line-height: 1.3;
      margin-top: 1.8em;
      margin-bottom: 0.6em;
    }

    h1 {
      font-size: 28px;
      border-bottom: 2px solid var(--primary);
      padding-bottom: 8px;
      margin-top: 2.2em;
      page-break-before: always;
    }

    .page-wrapper > h1:first-of-type {
      page-break-before: avoid !important;
      margin-top: 0;
    }

    h2 {
      font-size: 22px;
      color: #1f2937;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 6px;
    }

    h3 {
      font-size: 18px;
      color: #374151;
    }

    h4 {
      font-size: 16px;
      color: #4b5563;
    }

    p {
      margin: 0.9em 0;
      text-align: justify;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 1.5em 0;
      font-size: 13.5px;
      font-family: 'Outfit', sans-serif;
      page-break-inside: avoid;
    }

    th, td {
      border: 1px solid var(--border);
      padding: 9px 12px;
      text-align: left;
      vertical-align: top;
    }

    th {
      background-color: #f8fafc;
      font-weight: 600;
      color: #1e293b;
    }

    tr:nth-child(even) {
      background-color: #fbfcfd;
    }

    /* Code & ASCII Wireframes */
    pre {
      background-color: var(--code-bg);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 14px 18px;
      overflow-x: auto;
      font-family: 'Fira Code', monospace;
      font-size: 12.5px;
      line-height: 1.5;
      page-break-inside: avoid;
      margin: 1.4em 0;
    }

    code {
      font-family: 'Fira Code', monospace;
      font-size: 0.9em;
      background-color: #f1f5f9;
      padding: 2px 6px;
      border-radius: 4px;
      color: #0f172a;
    }

    pre code {
      background-color: transparent;
      padding: 0;
      border-radius: 0;
    }

    /* Mermaid Diagrams */
    .mermaid {
      display: flex;
      justify-content: center;
      margin: 2em 0;
      background: #fafafa;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 20px;
      page-break-inside: avoid;
    }

    .mermaid svg {
      max-width: 100%;
      height: auto;
    }

    /* Blockquotes */
    blockquote {
      border-left: 4px solid var(--primary);
      margin: 1.2em 0;
      padding: 8px 18px;
      background: var(--primary-light);
      color: #14532d;
      font-style: italic;
    }

    hr {
      border: none;
      border-top: 1px solid #e5e7eb;
      margin: 2.5em 0;
    }

    .page-break {
      page-break-after: always;
      break-after: page;
      height: 0;
      margin: 0;
      border: none;
    }

    /* Print Specific Styles */
    @media print {
      @page {
        size: A4;
        margin: 18mm 15mm 18mm 15mm;
      }

      body {
        background: #fff;
        font-size: 12pt;
      }

      .print-bar {
        display: none !important;
      }

      .page-wrapper {
        margin: 0;
        padding: 0;
        max-width: 100%;
        box-shadow: none;
        border-radius: 0;
      }

      h1 {
        page-break-before: always !important;
      }

      .page-wrapper > h1:first-of-type {
        page-break-before: avoid !important;
      }

      table, pre, .mermaid, blockquote {
        page-break-inside: avoid !important;
      }

      a {
        color: inherit;
        text-decoration: none;
      }
    }
  </style>
</head>
<body>

  <!-- Floating Navigation & Print Toolbar -->
  <div class="print-bar">
    <h3>🌿 Premvati - Academic Project Report</h3>
    <div class="hints">
      💡 <b>To save as PDF:</b> Click the button or press <b>Ctrl + P</b> &rarr; Choose <i>"Save as PDF"</i> &rarr; Check <i>"Background graphics"</i>
    </div>
    <button onclick="window.print()">
      🖨️ Save as PDF / Print
    </button>
  </div>

  <div class="page-wrapper" id="content">
    <!-- Rendered Markdown will be injected here -->
  </div>

  <script type="text/markdown" id="raw-markdown">
${mdContent.replace(/<\/script>/gi, '<\\/script>')}
  </script>

  <script>
    document.addEventListener("DOMContentLoaded", async () => {
      let rawMd = document.getElementById("raw-markdown").textContent;

      // Replace \\newpage with page break HTML
      rawMd = rawMd.replace(/\\\\newpage/g, '<div class="page-break"></div>');

      // Configure Marked with custom renderer for Mermaid code blocks
      const renderer = new marked.Renderer();
      const originalCodeRenderer = renderer.code.bind(renderer);

      renderer.code = function(code, language, isEscaped) {
        if (language === 'mermaid') {
          return '<div class="mermaid">' + code + '</div>';
        }
        return originalCodeRenderer(code, language, isEscaped);
      };

      marked.setOptions({
        renderer: renderer,
        gfm: true,
        breaks: false
      });

      // Parse markdown to HTML
      const htmlOutput = marked.parse(rawMd);
      document.getElementById("content").innerHTML = htmlOutput;

      // Initialize Mermaid
      mermaid.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'loose',
        flowchart: { htmlLabels: true, curve: 'linear' },
        themeVariables: {
          fontFamily: 'Outfit, sans-serif',
          fontSize: '13px'
        }
      });

      // Run Mermaid on all .mermaid blocks
      await mermaid.run({
        nodes: document.querySelectorAll('.mermaid')
      });

      // Render KaTeX formulas
      if (window.renderMathInElement) {
        renderMathInElement(document.getElementById("content"), {
          delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '$', right: '$', display: false},
            {left: '\\\\(', right: '\\\\)', display: false},
            {left: '\\\\[', right: '\\\\]', display: true}
          ],
          throwOnError: false
        });
      }

      console.log("Documentation fully parsed, rendered with Mermaid and KaTeX!");
    });
  </script>
</body>
</html>
`;

fs.writeFileSync(htmlPath, htmlTemplate, 'utf8');
console.log('✅ HTML file generated successfully at:', htmlPath);

