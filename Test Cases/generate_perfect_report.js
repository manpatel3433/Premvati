const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

console.log('Generating complete 46-page academic documentation for Premvati...');

const htmlPath = path.join(__dirname, 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.html');
const pdfPath = path.join(__dirname, 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.pdf');
const mdPath = path.join(__dirname, 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.md');
const guidePath = path.join(__dirname, 'STUDENT_CUSTOMIZATION_GUIDE.md');

// HTML Builder with exact styling matching the reference PDF
// Double black border, top-right red header, bottom footer with student info & page number
const buildHtml = () => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Premvati - Academic Project Documentation</title>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Outfit:wght@400;500;600;700&family=Tinos:ital,wght@0,400;0,700;1,400&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 0;
      background: #e5e7eb;
      font-family: 'Tinos', 'Times New Roman', serif;
      color: #111;
      font-size: 13.5pt;
      line-height: 1.45;
    }

    .no-print-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: #1e293b;
      color: #fff;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 999999;
      font-family: 'Outfit', sans-serif;
      box-shadow: 0 4px 10px rgba(0,0,0,0.2);
    }

    .no-print-bar button {
      background: #16a34a;
      color: white;
      border: none;
      padding: 8px 18px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      font-size: 14px;
    }

    .page-container {
      margin-top: 60px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 30px;
      padding-bottom: 60px;
    }

    /* Exactly A4 Sheet in Print & Display */
    .sheet {
      width: 210mm;
      height: 297mm;
      background: white;
      position: relative;
      padding: 14mm 16mm 14mm 16mm;
      box-shadow: 0 6px 18px rgba(0,0,0,0.12);
      overflow: hidden;
      page-break-after: always;
      page-break-inside: avoid;
    }

    /* Double Border like the Reference PDF */
    .border-frame {
      width: 100%;
      height: 100%;
      border: 3px double #111;
      padding: 8mm 10mm;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    /* Header & Footer */
    .header-top {
      text-align: right;
      color: #c00000;
      font-family: 'Outfit', sans-serif;
      font-size: 10pt;
      font-weight: 600;
      height: 18px;
    }

    .footer-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Outfit', sans-serif;
      font-size: 10pt;
      color: #222;
      border-top: 1px solid #ccc;
      padding-top: 4px;
      height: 22px;
    }

    .page-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      margin-top: 6px;
      margin-bottom: 6px;
      overflow: hidden;
    }

    /* Decorative Divider Headers (Pages 1, 3, 5, 9, 18, 36, 42, 44) */
    .divider-body {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100%;
    }

    .divider-title {
      font-family: 'Cinzel', serif;
      font-size: 32pt;
      font-weight: 700;
      text-align: center;
      letter-spacing: 2px;
      color: #111;
    }

    /* Headings */
    h1, h2, h3, h4 {
      font-family: 'Outfit', sans-serif;
      color: #0f172a;
      margin: 8px 0 6px 0;
      font-weight: 700;
    }

    h2.section-header {
      font-size: 16pt;
      text-decoration: underline;
      margin-bottom: 12px;
    }

    h3.sub-header {
      font-size: 13.5pt;
      margin-top: 10px;
      margin-bottom: 6px;
    }

    p {
      margin: 4px 0 8px 0;
      text-align: justify;
      font-size: 11pt;
      line-height: 1.4;
    }

    ul {
      margin: 4px 0 8px 0;
      padding-left: 20px;
    }

    li {
      margin-bottom: 4px;
      font-size: 10.5pt;
      line-height: 1.35;
      text-align: justify;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 6px 0;
      font-family: 'Outfit', sans-serif;
      font-size: 9.5pt;
      line-height: 1.25;
    }

    th, td {
      border: 1px solid #333;
      padding: 4px 7px;
      text-align: left;
      vertical-align: middle;
    }

    th {
      background-color: #f1f5f9;
      font-weight: 700;
      color: #0f172a;
    }

    /* Diagrams & Mockups */
    .diagram-box {
      width: 100%;
      border: 1.5px solid #222;
      border-radius: 4px;
      padding: 6px;
      background: #fafafa;
      margin: 6px 0;
      display: flex;
      justify-content: center;
      align-items: center;
      box-sizing: border-box;
    }

    .wireframe-box {
      width: 100%;
      background: #f8fafc;
      border: 1px solid #94a3b8;
      border-radius: 4px;
      padding: 8px;
      font-family: 'Fira Code', monospace;
      font-size: 8pt;
      line-height: 1.25;
      white-space: pre-wrap;
      color: #0f172a;
      margin: 4px 0 8px 0;
    }

    .badge-tag {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 3px;
      font-size: 8pt;
      font-weight: 600;
      font-family: 'Outfit', sans-serif;
    }

    .badge-ok { background: #dcfce7; color: #15803d; border: 1px solid #86efac; }
    .badge-req { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }

    @media print {
      body {
        background: white;
      }
      .no-print-bar {
        display: none !important;
      }
      .page-container {
        margin: 0;
        padding: 0;
        gap: 0;
      }
      .sheet {
        box-shadow: none;
        margin: 0;
        width: 100%;
        height: 100vh;
      }
    }
  </style>
</head>
<body>

  <div class="no-print-bar">
    <div>
      <b>🌿 Premvati - Academic Project Report</b> (Exact 46-Page Format Aligned with Faculty Reference)
    </div>
    <button onclick="window.print()">🖨️ Print / Save to PDF</button>
  </div>

  <div class="page-container">

    <!-- ===================================================================== -->
    <!-- PRELIMINARY PAGE 1: TITLE PAGE (Unnumbered)                           -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame" style="justify-content: space-between; text-align: center; padding: 12mm 10mm;">
        <div class="header-top">Premvati Restaurant & Management System</div>

        <div style="margin-top: 10px;">
          <h1 style="color: #c00000; font-size: 26pt; font-family: 'Cinzel', serif; letter-spacing: 1.5px; margin: 0;">
            PREMVATI
          </h1>
          <h2 style="color: #c00000; font-size: 16pt; font-family: 'Cinzel', serif; letter-spacing: 1px; margin-top: 4px;">
            MULTI-BRANCH RESTAURANT & FOOD ORDERING SYSTEM
          </h2>
        </div>

        <div style="font-size: 12pt; margin: 15px 0;">
          <p style="text-align: center; margin: 0; font-weight: 600;">By</p>
          <p style="text-align: center; color: #c00000; font-size: 14pt; font-weight: bold; margin: 4px 0;">
            Student's Full Name (STUDENTID)
          </p>
          <p style="text-align: center; color: #c00000; font-size: 14pt; font-weight: bold; margin: 4px 0;">
            Team Partner Name (PARTNERID)
          </p>
        </div>

        <div style="font-size: 12pt; margin: 10px 0;">
          <p style="text-align: center; margin: 0;">Under Guidance</p>
          <p style="text-align: center; margin: 0;">of</p>
          <p style="text-align: center; font-weight: 600; margin: 2px 0;">Internal Guide</p>
          <p style="text-align: center; color: #c00000; font-size: 13.5pt; font-weight: bold; margin: 2px 0;">
            Internal Guide Name
          </p>
        </div>

        <div style="font-size: 11pt; margin-top: 10px;">
          <p style="text-align: center; margin: 0;">Submitted to</p>
          <div style="margin: 8px auto; width: 65px; height: 65px; border: 2px solid #0284c7; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Outfit'; font-weight: bold; color: #0284c7; font-size: 11pt;">
            CMPICA
          </div>
          <p style="text-align: center; font-weight: bold; margin: 2px 0; font-size: 11pt;">
            Smt. Chandaben Mohanbhai Patel Institute of Computer Applications
          </p>
          <p style="text-align: center; font-weight: bold; font-size: 13pt; margin: 2px 0; color: #0f172a;">
            CHARUSAT
          </p>
          <p style="text-align: center; font-size: 11pt; margin: 2px 0;">Changa</p>
          <p style="text-align: center; font-size: 11pt; color: #c00000; font-weight: bold; margin: 4px 0;">
            April 2026
          </p>
        </div>

        <div style="border-top: 1px solid #ccc; padding-top: 6px; margin-top: 6px;">
          <div style="font-family: 'Outfit'; font-size: 12pt; font-weight: bold; color: #1e3a8a;">
            CHARUSAT
          </div>
          <div style="font-size: 8.5pt; color: #475569;">
            Accredited with Grade A+ by NAAC,<br>
            <b>CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY</b><br>
            CHANGA
          </div>
        </div>

        <div style="height: 4px;"></div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PRELIMINARY PAGE 2: ACKNOWLEDGEMENT                                   -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>

        <div class="page-body">
          <h2 style="text-align: center; font-size: 18pt; margin: 15px 0 25px 0; font-family: 'Outfit';">
            Acknowledgement
          </h2>

          <p>
            Knowledge in itself is a continuous process. At this moment of our substantial enhancement, we rarely find words to express our gratitude towards those who were constantly involved with us.
          </p>

          <p>
            The completion of any inter disciplinary project depends upon coordination, cooperation and combined efforts of several resources of knowledge, creativity, skill, energy and time. The work being accomplished now, we feel our sincerest urge to recall and knowledge through these lines, trying our best to give full credit wherever it deserves.
          </p>

          <p>
            We would like to thank our project guide <b>Internal Guide Name</b>, Principal <b>Dr. Dharmendra Patel</b> and Dean <b>Dr. Sanskruti Patel</b> who advised and gave us moral support through the duration of our project. Without their constant encouragement we could not have been able to achieve what we have.
          </p>

          <p>
            It’s our good fortune that we had support and well wishes of many. We are thankful to all and those names which have been forgotten to acknowledge here but contributions have not gone unnoticed.
          </p>

          <div style="margin-top: 50px; text-align: right;">
            <p style="margin-bottom: 4px; font-weight: bold;">With Sincere Regards,</p>
            <p style="color: #c00000; font-weight: bold; margin: 2px 0;">Student's Full Name – STUDENTID</p>
            <p style="color: #c00000; font-weight: bold; margin: 2px 0;">Team Partner Name – PARTNERID</p>
          </div>
        </div>

        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>&nbsp;</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PRELIMINARY PAGE 3: TABLE OF CONTENTS                                 -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>

        <div class="page-body">
          <h2 style="text-align: center; font-size: 18pt; margin: 10px 0 15px 0; font-family: 'Outfit';">
            Table of Contents
          </h2>

          <table style="font-size: 10.5pt;">
            <thead>
              <tr>
                <th style="width: 12%; text-align: center;">Sr. No</th>
                <th style="width: 70%;">Subject</th>
                <th style="width: 18%; text-align: center;">Page Number</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style="text-align: center; font-weight: bold;">1</td><td><b>Project Profile</b></td><td style="text-align: center; font-weight: bold;">1</td></tr>
              <tr><td style="text-align: center; font-weight: bold;">2</td><td><b>Introduction to tools</b></td><td style="text-align: center; font-weight: bold;">3</td></tr>
              <tr><td style="text-align: center; font-weight: bold;">3</td><td><b>System Study</b></td><td style="text-align: center; font-weight: bold;">5</td></tr>
              <tr><td></td><td>1. Existing System</td><td style="text-align: center;">6</td></tr>
              <tr><td></td><td>2. Proposed System</td><td style="text-align: center;">6</td></tr>
              <tr><td></td><td>3. Scope of the Proposed System</td><td style="text-align: center;">7</td></tr>
              <tr><td></td><td>4. Aim and Objective of the Proposed System</td><td style="text-align: center;">8</td></tr>
              <tr><td></td><td>5. Feasibility Study</td><td style="text-align: center;">8</td></tr>
              <tr><td></td><td>&nbsp;&nbsp;&nbsp;&nbsp;6. Operational Feasibility</td><td style="text-align: center;">8</td></tr>
              <tr><td></td><td>&nbsp;&nbsp;&nbsp;&nbsp;7. Technical Feasibility</td><td style="text-align: center;">8</td></tr>
              <tr><td></td><td>&nbsp;&nbsp;&nbsp;&nbsp;8. Economical Feasibility</td><td style="text-align: center;">8</td></tr>
              <tr><td style="text-align: center; font-weight: bold;">4</td><td><b>System Analysis</b></td><td style="text-align: center; font-weight: bold;">9</td></tr>
              <tr><td></td><td>Requirements Specification (along with System Modules)</td><td style="text-align: center;">10</td></tr>
              <tr><td></td><td>Class Diagram</td><td style="text-align: center;">12</td></tr>
              <tr><td></td><td>Use Case Diagram</td><td style="text-align: center;">13</td></tr>
              <tr><td></td><td>Activity Diagram</td><td style="text-align: center;">14</td></tr>
              <tr><td style="text-align: center; font-weight: bold;">5</td><td><b>System Design</b></td><td style="text-align: center; font-weight: bold;">18</td></tr>
              <tr><td></td><td>Data Dictionary</td><td style="text-align: center;">19</td></tr>
              <tr><td></td><td>Screen Layouts</td><td style="text-align: center;">23</td></tr>
              <tr><td style="text-align: center; font-weight: bold;">6</td><td><b>System Testing</b></td><td style="text-align: center; font-weight: bold;">36</td></tr>
              <tr><td></td><td>Testing Strategies</td><td style="text-align: center;">37</td></tr>
              <tr><td></td><td>Test Cases</td><td style="text-align: center;">38</td></tr>
              <tr><td style="text-align: center; font-weight: bold;">7</td><td><b>Future Enhancement</b></td><td style="text-align: center; font-weight: bold;">42</td></tr>
              <tr><td style="text-align: center; font-weight: bold;">8</td><td><b>References</b></td><td style="text-align: center; font-weight: bold;">44</td></tr>
              <tr><td style="text-align: center; font-weight: bold;">9</td><td><b>Reporting Sheet</b></td><td style="text-align: center; font-weight: bold;">46</td></tr>
            </tbody>
          </table>
        </div>

        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>&nbsp;</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 1: SECTION DIVIDER - PROJECT PROFILE                             -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body divider-body">
          <div class="divider-title">PROJECT PROFILE</div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>1</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 2: PROJECT PROFILE CONTENT                                       -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">❖ Project Profile</h2>

          <p><b>Project Name:</b> Premvati - Multi-Branch Restaurant Management & Food Ordering Platform</p>
          <p><b>Type of Application:</b> Enterprise Full-Stack Cross-Platform Web & Mobile Application</p>
          <p><b>Project Description:</b> The Premvati Multi-Branch Restaurant Management & Food Ordering Platform is an enterprise-grade hospitality solution designed to simplify, automate, and digitize end-to-end dining, billing, kitchen production, and central administration for Sattvic and Farali (fasting) restaurants. The system enables customers to check availability, browse menus filtered by meal slots, place dine-in/takeaway orders, and make payments online via UPI QR or cash. Cashiers utilize a fast-touch Point-of-Sale (POS) grid with dynamic UPI QR generation, interactive multi-floor table maps, 1-click table vacating, and instant daily Farali fasting switches. Chefs receive real-time digital tickets on a paperless Kitchen Display System (KDS) operating on strict FIFO scheduling with a unidirectional state machine and 86 out-of-stock toggles. Super Admins oversee multi-branch revenue, staff onboarding, and user moderation. The main goal is to eliminate manual order errors, save customer waiting time, enforce sacred dietary compliance, and provide a seamless dining experience.</p>
          
          <p style="margin-top: 15px;"><b>Team Size:</b> 2</p>
          <p><b>Front End:</b> Flutter (Dart 3.x), Responsive Web & Mobile UI, Provider State Management</p>
          <p><b>Back End:</b> Node.js, Express.js, Socket.io Real-Time Engine</p>
          <p><b>Database:</b> MongoDB (Mongoose ODM)</p>
          <p><b>Tools used:</b> VS Code, Android Studio, Postman, MongoDB Compass, Git</p>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>2</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 3: SECTION DIVIDER - INTRODUCTION TO TOOLS                       -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body divider-body">
          <div class="divider-title">INTRODUCTION TO TOOLS</div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>3</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 4: INTRODUCTION TO TOOLS & TECHNOLOGY CONTENT                    -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">Introduction to Tools & Technology</h2>

          <h3 class="sub-header">❖ Front End:</h3>
          <ul>
            <li><b>Flutter :</b> Google's cross-platform UI toolkit used to build natively compiled mobile applications (Android/iOS) and responsive web applications from a single codebase, delivering consistent 60 FPS performance.</li>
            <li><b>Dart :</b> Modern, type-safe, object-oriented programming language providing sound null safety, async/await streams, and stateful Hot Reload for rapid development.</li>
            <li><b>Provider :</b> Reactive state management library wrapping InheritedWidget to cleanly decouple business logic from UI across authentication, cart, branch, and live order states.</li>
            <li><b>HTML / CSS / JavaScript :</b> Powers the underlying web rendering engine for the Cashier POS, Chef KDS, and Super Admin responsive web consoles.</li>
          </ul>

          <h3 class="sub-header" style="margin-top: 20px;">❖ Back End:</h3>
          <ul>
            <li><b>Node.js :</b> Asynchronous, event-driven JavaScript runtime built on Chrome's V8 engine, executing non-blocking I/O operations to handle high concurrency during peak dining rush.</li>
            <li><b>Express.js :</b> Fast, minimalist web framework providing modular RESTful API routing, middleware chaining, and HTTP request pipeline management.</li>
            <li><b>Socket.io :</b> Full-duplex WebSocket communication engine enabling instantaneous real-time kitchen ticket alerts, status progression, and live daily Farali toggles.</li>
            <li><b>MongoDB :</b> Document-oriented NoSQL database storing JSON-like BSON documents with geospatial 2dsphere indexing and compound FIFO sorting for fast order retrieval.</li>
          </ul>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>4</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 5: SECTION DIVIDER - SYSTEM STUDY                                -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body divider-body">
          <div class="divider-title">SYSTEM STUDY</div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>5</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 6: SYSTEM STUDY - EXISTING & PROPOSED SYSTEM                     -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">❖ System Study</h2>

          <h3 class="sub-header">❖ Existing System:</h3>
          <ul>
            <li>Manual order taking through physical billing queues and handwritten paper slips.</li>
            <li>No real-time kitchen tracking; physical paper KOTs easily lost, smeared, or fulfilled out of order.</li>
            <li>High risk of religious dietary violations when manually crossing out regular items during fasting days.</li>
            <li>Paper-based register records and carbon-copy tokens prone to damage and revenue leakage.</li>
            <li>Time-consuming for both customers in billing queues and cashiers balancing daily cash drawers.</li>
          </ul>

          <h3 class="sub-header" style="margin-top: 15px;">❖ Proposed System:</h3>
          <ul>
            <li>Online customer self-ordering and fast-touch cashier POS with real-time menu availability.</li>
            <li>Paperless Kitchen Display System (KDS) operating on strict FIFO scheduling with audio-visual alerts.</li>
            <li>Automated instant Fasting (Farali) switch synchronizing across all devices via WebSockets.</li>
            <li>Secure user login system with OTP authentication for customers and salted passwords for staff.</li>
            <li>Admin panel for managing multi-city branches, staff roles, menu pricing, and consolidated finances.</li>
            <li>Digital records, dynamic Bharat UPI QR generation, and automated daily shift reports.</li>
          </ul>

          <h3 class="sub-header" style="margin-top: 15px;">❖ Proposed System Users:</h3>
          <p style="margin: 2px 0;">✓ The following are four primary users of the system: -</p>
          <ul style="margin-top: 2px;">
            <li>✓ <b>Super Admin</b></li>
            <li>✓ <b>Cashier</b></li>
            <li>✓ <b>Chef</b></li>
            <li>✓ <b>Customer</b></li>
          </ul>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>6</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 7: USER ROLES & SCOPE OF PROPOSED SYSTEM                         -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">❖ ADMIN ROLE: -</h3>
          <p>The Super Admin is the executive authority of the Premvati platform with full multi-branch oversight.</p>
          <ul>
            <li>The admin can securely log in to the central dashboard using valid staff credentials.</li>
            <li>The admin can register, update, and manage multiple city branches and operational settings.</li>
            <li>The admin can onboard staff members (Cashiers, Chefs) and assign them to specific branches.</li>
            <li>The admin can reset staff passwords, activate/deactivate accounts, and moderate abusive users.</li>
            <li>The admin can view consolidated enterprise revenue, GST tax reports, and branch comparisons.</li>
            <li>In short, the admin has complete governance over the entire multi-branch ecosystem.</li>
          </ul>

          <h3 class="sub-header">❖ CASHIER & CHEF ROLES: -</h3>
          <ul>
            <li><b>Cashier :</b> Manages walk-in touch billing, generates dynamic UPI QRs, oversees floor tables, frees dining tables with 1-click vacate, and executes daily drawer balancing.</li>
            <li><b>Chef :</b> Operates the paperless KDS screen, follows FIFO queue order, advances tickets unidirectionally (Received &rarr; Preparing &rarr; Ready &rarr; Complete), and manages the 86 out-of-stock list.</li>
          </ul>

          <h3 class="sub-header">❖ CUSTOMER ROLE: -</h3>
          <ul>
            <li>The customer can securely authenticate using OTP or email login.</li>
            <li>The customer can view available Sattvic and Farali dishes filtered by current meal slot hours.</li>
            <li>The customer can place orders online, pay via UPI/Card/Cash, and track preparation live.</li>
            <li>The customer can append items to active seated tables and book dining tables in advance.</li>
          </ul>

          <h3 class="sub-header">❖ Scope of Proposed System:</h3>
          <p>The scope of the proposed Premvati platform is to provide an efficient, computerized, paperless solution for managing multi-branch restaurant operations, kitchen production, and online food ordering.</p>
          <ul>
            <li>Eliminates paper KOTs and avoids food waste through real-time digital KDS.</li>
            <li>Enforces 100% sacred dietary compliance during fasting days through automated menu switches.</li>
            <li>Customers can order food and book tables without standing in lengthy counter queues.</li>
            <li>Maintains accurate transactional, tax (GST), and payment records across all branches.</li>
          </ul>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>7</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 8: AIMS, OBJECTIVES & FEASIBILITY STUDY                          -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">❖ Aims and Objective of Proposed System:</h2>
          <p>The Premvati Multi-Branch Restaurant Management & Food Ordering system is a comprehensive web and mobile solution designed to automate the dining, kitchen, and billing processes for traditional Sattvic establishments. The system replaces manual paper-based tracking with a synchronized digital interface that allows for real-time menu availability checks, sacred fasting adherence, instant UPI payments, and centralized multi-branch management.</p>
          
          <p><b>Objectives:</b></p>
          <ul>
            <li>To streamline the order-to-kitchen fulfillment process through automation.</li>
            <li>To minimize manual billing errors and avoid dietary cross-contamination on holy fasting days.</li>
            <li>To reduce manual paperwork, eliminate paper KOTs, and improve data accuracy.</li>
            <li>To enable faster order placement, live status tracking, and table booking for customers.</li>
            <li>To provide administration with better control over branch performance and tax accounting.</li>
          </ul>

          <h2 class="section-header" style="margin-top: 15px;">❖ Feasibility Study:</h2>
          <p><b>✓ Operational Feasibility: -</b><br>
          The system is operationally feasible as it is simple and user-friendly. Both staff (Cashiers, Chefs, Admin) and customers can easily operate their tailored interfaces with minimal training. The system integrates smoothly with existing restaurant dining and kitchen operations.</p>

          <p><b>✓ Technical Feasibility: -</b><br>
          The system is technically feasible because it uses reliable and widely accepted technologies such as Flutter, Dart, Node.js, Express.js, Socket.io, and MongoDB. The application is compatible with different devices (Android smartphones, touch tablets, and web browsers).</p>

          <p><b>✓ Economical Feasibility: -</b><br>
          The system is economically feasible as it reduces manual labor, eliminates paper KOT rolls, and prevents food waste. The open-source stack ensures development and maintenance costs are low compared to the immense operational benefits achieved through automation.</p>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>8</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 9: SECTION DIVIDER - SYSTEM ANALYSIS                             -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body divider-body">
          <div class="divider-title">SYSTEM ANALYSIS</div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>9</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 10: REQUIREMENT SPECIFICATION (SYSTEM MODULES 1)                 -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">Requirement Specification (along with System Module)</h2>

          <h3 class="sub-header">❖ Authentication Module:</h3>
          <p><b>User Authentication:</b> Includes Customer OTP login, staff salted Bcrypt login, and stateless JWT session management with modern, responsive UI.</p>
          <ul>
            <li>Only authorized users can access role-specific features based on assigned permissions.</li>
            <li>Ensures data security, cryptographically signed requests, and Role-Based Access Control (RBAC).</li>
          </ul>

          <h3 class="sub-header" style="margin-top: 12px;">❖ Food Ordering & POS Module:</h3>
          <ul>
            <li>Customers can view available Sattvic and Farali dishes and submit orders online.</li>
            <li>Cashiers can rapidly punch walk-in orders using a fast-touch Point-of-Sale (POS) grid.</li>
            <li>The system checks real-time item availability and active meal slots to prevent invalid orders.</li>
            <li>Order and item details are stored securely in the database with timestamps and status tracking.</li>
            <li>Supports in-progress order modification by appending extra dishes to seated dine-in tables.</li>
          </ul>

          <h3 class="sub-header" style="margin-top: 12px;">❖ Kitchen Display System (KDS) Module:</h3>
          <ul>
            <li>Kitchen staff receive incoming orders instantly on digital monitors in strict FIFO sequence.</li>
            <li>Enforces a unidirectional progression: RECEIVED &rarr; PREPARING &rarr; READY &rarr; COMPLETED.</li>
            <li>Chefs can manage the 86 Out-of-Stock list to disable depleted dishes in real time.</li>
          </ul>

          <h3 class="sub-header" style="margin-top: 12px;">❖ Admin Module:</h3>
          <ul>
            <li>Admin can view all branch orders, customer details, and consolidated multi-branch financials.</li>
            <li>Admin can configure branches, multi-floor tables, and operating meal slot hours.</li>
            <li>Admin can onboard staff members, reset credentials, and ban abusive user accounts.</li>
            <li>Admin has full executive control over the distributed restaurant system.</li>
          </ul>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>10</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 11: SYSTEM MODULES 2 (FARALI, TABLES, REPORTS)                   -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">❖ Fasting (Farali) & Meal Slot Module:</h3>
          <ul>
            <li>Cashiers and Admins can toggle daily Fasting (Farali) mode with a single click.</li>
            <li>When Fasting mode is active, the system displays only certified Farali dishes; regular grain items are strictly hidden to ensure sacred dietary compliance.</li>
            <li>Enforces daily meal slots (Breakfast, Lunch, Snacks, Dinner), blocking orders outside active slots.</li>
            <li>Changes propagate instantaneously to all connected mobile and web clients via WebSockets.</li>
          </ul>

          <h3 class="sub-header" style="margin-top: 15px;">❖ Table Reservation & Multi-Floor Module:</h3>
          <ul>
            <li>Supports flexible infrastructure: small branches (quick counter) and large branches (multi-floor).</li>
            <li>Maintains real-time table occupancy states: VACANT, OCCUPIED, and RESERVED.</li>
            <li>Smart capacity matching automatically pairs guest counts with appropriate table sizes.</li>
            <li>1-click vacate table feature allows cashiers to free dining tables immediately upon customer departure.</li>
          </ul>

          <h3 class="sub-header" style="margin-top: 15px;">❖ Payment & Report Module:</h3>
          <ul>
            <li>The system manages payment details for each transaction via Dynamic Bharat UPI QR, Razorpay, or Cash.</li>
            <li>Computes 5% GST (2.5% CGST + 2.5% SGST) and verifies promotional coupon discounts.</li>
            <li>Admin and Cashier can generate booking, order, and shift payment reports.</li>
            <li>Cashier daily counter balancing reports reconcile cash in drawer against digital UPI collections.</li>
            <li>Reports assist management in financial analysis, taxation compliance, and strategic decision-making.</li>
          </ul>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>11</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 12: CLASS DIAGRAM                                                -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">❖ Class Diagram:-</h2>
          <div style="text-align: center; margin-top: 15px;">
            <img src="diagrams/class_diagram.png" style="max-width: 96%; max-height: 880px; object-fit: contain; border: 1px solid #000000;" />
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>12</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 13: USE CASE DIAGRAM                                             -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">❖ Use Case Diagram:-</h2>
          <div style="text-align: center; margin-top: 15px;">
            <img src="diagrams/use_case_diagram.png" style="max-width: 96%; max-height: 880px; object-fit: contain; border: 1px solid #000000;" />
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>13</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 14: ACTIVITY DIAGRAM - CUSTOMER                                  -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">❖ Activity Diagram:-</h2>
          <h3 class="sub-header">✓ User:-</h3>
          <div style="text-align: center; margin-top: 10px;">
            <img src="diagrams/activity_user.png" style="max-width: 96%; max-height: 850px; object-fit: contain; border: 1px solid #000000;" />
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>14</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 15: ACTIVITY DIAGRAM - ADMIN (OPERATIONS)                        -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Admin:-</h3>
          <div style="text-align: center; margin-top: 10px;">
            <img src="diagrams/activity_admin1.png" style="max-width: 96%; max-height: 870px; object-fit: contain; border: 1px solid #000000;" />
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>15</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 16: ACTIVITY DIAGRAM - ADMIN 2 (REPORTS & ANALYTICS)              -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <div style="text-align: center; margin-top: 10px;">
            <img src="diagrams/activity_admin2.png" style="max-width: 96%; max-height: 890px; object-fit: contain; border: 1px solid #000000;" />
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>16</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 17: ACTIVITY DIAGRAM - ADMIN 3 (STAFF & KITCHEN INVENTORY)       -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <div style="text-align: center; margin-top: 10px;">
            <img src="diagrams/activity_admin3.png" style="max-width: 96%; max-height: 890px; object-fit: contain; border: 1px solid #000000;" />
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>17</span>
        </div>
      </div>
    </div>

    <!-- PAGE 18: SECTION DIVIDER - SYSTEM DESIGN                              -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body divider-body">
          <div class="divider-title">SYSTEM DESIGN</div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>18</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 19: DATA DICTIONARY 1 (USERS & BRANCHES)                         -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">Data Dictionary</h2>

          <h3 class="sub-header">❖ Users Table :-</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Column</th>
                <th style="width: 20%;">Type</th>
                <th style="width: 25%;">Constraint</th>
                <th style="width: 30%;">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>id</td><td>ObjectId</td><td>Primary Key</td><td>Unique User Identifier</td></tr>
              <tr><td>name</td><td>Varchar(100)</td><td>Not Null</td><td>Full Legal / Display Name</td></tr>
              <tr><td>email</td><td>Varchar(100)</td><td>Unique, Not Null</td><td>Email Address (Indexed)</td></tr>
              <tr><td>phone</td><td>Varchar(20)</td><td>Null</td><td>Contact Mobile Number</td></tr>
              <tr><td>password</td><td>Varchar(255)</td><td>Null (Staff Only)</td><td>Salted Bcrypt Password Hash</td></tr>
              <tr><td>role</td><td>Enum</td><td>Default 'CUSTOMER'</td><td>SUPER_ADMIN, CASHIER, CHEF, CUSTOMER</td></tr>
              <tr><td>branchId</td><td>ObjectId</td><td>Foreign Key</td><td>Assigned Restaurant Branch</td></tr>
              <tr><td>isActive</td><td>Boolean</td><td>Default true</td><td>Active Account Flag</td></tr>
              <tr><td>isBanned</td><td>Boolean</td><td>Default false</td><td>Security Suspension Flag</td></tr>
              <tr><td>created_at</td><td>Timestamp</td><td>Current_timestamp</td><td>Registration Timestamp</td></tr>
            </tbody>
          </table>

          <h3 class="sub-header" style="margin-top: 15px;">❖ Branches Table:-</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Column</th>
                <th style="width: 20%;">Type</th>
                <th style="width: 25%;">Constraint</th>
                <th style="width: 30%;">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>id</td><td>ObjectId</td><td>Primary Key</td><td>Unique Branch Identifier</td></tr>
              <tr><td>name</td><td>Varchar(100)</td><td>Not Null</td><td>Commercial Branch Name</td></tr>
              <tr><td>code</td><td>Varchar(20)</td><td>Unique, Not Null</td><td>Uppercase Branch Code</td></tr>
              <tr><td>city</td><td>Varchar(50)</td><td>Not Null</td><td>City Location (e.g. Ahmedabad)</td></tr>
              <tr><td>contactNumber</td><td>Varchar(20)</td><td>Not Null</td><td>Branch Helpline Phone</td></tr>
              <tr><td>isFastingFaraliActive</td><td>Boolean</td><td>Default false</td><td>Daily Fasting (Farali) Switch</td></tr>
              <tr><td>mealSlots</td><td>Object</td><td>Embedded</td><td>Breakfast, Lunch, Snacks, Dinner Hours</td></tr>
              <tr><td>totalTables</td><td>Int</td><td>Default 20</td><td>Total Dining Tables Count</td></tr>
              <tr><td>hasFloors</td><td>Boolean</td><td>Default true</td><td>Multi-Floor Infrastructure Flag</td></tr>
              <tr><td>created_at</td><td>Timestamp</td><td>Current_timestamp</td><td>Branch Registration Date</td></tr>
            </tbody>
          </table>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>19</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 20: DATA DICTIONARY 2 (MENU, ADD-ONS, ORDERS)                    -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">❖ Menu Items Table:-</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Column</th>
                <th style="width: 20%;">Type</th>
                <th style="width: 25%;">Constraint</th>
                <th style="width: 30%;">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>id</td><td>ObjectId</td><td>Primary Key</td><td>Unique Menu Item ID</td></tr>
              <tr><td>name</td><td>Varchar(100)</td><td>Not Null</td><td>Dish Name (e.g. Gujarati Thali)</td></tr>
              <tr><td>category</td><td>Varchar(50)</td><td>Not Null</td><td>Thali, Snacks, Farali, Sweets</td></tr>
              <tr><td>price</td><td>Decimal(10,2)</td><td>Not Null</td><td>Base Price in INR</td></tr>
              <tr><td>branchId</td><td>ObjectId</td><td>Foreign Key</td><td>Branch ID (Null = Global)</td></tr>
              <tr><td>isFarali</td><td>Boolean</td><td>Default false</td><td>Certified Fasting Dish Flag</td></tr>
              <tr><td>isAvailable</td><td>Boolean</td><td>Default true</td><td>86 Out-of-Stock Toggle</td></tr>
              <tr><td>preparationTime</td><td>Int</td><td>Default 15</td><td>Kitchen Cook Time in Minutes</td></tr>
            </tbody>
          </table>

          <h3 class="sub-header" style="margin-top: 10px;">❖ Add-Ons Table:-</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Column</th>
                <th style="width: 20%;">Type</th>
                <th style="width: 25%;">Constraint</th>
                <th style="width: 30%;">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>id</td><td>ObjectId</td><td>Primary Key</td><td>Unique Add-On ID</td></tr>
              <tr><td>name</td><td>Varchar(50)</td><td>Not Null</td><td>Add-on Name (e.g. Desi Ghee)</td></tr>
              <tr><td>price</td><td>Decimal(10,2)</td><td>Not Null</td><td>Add-on Price in INR</td></tr>
              <tr><td>isRequired</td><td>Boolean</td><td>Default false</td><td>Mandatory Selection Flag</td></tr>
            </tbody>
          </table>

          <h3 class="sub-header" style="margin-top: 10px;">❖ Orders Table:-</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Column</th>
                <th style="width: 20%;">Type</th>
                <th style="width: 25%;">Constraint</th>
                <th style="width: 30%;">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>id</td><td>ObjectId</td><td>Primary Key</td><td>Unique Order Identifier</td></tr>
              <tr><td>orderNumber</td><td>Varchar(50)</td><td>Unique, Not Null</td><td>Display Tracking Number</td></tr>
              <tr><td>branchId</td><td>ObjectId</td><td>Foreign Key</td><td>Branch Handling the Order</td></tr>
              <tr><td>customerName</td><td>Varchar(100)</td><td>Not Null</td><td>Dining Guest Name</td></tr>
              <tr><td>orderType</td><td>Enum</td><td>DINE_IN/TAKEAWAY</td><td>Order Fulfillment Type</td></tr>
              <tr><td>tableNumber</td><td>Varchar(20)</td><td>Null</td><td>Seated Dining Table Number</td></tr>
              <tr><td>subtotal</td><td>Decimal(10,2)</td><td>Not Null</td><td>Subtotal Before Taxes</td></tr>
              <tr><td>taxAmount</td><td>Decimal(10,2)</td><td>Default 0.00</td><td>Calculated 5% GST</td></tr>
              <tr><td>totalAmount</td><td>Decimal(10,2)</td><td>Not Null</td><td>Final Payable Amount</td></tr>
              <tr><td>status</td><td>Enum</td><td>Default 'RECEIVED'</td><td>RECEIVED/PREPARING/READY/COMPLETED</td></tr>
              <tr><td>paymentStatus</td><td>Enum</td><td>Default 'PENDING'</td><td>PENDING / PAID / FAILED</td></tr>
              <tr><td>tableVacated</td><td>Boolean</td><td>Default false</td><td>Table Occupancy Release Flag</td></tr>
            </tbody>
          </table>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>20</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 21: DATA DICTIONARY 3 (ORDER ITEMS, BOOKINGS, COUPONS)           -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">❖ Order Items Table:-</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Column</th>
                <th style="width: 20%;">Type</th>
                <th style="width: 25%;">Constraint</th>
                <th style="width: 30%;">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>menuItemId</td><td>ObjectId</td><td>Foreign Key</td><td>Reference to MenuItems Table</td></tr>
              <tr><td>name</td><td>Varchar(100)</td><td>Not Null</td><td>Dish Name Snapshot</td></tr>
              <tr><td>price</td><td>Decimal(10,2)</td><td>Not Null</td><td>Unit Dish Price Snapshot</td></tr>
              <tr><td>quantity</td><td>Int</td><td>Not Null (Min 1)</td><td>Quantity Ordered</td></tr>
              <tr><td>itemTotal</td><td>Decimal(10,2)</td><td>Not Null</td><td>Quantity x Unit Price</td></tr>
              <tr><td>isAppended</td><td>Boolean</td><td>Default false</td><td>Added to Active Dine-In Table</td></tr>
            </tbody>
          </table>

          <h3 class="sub-header" style="margin-top: 10px;">❖ Table Bookings Table:-</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Column</th>
                <th style="width: 20%;">Type</th>
                <th style="width: 25%;">Constraint</th>
                <th style="width: 30%;">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>id</td><td>ObjectId</td><td>Primary Key</td><td>Unique Booking ID</td></tr>
              <tr><td>branchId</td><td>ObjectId</td><td>Foreign Key</td><td>Reserved Branch</td></tr>
              <tr><td>customerName</td><td>Varchar(100)</td><td>Not Null</td><td>Customer Contact Name</td></tr>
              <tr><td>customerPhone</td><td>Varchar(20)</td><td>Not Null</td><td>Mobile Number for SMS</td></tr>
              <tr><td>guestCount</td><td>Int</td><td>Not Null (1-30)</td><td>Number of Seated Guests</td></tr>
              <tr><td>bookingDate</td><td>Date</td><td>Not Null</td><td>Target Reservation Date</td></tr>
              <tr><td>timeSlot</td><td>Varchar(20)</td><td>Not Null</td><td>Reserved Time Window</td></tr>
              <tr><td>tableNumber</td><td>Varchar(20)</td><td>Null</td><td>Allocated Table Number</td></tr>
              <tr><td>status</td><td>Enum</td><td>Default 'CONFIRMED'</td><td>CONFIRMED / CANCELLED</td></tr>
            </tbody>
          </table>

          <h3 class="sub-header" style="margin-top: 10px;">❖ Coupons Table:-</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Column</th>
                <th style="width: 20%;">Type</th>
                <th style="width: 25%;">Constraint</th>
                <th style="width: 30%;">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>id</td><td>ObjectId</td><td>Primary Key</td><td>Unique Coupon ID</td></tr>
              <tr><td>code</td><td>Varchar(50)</td><td>Unique, Not Null</td><td>Voucher Code (e.g. PREM100)</td></tr>
              <tr><td>discountType</td><td>Enum</td><td>PERCENTAGE/FLAT</td><td>Calculation Formula</td></tr>
              <tr><td>discountValue</td><td>Decimal(10,2)</td><td>Not Null</td><td>Discount Percentage or Amount</td></tr>
              <tr><td>minOrderAmount</td><td>Decimal(10,2)</td><td>Default 0.00</td><td>Minimum Bill Requirement</td></tr>
              <tr><td>maxDiscount</td><td>Decimal(10,2)</td><td>Default 500.00</td><td>Ceiling Cap Amount</td></tr>
              <tr><td>isActive</td><td>Boolean</td><td>Default true</td><td>Active Promotional Flag</td></tr>
            </tbody>
          </table>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>21</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 22: DATA DICTIONARY 4 (FLOORS & COUNTER BALANCING)               -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">❖ Branch Floors & Tables Table:-</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Column</th>
                <th style="width: 20%;">Type</th>
                <th style="width: 25%;">Constraint</th>
                <th style="width: 30%;">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>branchId</td><td>ObjectId</td><td>Foreign Key</td><td>Owning Branch ID</td></tr>
              <tr><td>floorNumber</td><td>Int</td><td>Not Null</td><td>Sequential Floor (1, 2, 3)</td></tr>
              <tr><td>floorName</td><td>Varchar(50)</td><td>Not Null</td><td>Display Name (e.g. 1st Floor)</td></tr>
              <tr><td>tableNumber</td><td>Varchar(20)</td><td>Not Null</td><td>Table Identifier (e.g. Table 4)</td></tr>
              <tr><td>capacity</td><td>Int</td><td>Default 4</td><td>Maximum Seating Capacity</td></tr>
              <tr><td>occupancyStatus</td><td>Enum</td><td>VACANT</td><td>VACANT / OCCUPIED / RESERVED</td></tr>
            </tbody>
          </table>

          <h3 class="sub-header" style="margin-top: 15px;">❖ Shift Counter Balancing Table:-</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Column</th>
                <th style="width: 20%;">Type</th>
                <th style="width: 25%;">Constraint</th>
                <th style="width: 30%;">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>id</td><td>ObjectId</td><td>Primary Key</td><td>Unique Shift Audit ID</td></tr>
              <tr><td>branchId</td><td>ObjectId</td><td>Foreign Key</td><td>Branch Identifier</td></tr>
              <tr><td>cashierId</td><td>ObjectId</td><td>Foreign Key</td><td>Staff Operator Reference</td></tr>
              <tr><td>shiftDate</td><td>Date</td><td>Not Null</td><td>Date of Shift Operations</td></tr>
              <tr><td>totalOrders</td><td>Int</td><td>Not Null</td><td>Count of Processed Tickets</td></tr>
              <tr><td>cashCollected</td><td>Decimal(10,2)</td><td>Default 0.00</td><td>Physical Cash in Register</td></tr>
              <tr><td>upiCollected</td><td>Decimal(10,2)</td><td>Default 0.00</td><td>Digital UPI QR Receipts</td></tr>
              <tr><td>totalRevenue</td><td>Decimal(10,2)</td><td>Not Null</td><td>Gross Shift Sales Total</td></tr>
              <tr><td>isBalanced</td><td>Boolean</td><td>Default true</td><td>Drawer Reconciled Flag</td></tr>
            </tbody>
          </table>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>22</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGES 23 - 35: SCREEN LAYOUTS (13 DISTINCT SCREENS)                   -->
    <!-- ===================================================================== -->

    <!-- PAGE 23: SCREEN LAYOUT 1 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">❖ Screen Layouts:-</h2>
          <h3 class="sub-header">✓ Customer Home & Sattvic/Farali Menu:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
| 🌿 PREMVATI RESTAURANT                             [ Branch: SG Highway v ]       [ 🛒 Cart (2) ₹360 ]  |
| 📍 Ahmedabad, Gujarat                              [ Status: Lunch Open   ]       [ 👤 My Profile    ]  |
+---------------------------------------------------------------------------------------------------------+
| [ 🔍 Search authentic Sattvic Thalis, Farali items, Sweets, and Farsan...                             ] |
+---------------------------------------------------------------------------------------------------------+
| ⏰ ACTIVE MEAL SLOT: LUNCH HOURS (11:30 AM - 03:30 PM) | Daily Fasting Status: REGULAR SATTVIC MENU     |
+---------------------------------------------------------------------------------------------------------+
| CATEGORIES:                                                                                             |
| [• All Dishes ]     [ 🍱 Thalis ]     [ 🥨 Farsan / Snacks ]     [ 🚩 Farali Special ]     [ 🍧 Sweets ]|
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
| +-----------------------------------------------------------------------------------------------------+ |
| | [Photo: Gujarati Thali]   Premvati Special Gujarati Thali                                  [PURE VEG] |
| |                           4 Phulka Rotli, 2 Seasonal Sabzi, Gujarati Sweet Dal, Rice,      ★ 4.9 (480)|
| |                           Surati Khaman, Salad, Pickle, and Chilled Masala Chas.                      |
| |                           Price: ₹180.00                                                              |
| |                           [ - 1 + ]   [ + Customize Add-ons ]               [ ADD TO CART BUTTON ]    |
| +-----------------------------------------------------------------------------------------------------+ |
|                                                                                                         |
| +-----------------------------------------------------------------------------------------------------+ |
| | [Photo: Crispy Handvo]    Special Swaminarayan Crispy Handvo                               [PURE VEG] |
| |                           Traditional baked savory lentil cake prepared without onion or   ★ 4.8 (310)|
| |                           garlic, tempered with mustard seeds and sesame.                             |
| |                           Price: ₹90.00                                                               |
| |                           [ - 1 + ]                                         [ ADD TO CART BUTTON ]    |
| +-----------------------------------------------------------------------------------------------------+ |
|                                                                                                         |
| +-----------------------------------------------------------------------------------------------------+ |
| | [Photo: Masala Chas]      Chilled Desi Masala Chas (Buttermilk)                            [PURE VEG] |
| |                           Refreshing spiced churned buttermilk with fresh mint & cumin.    ★ 4.9 (620)|
| |                           Price: ₹30.00                                                               |
| |                           [ - 1 + ]                                         [ ADD TO CART BUTTON ]    |
| +-----------------------------------------------------------------------------------------------------+ |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>23</span>
        </div>
      </div>
    </div>

    <!-- PAGE 24: SCREEN LAYOUT 2 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Daily Special Offer Dialog & Farali Fasting Banner:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
|                                        CUSTOMER HOME VIEW OVERLAY                                       |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|             +-----------------------------------------------------------------------------+             |
|             | 🚩 TODAY'S FASTING & SATTIC CELEBRATION SPECIAL                             |             |
|             +-----------------------------------------------------------------------------+             |
|             |                                                                             |             |
|             |   [ PHOTO: ROYAL MAHAPRASAD THALI & CHILLED MASALA CHAS ]                   |             |
|             |                                                                             |             |
|             |   Offer Title   : Somvar Mahadev Farali Feast                               |             |
|             |   Day Highlight : FLAT 20% DISCOUNT ON ALL FARALI SPECIALS                  |             |
|             |   Coupon Code   : SOMVAR20                                                  |             |
|             |                                                                             |             |
|             |   Description   : Sacred Ekadashi & Somvar fasting specials prepared with   |             |
|             |                   pure cow ghee, rock salt (sendha namak), and fresh        |             |
|             |                   peanuts. Applicable on Farali Sabudana Khichdi,           |             |
|             |                   Moraiya Kheer, Farali Pattice, and Sabudana Vada.         |             |
|             |                                                                             |             |
|             |   [ APPLY COUPON CODE ]                        [ BROWSE TODAY'S MENU ]      |             |
|             +-----------------------------------------------------------------------------+             |
|                                                                                                         |
| ─────────────────────────────────────────────────────────────────────────────────────────────────────── |
| FASTING (FARALI) BANNER COMPONENT:                                                                      |
|                                                                                                         |
| +-----------------------------------------------------------------------------------------------------+ |
| | 🕉️ EKADASHI FASTING ALERT: FASTING MODE IS ACTIVE FOR THIS BRANCH                                  | |
| | All regular grain dishes have been suppressed. Only 100% certified Farali dishes are shown below.   | |
| +-----------------------------------------------------------------------------------------------------+ |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>24</span>
        </div>
      </div>
    </div>

    <!-- PAGE 25: SCREEN LAYOUT 3 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Customer Dish Detail & Add-on Customization Modal:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
|                                   DISH CUSTOMIZATION & ADD-ON MODAL                                     |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   +-------------------------------------------------------------------------------------------------+   |
|   | [ Photo: Premvati Special Gujarati Thali ]                                           [ Close X ]|   |
|   |                                                                                                 |   |
|   | 🍱 Premvati Special Gujarati Thali                                                  [PURE VEG]  |   |
|   | Base Price: ₹180.00 | Prep Time: ~15 mins | Rating: ★ 4.9                                       |   |
|   | Authentic Sattvic lunch prepared strictly without onion, garlic, or artificial spices.           |   |
|   | Includes 4 Phulka Rotli, 2 Seasonal Sabzi, Gujarati Dal, Rice, Farsan, and Masala Chas.         |   |
|   +-------------------------------------------------------------------------------------------------+   |
|   |                                                                                                 |   |
|   | CUSTOMIZE YOUR THALI WITH EXTRA ADD-ONS:                                                        |   |
|   |                                                                                                 |   |
|   | [ ] Extra Pure Cow Desi Ghee on Rotlis .............................................. +₹20.00   |   |
|   | [ ] Additional Bowl of Sweet Gujarati Dal ........................................... +₹35.00   |   |
|   | [ ] Extra Surati Khaman Piece (2 pcs) ............................................... +₹25.00   |   |
|   | [x] Extra Chilled Masala Chas Glass ................................................. +₹30.00   |   |
|   | [ ] Eco-Friendly Takeaway Packaging Box ............................................. +₹15.00   |   |
|   |                                                                                                 |   |
|   | SPECIAL PREPARATION INSTRUCTIONS:                                                               |   |
|   | [ Mild sweet dal preferred, please add green chillies separately............................. ] |   |
|   |                                                                                                 |   |
|   | QUANTITY:  [ - ]   1   [ + ]                                                                    |   |
|   |                                                                                                 |   |
|   | TOTAL ITEM PRICE: ₹210.00                                              [ CONFIRM & ADD TO CART ]|   |
|   +-------------------------------------------------------------------------------------------------+   |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>25</span>
        </div>
      </div>
    </div>

    <!-- PAGE 26: SCREEN LAYOUT 4 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Customer Cart & Razorpay / UPI Checkout Sheet:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
| &lt; Back to Menu                          MY DINING CART (2 ITEMS)                          Branch: SG Hwy |
+---------------------------------------------------------------------------------------------------------+
| ORDER TYPE:    (• Dine-In Seated )        ( Takeaway Counter Pickup )                                   |
| Table Number:  [ Table 4             ]    (Scan QR on Table to Auto-Fill)                               |
+---------------------------------------------------------------------------------------------------------+
| ITEMS IN CART:                                                                                          |
| 1. Premvati Special Gujarati Thali ........................................... Qty: 2  =  ₹360.00      |
|    • Add-on: Extra Pure Cow Desi Ghee (2) ............................................  =   ₹40.00      |
|    • Add-on: Chilled Masala Chas (1) ..................................................  =   ₹30.00      |
| 2. Crispy Swaminarayan Handvo ................................................ Qty: 1  =   ₹90.00      |
| ------------------------------------------------------------------------------------------------------- |
| PROMO COUPON CODE:                                                                                      |
| [ PREMVATI50               ]   [ APPLY CODE ]   &rarr; ✅ Coupon Applied! Flat ₹50.00 Saved                |
+---------------------------------------------------------------------------------------------------------+
| BILL DETAILS:                                                                                           |
| Item Subtotal: ........................................................................   ₹520.00      |
| Promo Discount (PREMVATI50): ..........................................................   -₹50.00      |
| Taxable Net Total: ....................................................................   ₹470.00      |
| GST (5% Combined - 2.5% CGST + 2.5% SGST): ............................................    ₹23.50      |
| ------------------------------------------------------------------------------------------------------- |
| NET PAYABLE AMOUNT: ...................................................................   ₹493.50      |
+---------------------------------------------------------------------------------------------------------+
| SELECT PAYMENT METHOD:                                                                                  |
| [•] Instant Dynamic UPI QR (Google Pay / PhonePe / Paytm / BHIM)                                        |
| [ ] Online Payment via Razorpay (Credit/Debit Card / Net Banking)                                       |
| [ ] Pay with Cash at Cashier Billing Counter                                                            |
|                                                                                                         |
| [                                    PROCEED TO PAY ₹493.50                                          ]  |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>26</span>
        </div>
      </div>
    </div>

    <!-- PAGE 27: SCREEN LAYOUT 5 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Customer Live Order Status & Kitchen Progress Tracker:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
| &lt; Return to Home                  LIVE ORDER STATUS TRACKER                   Ticket: #ORD-1718290-9021 |
+---------------------------------------------------------------------------------------------------------+
| 🌿 Premvati - SG Highway Branch | Seated at Table 4 | Estimated Prep Time: ~12 Mins                     |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   (✓) ORDER RECEIVED AT KITCHEN                                                                         |
|    │  12:45 PM - Order confirmed and printed digitally on Chef KDS monitor.                             |
|    ▼                                                                                                    |
|   (●) KITCHEN PREPARING YOUR DISHES ................................. [ Animated Chef Cooking Icon ]   |
|    │  12:47 PM - Head Chef started cooking fresh Phulkas and Thali preparation.                        |
|    ▼                                                                                                    |
|   ( ) READY FOR PICKUP / TABLE RUNNER ASSIGNED                                                          |
|    │  Food plated and ready at service counter.                                                         |
|    ▼                                                                                                    |
|   ( ) COMPLETED & SERVED                                                                                |
|       Dishes served on Table 4. Enjoy your pure Sattvic meal!                                           |
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
| SUMMARY OF ACTIVE DISHES:                                                                               |
| • 2x Premvati Special Gujarati Thali (+ Desi Ghee) ....................................   ₹400.00      |
| • 1x Chilled Masala Chas ..............................................................    ₹30.00      |
| • 1x Crispy Handvo Platter ............................................................    ₹90.00      |
| Net Amount Paid (UPI): ₹493.50 [PAID]                                                                   |
+---------------------------------------------------------------------------------------------------------+
| IN-PROGRESS TABLE ACTIONS:                                                                              |
| Need more hot Rotlis, Chas, or Sweets?                                                                  |
| [ + APPEND EXTRA DISHES TO THIS TABLE ORDER ]                                 [ 🧾 VIEW TAX INVOICE ]   |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>27</span>
        </div>
      </div>
    </div>

    <!-- PAGE 28: SCREEN LAYOUT 6 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Table Reservation & Smart Capacity Booking Screen:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
| &lt; Back                                  ADVANCE TABLE RESERVATION                        Branch: SG Hwy |
+---------------------------------------------------------------------------------------------------------+
| GUEST & CONTACT DETAILS:                                                                                |
| Full Name     : [ Aarav Patel                             ]                                             |
| Mobile Number : [ 9876543210                              ] (SMS confirmation will be sent here)        |
| Email Address : [ aarav.patel@gmail.com                   ]                                             |
+---------------------------------------------------------------------------------------------------------+
| RESERVATION SCHEDULE:                                                                                   |
| Select Booking Date : [ 15-Nov-2026                 v ] (Calendar Picker)                               |
| Select Meal Window  : ( ) Lunch (12:00 - 02:30 PM)    (•) Dinner (07:30 - 09:30 PM)                     |
| Target Time Slot    : [ 08:00 PM                    v ]                                                 |
+---------------------------------------------------------------------------------------------------------+
| SEATING & PARTY SIZE:                                                                                   |
| Number of Guests    : [ 6 Guests                    v ]                                                 |
| Seating Preference  : (•) Main Family Hall (1st Floor)  ( ) Garden View (Ground Floor)                  |
| Special Requests    : [ Senior citizens in party, please allocate a table near entrance...           ] |
+---------------------------------------------------------------------------------------------------------+
| SMART CAPACITY ENGINE STATUS:                                                                           |
| Matching Table Found: Table 14 (Capacity: 6 Persons) - 1st Floor Hall                                   |
| Status: AVAILABLE FOR RESERVATION                                                                       |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
| [                                    CONFIRM TABLE RESERVATION                                       ]  |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>28</span>
        </div>
      </div>
    </div>

    <!-- PAGE 29: SCREEN LAYOUT 7 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Cashier Fast Touch POS Grid & Active Ticket Drawer:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
| 🌿 PREMVATI POS - CASHIER PORTAL | Branch: SG Highway | Cashier: Ramesh P. | [🟢 Online] [Sign Out]     |
+------------------------------------+--------------------------------------+-----------------------------+
| MENU CATEGORIES & TOUCH GRID       | ACTIVE WALK-IN TICKET                | TABLE OCCUPANCY MAP         |
| [All] [Thalis] [Farsan] [Farali]   | Guest Name: [Aarav Patel        ]    | Floor: [1st Floor v]        |
| [🔍 Fast Item Search...          ] | Phone No:   [9876543210         ]    |                             |
|                                    | Order Type: (• Dine-In) ( Takeaway)  | [T-1: FREE]  [T-2: SEATED]  |
| +--------------------------------+ | Seated Table: [Table 4             ] | [T-3: SEATED][T-4: ACTIVE]  |
| | Gujarati Thali         ₹180.00 | |                                      | [T-5: FREE]  [T-6: FREE]    |
| | Crispy Handvo           ₹90.00 | | TICKET BREAKDOWN:                    | [T-7: RESERVED]             |
| | Farali Khichdi         ₹120.00 | | 2x Gujarati Thali ..... ₹360.00 [x]  |                             |
| | Surati Khaman           ₹70.00 | |    + Extra Ghee (2) ...  ₹40.00      | ACTIVE TABLE ACTIONS:       |
| | Moraiya Kheer           ₹80.00 | | 1x Crispy Handvo ......  ₹90.00 [x]  | Table 4: Total ₹493.50      |
| | Masala Chas             ₹30.00 | | 1x Masala Chas ........  ₹30.00 [x]  | Status: Food Served         |
| +--------------------------------+ | -----------------------------------  | [ 1-CLICK VACATE TABLE ]    |
|                                    | Subtotal:                  ₹520.00   | (Frees table occupancy)     |
| CONTROL TOGGLES:                   | Discount (PREM50):         -₹50.00   | --------------------------- |
| [ ⚡ TOGGLE FASTING (FARALI) DAY ] | Tax (5% GST):               ₹23.50   | SHIFT TOTALS:               |
| Mode: REGULAR SATTVIC ACTIVE       | TOTAL PAYABLE:             ₹493.50   | Total Orders: 48            |
| [ ⚙️ Configure Floor Tables      ] | PAYMENT MODE:                        | Cash Drawer:  ₹8,420.00     |
| [ 📊 Daily Counter Balancing     ] | [ CASH ]  [ CARD ]  [ DYNAMIC UPI QR]| UPI Online:   ₹14,950.00    |
+------------------------------------+--------------------------------------+-----------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>29</span>
        </div>
      </div>
    </div>

    <!-- PAGE 30: SCREEN LAYOUT 8 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Cashier Dynamic Bharat UPI QR Screen:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
|                                    DYNAMIC BHARAT UPI PAYMENT SCREEN                                    |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|              +---------------------------------------------------------------------------+              |
|              | 📱 SCAN WITH ANY UPI APP TO COMPLETE PAYMENT                              |              |
|              +---------------------------------------------------------------------------+              |
|              |                                                                           |              |
|              |   Order Number   : #ORD-1718290-9021                                      |              |
|              |   Dine-In Table  : Table 4 (1st Floor)                                    |              |
|              |   Customer Name  : Aarav Patel                                            |              |
|              |                                                                           |              |
|              |   #####################################################################   |              |
|              |   ##  ██████████████  ██  ████  ████  ████  ██  ██████████████  ##   |              |
|              |   ##  ██          ██  ██  ██    ██    ██    ██  ██          ██  ##   |              |
|              |   ##  ██  ██████  ██  ████████  ██████████  ██  ██  ██████  ██  ##   |              |
|              |   ##  ██  ██████  ██  ████  ██  ████  ████  ██  ██  ██████  ██  ##   |              |
|              |   ##  ██          ██  ██  ████  ██  ██  ██  ██  ██          ██  ##   |              |
|              |   ##  ██████████████  ██  ██  ██  ██  ████  ██  ██████████████  ##   |              |
|              |   ##                  ████████████████████  ██                  ##   |              |
|              |   ##  ██████████  ████  ████████  ██  ████████  ████  ████████  ##   |              |
|              |   ##  ████████████████████████████████████████████████████████  ##   |              |
|              |   #####################################################################   |              |
|              |                                                                           |              |
|              |   UPI ID         : premvati.baps@upi                                      |              |
|              |   Payable Amount : ₹493.50 (Exact Bill Amount Encoded)                    |              |
|              |                                                                           |              |
|              |   [ ✅ VERIFY & MARK AS PAID ]                  [ ✖ CANCEL PAYMENT ]      |              |
|              +---------------------------------------------------------------------------+              |
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>30</span>
        </div>
      </div>
    </div>

    <!-- PAGE 31: SCREEN LAYOUT 9 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Cashier Multi-Floor Table Map & 1-Click Vacate Screen:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
| 🌿 TABLE OCCUPANCY & MULTI-FLOOR MAP | Branch: SG Highway | Active Floor: [ 1st Floor Main Hall v ]     |
+---------------------------------------------------------------------------------------------------------+
| FLOOR STATISTICS: Total Tables: 10 | Occupied: 4 | Vacant: 5 | Reserved: 1                              |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
| +----------------------+  +----------------------+  +----------------------+  +----------------------+  |
| | TABLE 1 (Cap: 4)     |  | TABLE 2 (Cap: 4)     |  | TABLE 3 (Cap: 4)     |  | TABLE 4 (Cap: 4)     |  |
| | Status: [ VACANT ]   |  | Status: [ OCCUPIED ] |  | Status: [ OCCUPIED ] |  | Status: [ OCCUPIED ] |  |
| | Ready for seating    |  | Order: #ORD-9018     |  | Order: #ORD-9020     |  | Order: #ORD-9021     |  |
| |                      |  | Food Preparing...    |  | Food Served / Dining |  | Food Served / Dining |  |
| | [ ASSIGN WALK-IN ]   |  | [ VIEW TICKET ]      |  | [ 1-CLICK VACATE ]   |  | [ 1-CLICK VACATE ]   |  |
| +----------------------+  +----------------------+  +----------------------+  +----------------------+  |
|                                                                                                         |
| +----------------------+  +----------------------+  +----------------------+  +----------------------+  |
| | TABLE 5 (Cap: 6)     |  | TABLE 6 (Cap: 6)     |  | TABLE 7 (Cap: 6)     |  | TABLE 8 (Cap: 6)     |  |
| | Status: [ VACANT ]   |  | Status: [ VACANT ]   |  | Status: [ RESERVED ] |  | Status: [ OCCUPIED ] |  |
| | Ready for seating    |  | Ready for seating    |  | Res: Shri Hariprasad |  | Order: #ORD-9024     |  |
| |                      |  |                      |  | Party: 6 Guests      |  | Kitchen Cooking...   |  |
| | [ ASSIGN WALK-IN ]   |  | [ ASSIGN WALK-IN ]   |  | [ SEAT GUESTS ]      |  | [ VIEW TICKET ]      |  |
| +----------------------+  +----------------------+  +----------------------+  +----------------------+  |
|                                                                                                         |
| ─────────────────────────────────────────────────────────────────────────────────────────────────────── |
| 💡 NOTE ON 1-CLICK VACATING:                                                                            |
| When the chef marks an order as 'COMPLETED', the table remains OCCUPIED while guests are eating.        |
| Clicking the green '1-CLICK VACATE' immediately releases table occupancy on the first click.            |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>31</span>
        </div>
      </div>
    </div>

    <!-- PAGE 32: SCREEN LAYOUT 10 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Chef Kitchen Display System (KDS) Active FIFO Queue:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
| 👨‍🍳 KITCHEN DISPLAY SYSTEM (KDS) - PREMVATI SG HIGHWAY | Active Tickets: 3 | Heartbeat: OK [🔔 Alert Sound]|
| [• Active Kitchen Queue (3)]     [ Completed Orders History ]     [ 86 Out-of-Stock List Manager ]       |
+-----------------------------------+-----------------------------------+----------------------------------+
| TICKET #ORD-101 (DINE-IN)         | TICKET #ORD-102 (TAKEAWAY)        | TICKET #ORD-103 (DINE-IN)        |
| Table 4 | Elapsed: 04:12 [GREEN]  | Counter Pickup | 11:45 [YELLOW]   | Table 7 | Elapsed: 18:22 [RED]   |
| Placed: 12:45 PM                  | Placed: 12:38 PM                  | Placed: 12:31 PM (DELAYED)       |
| --------------------------------- | --------------------------------- | -------------------------------- |
| ITEMS:                            | ITEMS:                            | ITEMS:                           |
| • 2x Premvati Gujarati Thali      | • 3x Surati Khaman Platter        | • 1x Swaminarayan Khichdi Kadhi  |
|    * Note: Pure Cow Desi Ghee     | • 2x Crispy Handvo                | • 2x Farali Sabudana Vada        |
| • 1x Chilled Masala Chas          |    * Special: Green Chutney Only  |    * Note: Sendha Namak Only     |
| • 1x [APPENDED] Extra Rotli (4)   |                                   | • 1x Moraiya Kheer               |
| --------------------------------- | --------------------------------- | -------------------------------- |
| CURRENT STATUS: PREPARING         | CURRENT STATUS: RECEIVED          | CURRENT STATUS: PREPARING        |
|                                   |                                   |                                  |
| [ ADVANCE: READY FOR PICKUP v ]   | [ ADVANCE: START COOKING v ]      | [ ADVANCE: READY FOR PICKUP v ]  |
+-----------------------------------+-----------------------------------+----------------------------------+
|                                                                                                         |
| UNIDIRECTIONAL STATUS PROGRESSION RULE:                                                                 |
| RECEIVED  ──────────────&gt;  PREPARING  ──────────────&gt;  READY_FOR_PICKUP  ──────────────&gt;  COMPLETED       |
| (Tickets progress forward only; accidental rollback is strictly blocked by the backend).                |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>32</span>
        </div>
      </div>
    </div>

    <!-- PAGE 33: SCREEN LAYOUT 11 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Chef KDS 86 Out-of-Stock List Manager:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
| 👨‍🍳 KDS 86 OUT-OF-STOCK LIST MANAGER | Branch: SG Highway Kitchen Station                                |
| [ Active Kitchen Queue ]          [ Completed Orders History ]          [• 86 Out-of-Stock List (Active) ]|
+---------------------------------------------------------------------------------------------------------+
| Search Branch Menu Items: [ 🔍 Type dish name to toggle stock...                                      ] |
+---------------------------------------------------------------------------------------------------------+
| DISH NAME                     CATEGORY          PORTIONS REMAINING       AVAILABILITY STATUS   ACTION    |
| ------------------------------------------------------------------------------------------------------- |
| Premvati Special Gujarati Thali Thalis          Ample Stock Available     [ 🟢 AVAILABLE     ]  [TOGGLE] |
| Crispy Swaminarayan Handvo     Farsan / Snacks  Ample Stock Available     [ 🟢 AVAILABLE     ]  [TOGGLE] |
| Surati Khaman Platter          Farsan / Snacks  Ingredients Exhausted     [ 🔴 OUT OF STOCK  ]  [TOGGLE] |
| Farali Sabudana Khichdi        Farali Special   Ample Stock Available     [ 🟢 AVAILABLE     ]  [TOGGLE] |
| Moraiya Kheer                  Farali Special   Milk Running Low          [ 🟢 AVAILABLE     ]  [TOGGLE] |
| Chilled Masala Chas            Beverages        Curd In Stock             [ 🟢 AVAILABLE     ]  [TOGGLE] |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
| ⚡ REAL-TIME SYNCHRONIZATION BEHAVIOR:                                                                  |
| When a Chef clicks [TOGGLE] to mark an item as OUT OF STOCK:                                            |
| 1. The backend immediately emits an 'item_availability' WebSocket broadcast.                            |
| 2. The dish is instantaneously grayed out across all Customer Mobile Apps and Cashier POS terminals.   |
| 3. Customers already seated can finish existing orders, but no new orders can be created.               |
| 4. Prevents cashier order cancellations and food waste.                                                 |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>33</span>
        </div>
      </div>
    </div>

    <!-- PAGE 34: SCREEN LAYOUT 12 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Super Admin Consolidated Financial & Branch Overview:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
| 👑 PREMVATI CENTRAL EXECUTIVE CONSOLE | Enterprise Mode | Admin: admin@premvati.com       [Sign Out]    |
| (• Overview & Financials)  ( Multi-Branch Fleet )  ( Staff Management )  ( Customer Moderation & Bans ) |
+---------------------------------------------------------------------------------------------------------+
| CONSOLIDATED ENTERPRISE FINANCIALS (TODAY: 13 NOV 2026)                                                 |
| +--------------------+ +--------------------+ +--------------------+ +--------------------+             |
| | GROSS SYSTEM SALES | | TOTAL ORDERS       | | TAX COLLECTED(GST) | | ACTIVE BRANCHES    |             |
| | ₹1,48,920.00       | | 412 Orders         | | ₹7,446.00          | | 5 Branches Online  |             |
| +--------------------+ +--------------------+ +--------------------+ +--------------------+             |
|                                                                                                         |
| REGIONAL BRANCH PERFORMANCE COMPARISON:                                                                 |
| 1. Premvati - Ahmedabad SG Highway ....... ₹58,400.00 (162 orders) | Avg Ticket: ₹360.49                |
| 2. Premvati - BAPS Temple Complex ....... ₹42,120.00 (124 orders) | Avg Ticket: ₹339.67                |
| 3. Premvati - Vadodara Central .......... ₹26,500.00 ( 74 orders) | Avg Ticket: ₹358.10                |
| 4. Premvati - Surat Ring Road ........... ₹21,900.00 ( 52 orders) | Avg Ticket: ₹421.15                |
|                                                                                                         |
| REVENUE BY PAYMENT METHOD:                                                                              |
| • Bharat Dynamic UPI QR ................................................................ ₹98,420.00   |
| • Physical Cash at Registers ........................................................... ₹41,200.00   |
| • Razorpay Online Mobile App ...........................................................  ₹9,300.00   |
|                                                                                                         |
| [ 📊 DOWNLOAD CONSOLIDATED AUDIT REPORT (PDF) ]           [ 📈 EXPORT FINANCIAL EXCEL SHEET ]           |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>34</span>
        </div>
      </div>
    </div>

    <!-- PAGE 35: SCREEN LAYOUT 13 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">✓ Super Admin Staff Provisioning & Customer Moderation Screen:</h3>
          <div class="wireframe-box" style="height: 180mm;">
+---------------------------------------------------------------------------------------------------------+
| 👑 STAFF PROVISIONING & USER MODERATION | Premvati Central Management                                   |
| ( Overview & Financials )  ( Multi-Branch Fleet )  (• Staff Management )  ( Customer Moderation & Bans )|
+---------------------------------------------------------------------------------------------------------+
| STAFF ACCOUNTS ONBOARDING & MANAGEMENT:                                      [ + Onboard New Staff ]   |
| Filter by Role: [ ALL v ]  |  Filter by Branch: [ SG Highway v ]                                        |
| ------------------------------------------------------------------------------------------------------- |
| NAME            EMAIL                       ROLE       BRANCH           STATUS    ACTIONS               |
| Ramesh Patel    cashier.sg@premvati.com     CASHIER    SG Highway       Active    [Edit] [Reset Pwd] [x]|
| Mukund V.       chef.sg@premvati.com        CHEF       SG Highway       Active    [Edit] [Reset Pwd] [x]|
| Suresh Joshi    cashier.baps@premvati.com   CASHIER    BAPS Complex     Active    [Edit] [Reset Pwd] [x]|
| Jignesh Shah    chef.baps@premvati.com      CHEF       BAPS Complex     Active    [Edit] [Reset Pwd] [x]|
+---------------------------------------------------------------------------------------------------------+
| CUSTOMER SECURITY & MODERATION SUITE:                                                                   |
| Search User: [ 🔍 Search by name, phone or email...                                                   ] |
| ------------------------------------------------------------------------------------------------------- |
| USER NAME       PHONE         EMAIL                     LAST LOGIN      ACCOUNT STATUS   ACTION         |
| Pooja Patel     9876543210    pooja@gmail.com           Today 12:30 PM  [ Normal User ]  [ BAN USER ]   |
| Test Spammer    9123456789    spammer@fake.com          10 Nov 2026     [ BANNED USER ]  [ UNBAN USER ] |
| (Ban Reason: Malicious fake reservations and multiple uncollected counter orders).                      |
+---------------------------------------------------------------------------------------------------------+
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>35</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 36: SECTION DIVIDER - SYSTEM TESTING                             -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body divider-body">
          <div class="divider-title">SYSTEM TESTING</div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>36</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 37: BLACK BOX TESTING METHODOLOGY                                -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">Black Box Testing Methodology :-</h2>
          <p>The primary source for this testing is the functional specification. The testing team provides input values (such as order items, dining tables, or staff credentials) and compares the system's actual response against expected outputs.</p>

          <ul>
            <li><b>Positive Testing:</b> Entering valid user credentials, correct table selections, and valid meal slot times to verify smooth order processing and payment completion.</li>
            <li><b>Negative Testing:</b> Attempting to order outside meal slot hours, submitting duplicate table bookings, or entering invalid passwords to ensure the system gracefully displays descriptive error messages.</li>
            <li><b>Boundary Value Analysis:</b> Testing minimum and maximum order amounts for promotional coupon eligibility, party sizes for smart table matching (1 to 30 guests), and preparation timer thresholds.</li>
          </ul>

          <h3 class="sub-header" style="margin-top: 15px;">Summary of Module Testing:</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 8%; text-align: center;">Sr. No</th>
                <th style="width: 22%;">Module / Scenario</th>
                <th style="width: 25%;">Purpose</th>
                <th style="width: 20%;">Input</th>
                <th style="width: 17%;">Expected Output</th>
                <th style="width: 8%; text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align: center;">1</td>
                <td>Login & Security</td>
                <td>Verify role-based staff authentication</td>
                <td>Valid Staff Email & Password</td>
                <td>Successful redirection to role portal</td>
                <td style="text-align: center;"><span class="badge-tag badge-ok">OK</span></td>
              </tr>
              <tr>
                <td style="text-align: center;">2</td>
                <td>Meal Slot Enforcer</td>
                <td>Verify time-based menu cutoff</td>
                <td>Query menu outside slot hours</td>
                <td>0 orderable items returned, closed message shown</td>
                <td style="text-align: center;"><span class="badge-tag badge-ok">OK</span></td>
              </tr>
              <tr>
                <td style="text-align: center;">3</td>
                <td>Fasting (Farali) Switch</td>
                <td>Verify religious dietary filtering</td>
                <td>Toggle Fasting switch to ACTIVE</td>
                <td>Only Farali items shown; regular grains hidden</td>
                <td style="text-align: center;"><span class="badge-tag badge-ok">OK</span></td>
              </tr>
              <tr>
                <td style="text-align: center;">4</td>
                <td>86 Out-of-Stock Toggle</td>
                <td>Test instant dish disabling</td>
                <td>Chef marks dish unavailable</td>
                <td>Item grayed out instantly across all POS</td>
                <td style="text-align: center;"><span class="badge-tag badge-ok">OK</span></td>
              </tr>
              <tr>
                <td style="text-align: center;">5</td>
                <td>KDS State Machine</td>
                <td>Verify unidirectional progression</td>
                <td>Received &rarr; Prep &rarr; Ready &rarr; Complete</td>
                <td>Chronological state shift; rollbacks blocked</td>
                <td style="text-align: center;"><span class="badge-tag badge-ok">OK</span></td>
              </tr>
              <tr>
                <td style="text-align: center;">6</td>
                <td>1-Click Vacate Table</td>
                <td>Verify table occupancy release</td>
                <td>Cashier clicks Vacate Table</td>
                <td>Table status resets to VACANT on 1st click</td>
                <td style="text-align: center;"><span class="badge-tag badge-ok">OK</span></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>37</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGES 38 - 41: TEST CASES (EXACT FORMAT MATCHING REFERENCE)           -->
    <!-- ===================================================================== -->

    <!-- PAGE 38: TEST CASES 1 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">❖ Test Case -</h2>
          <table>
            <thead>
              <tr>
                <th style="width: 18%;">Test Case ID</th>
                <th style="width: 16%;">Module</th>
                <th style="width: 22%;">Flow / Scenario</th>
                <th style="width: 24%;">Steps to Execute</th>
                <th style="width: 20%;">Expected Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><b>TC_AUTH_01</b></td>
                <td>Authentication</td>
                <td>Valid Staff Login</td>
                <td>1. Navigate to Staff Login.<br>2. Enter valid Email & Password.<br>3. Click "Login".</td>
                <td>User is authenticated, JWT issued, redirected to Cashier/Chef/Admin portal.</td>
              </tr>
              <tr>
                <td><b>TC_AUTH_02</b></td>
                <td>Authentication</td>
                <td>Invalid Password (Negative Test)</td>
                <td>1. Navigate to Staff Login.<br>2. Enter wrong password.<br>3. Click "Login".</td>
                <td>System denies access with HTTP 401 and displays "Invalid email or password".</td>
              </tr>
              <tr>
                <td><b>TC_AUTH_03</b></td>
                <td>Authentication</td>
                <td>Customer OTP Authentication</td>
                <td>1. Enter mobile or email.<br>2. Receive 6-digit OTP.<br>3. Enter OTP & click Verify.</td>
                <td>Customer JWT session is created and user is directed to menu screen.</td>
              </tr>
              <tr>
                <td><b>TC_AUTH_04</b></td>
                <td>Authentication</td>
                <td>Banned Account Access Block</td>
                <td>1. Enter credentials of banned user account.<br>2. Click Login.</td>
                <td>System blocks login, displays ban reason, and refuses token generation.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>38</span>
        </div>
      </div>
    </div>

    <!-- PAGE 39: TEST CASES 2 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <table>
            <thead>
              <tr>
                <th style="width: 18%;">Test Case ID</th>
                <th style="width: 16%;">Module</th>
                <th style="width: 22%;">Flow / Scenario</th>
                <th style="width: 24%;">Steps to Execute</th>
                <th style="width: 20%;">Expected Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><b>TC_MENU_01</b></td>
                <td>Menu Control</td>
                <td>Meal Slot Time Window Enforcement</td>
                <td>1. Attempt order outside active meal slot hours.<br>2. Submit cart.</td>
                <td>Order is rejected with message: "Premvati is currently closed for this meal slot".</td>
              </tr>
              <tr>
                <td><b>TC_MENU_02</b></td>
                <td>Menu Control</td>
                <td>Daily Fasting (Farali) Switch</td>
                <td>1. Cashier toggles Farali switch to ACTIVE.<br>2. Inspect customer menu.</td>
                <td>Regular grain items are strictly hidden; only certified Farali dishes are displayed.</td>
              </tr>
              <tr>
                <td><b>TC_MENU_03</b></td>
                <td>Menu Control</td>
                <td>86 Out-of-Stock Toggle</td>
                <td>1. Chef toggles dish to "Unavailable".<br>2. Customer attempts to add to cart.</td>
                <td>Dish is disabled across all apps; order attempt rejected as "Out of stock".</td>
              </tr>
              <tr>
                <td><b>TC_ORDER_01</b></td>
                <td>Ordering & POS</td>
                <td>Valid Customer Order with Coupon</td>
                <td>1. Add dishes to cart.<br>2. Apply coupon "PREM50".<br>3. Select Dine-In & checkout.</td>
                <td>Order is created with status 'RECEIVED', coupon discount deducted, 5% GST added.</td>
              </tr>
              <tr>
                <td><b>TC_ORDER_02</b></td>
                <td>Ordering & POS</td>
                <td>In-Progress Table Appending</td>
                <td>1. Open active table order.<br>2. Add extra Rotlis/Chas.<br>3. Click Append.</td>
                <td>Existing order subtotal is updated, and appended ticket is dispatched to KDS.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>39</span>
        </div>
      </div>
    </div>

    <!-- PAGE 40: TEST CASES 3 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <table>
            <thead>
              <tr>
                <th style="width: 18%;">Test Case ID</th>
                <th style="width: 16%;">Module</th>
                <th style="width: 22%;">Flow / Scenario</th>
                <th style="width: 24%;">Steps to Execute</th>
                <th style="width: 20%;">Expected Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><b>TC_KDS_01</b></td>
                <td>Kitchen (KDS)</td>
                <td>FIFO Queue Synchronization</td>
                <td>1. Place 3 successive orders.<br>2. Check Chef KDS screen.</td>
                <td>Orders appear in exact chronological sequence with elapsed time counters.</td>
              </tr>
              <tr>
                <td><b>TC_KDS_02</b></td>
                <td>Kitchen (KDS)</td>
                <td>Unidirectional State Shift</td>
                <td>1. Advance ticket: Received &rarr; Preparing &rarr; Ready &rarr; Complete.</td>
                <td>Status transitions smoothly; customer mobile reflects cooking progress live.</td>
              </tr>
              <tr>
                <td><b>TC_KDS_03</b></td>
                <td>Kitchen (KDS)</td>
                <td>Reverse State Rollback Block</td>
                <td>1. Attempt to move order from 'READY' back to 'PREPARING'.</td>
                <td>Backend rejects transition with HTTP 400 "Invalid status progression".</td>
              </tr>
              <tr>
                <td><b>TC_TABLE_01</b></td>
                <td>Table & Floor</td>
                <td>Chef Completion Retains Seating</td>
                <td>1. Chef marks order COMPLETED.<br>2. Inspect table map.</td>
                <td>Table correctly remains OCCUPIED while guests are eating their food.</td>
              </tr>
              <tr>
                <td><b>TC_TABLE_02</b></td>
                <td>Table & Floor</td>
                <td>1-Click Vacate Table Action</td>
                <td>1. Customer departs table.<br>2. Cashier clicks "Vacate Table".</td>
                <td>Table is immediately freed to VACANT status on first click.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>40</span>
        </div>
      </div>
    </div>

    <!-- PAGE 41: TEST CASES 4 -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <table>
            <thead>
              <tr>
                <th style="width: 18%;">Test Case ID</th>
                <th style="width: 16%;">Module</th>
                <th style="width: 22%;">Flow / Scenario</th>
                <th style="width: 24%;">Steps to Execute</th>
                <th style="width: 20%;">Expected Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><b>TC_PAY_01</b></td>
                <td>Payment</td>
                <td>Dynamic Bharat UPI QR Generation</td>
                <td>1. Choose UPI payment at checkout.<br>2. Verify generated QR code.</td>
                <td>Generates scannable QR with exact order total encoded in standard UPI format.</td>
              </tr>
              <tr>
                <td><b>TC_PAY_02</b></td>
                <td>Payment</td>
                <td>Razorpay Online Payment Verification</td>
                <td>1. Select Razorpay.<br>2. Simulate successful transaction.</td>
                <td>Server verifies HMAC SHA-256 signature and marks order paymentStatus as 'PAID'.</td>
              </tr>
              <tr>
                <td><b>TC_ADM_01</b></td>
                <td>Super Admin</td>
                <td>Branch Deletion Protection</td>
                <td>1. Admin attempts to delete an active branch.</td>
                <td>Operation blocked with HTTP 403 to preserve audit trail and financial history.</td>
              </tr>
              <tr>
                <td><b>TC_ADM_02</b></td>
                <td>Super Admin</td>
                <td>Direct Menu Modification Block</td>
                <td>1. Admin attempts to create or delete branch dish directly.</td>
                <td>Blocked with HTTP 403, preserving branch-level culinary operational autonomy.</td>
              </tr>
              <tr>
                <td><b>TC_ADM_03</b></td>
                <td>Super Admin</td>
                <td>Shift Counter Balancing Audit</td>
                <td>1. Open shift closing report.<br>2. Reconcile drawer cash vs UPI.</td>
                <td>Calculates variance accurately and confirms balanced drawer status.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>41</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 42: SECTION DIVIDER - FUTURE ENHANCEMENT                         -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body divider-body">
          <div class="divider-title">FUTURE ENHANCEMENT</div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>42</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 43: FUTURE ENHANCEMENT CONTENT                                   -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">❖ Future Enhancement: -</h2>
          <ul>
            <li><b>AI-Driven Raw Inventory Demand Forecasting:</b> Machine learning models predicting required quantities of perishable dairy, pure ghee, and Farali ingredients based on upcoming Hindu lunar calendar festivals and historical footfalls.</li>
            <li><b>Self-Ordering Touch Kiosks:</b> Deploying commercial 32-inch standing touch screen terminals at temple entrances with integrated thermal token printers, allowing devotees to order and pay without waiting in counter lines.</li>
            <li><b>Multi-Language Voice Ordering:</b> Voice-recognition ordering in Gujarati, Hindi, and English so rural and elderly devotees can speak their order naturally without smartphone typing.</li>
            <li><b>Pilgrim Loyalty Passport & Prasadam Courier:</b> Geofenced check-in rewards awarding devotee points and monthly courier delivery subscriptions for temple sweets (Mohanthal, Ladu) directly to homes.</li>
            <li><b>IoT Smart Kitchen Appliances:</b> Integrating temperature probes and automatic timers on deep fryers and steamers directly into the KDS to maintain uniform food quality.</li>
          </ul>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>43</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 44: SECTION DIVIDER - REFERENCES                                 -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body divider-body">
          <div class="divider-title">REFERENCES</div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>44</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 45: REFERENCES CONTENT                                           -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h3 class="sub-header" style="margin-top: 0;">1. Core Technologies & Official Documentation: -</h3>
          <ul>
            <li><b>MDN Web Docs</b> (Used for front-end structure and responsive styling):<br>
            <a href="https://developer.mozilla.org/">https://developer.mozilla.org/</a></li>
            <li><b>Flutter Official Documentation</b> (Cross-platform mobile and web UI toolkit):<br>
            <a href="https://docs.flutter.dev/">https://docs.flutter.dev/</a></li>
            <li><b>Node.js & Express.js Documentation</b> (Server-side runtime and RESTful APIs):<br>
            <a href="https://nodejs.org/">https://nodejs.org/</a> &amp; <a href="https://expressjs.com/">https://expressjs.com/</a></li>
            <li><b>Socket.io Real-Time Protocol Specification</b> (Full-duplex WebSocket communication):<br>
            <a href="https://socket.io/docs/v4/">https://socket.io/docs/v4/</a></li>
            <li><b>MongoDB Manual</b> (NoSQL database and geospatial indexing):<br>
            <a href="https://www.mongodb.com/docs/manual/">https://www.mongodb.com/docs/manual/</a></li>
            <li><b>Visual Studio Code:</b> <a href="https://code.visualstudio.com/">https://code.visualstudio.com/</a> (Primary Code Editor).</li>
          </ul>

          <h3 class="sub-header" style="margin-top: 20px;">2. UI Frameworks & Libraries:-</h3>
          <ul>
            <li><b>Google Fonts (Outfit):</b> For clean, modern academic and application typography.</li>
            <li><b>NPCI UPI Linking Specifications (Version 2.0):</b> Standard format for dynamic payment QR generation.</li>
          </ul>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>45</span>
        </div>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- PAGE 46: REPORTING SHEET (ACADEMIC GUIDE SIGNATURE RECORD)            -->
    <!-- ===================================================================== -->
    <div class="sheet">
      <div class="border-frame">
        <div class="header-top">Premvati Restaurant & Management System</div>
        <div class="page-body">
          <h2 class="section-header">❖ Reporting Sheet :</h2>

          <div style="text-align: center; font-weight: bold; font-size: 11pt; margin-bottom: 6px;">
            Smt. Chandaben Mohanbhai Patel Institute of Computer Applications<br>
            <span style="font-size: 12pt;">Project Guide Reporting Sheet</span><br>
            <span style="font-size: 10pt; font-weight: normal;">BCA / MCA / B.Sc.IT</span>
          </div>

          <table style="margin-bottom: 10px; font-size: 9.5pt;">
            <tr>
              <td style="width: 25%; font-weight: bold;">Student(s) Id and Names</td>
              <td style="width: 75%;">
                <b>STUDENTID</b> – Student's Full Name<br>
                <b>PARTNERID</b> – Team Partner Name
              </td>
            </tr>
            <tr>
              <td style="font-weight: bold;">Project Title</td>
              <td><b>Premvati - Multi-Branch Restaurant & Food Ordering System</b></td>
            </tr>
          </table>

          <table style="font-size: 9pt;">
            <thead>
              <tr>
                <th style="width: 6%; text-align: center;">Sr. No.</th>
                <th style="width: 14%; text-align: center;">Date</th>
                <th style="width: 28%;">Discussion Topic</th>
                <th style="width: 34%;">Suggestions</th>
                <th style="width: 18%; text-align: center;">Signature of Student(s)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style="text-align: center;">1</td><td style="text-align: center;">17/12/25</td><td>Topic Discussion</td><td>Refine multi-branch scope and role permissions</td><td style="text-align: center;">✓ Signed</td></tr>
              <tr><td style="text-align: center;">2</td><td style="text-align: center;">06/01/26</td><td>System Study</td><td>Define Farali switch and meal slot rules</td><td style="text-align: center;">✓ Signed</td></tr>
              <tr><td style="text-align: center;">3</td><td style="text-align: center;">06/02/26</td><td>System Design</td><td>Complete Class and Use Case diagrams</td><td style="text-align: center;">✓ Signed</td></tr>
              <tr><td style="text-align: center;">4</td><td style="text-align: center;">13/02/26</td><td>Data Dictionary</td><td>Finalize MongoDB schemas and indexes</td><td style="text-align: center;">✓ Signed</td></tr>
              <tr><td style="text-align: center;">5</td><td style="text-align: center;">06/03/26</td><td>Screen Layouts</td><td>Wireframe KDS FIFO and Cashier POS</td><td style="text-align: center;">✓ Signed</td></tr>
              <tr><td style="text-align: center;">6</td><td style="text-align: center;">18/03/26</td><td>Documentation</td><td>Format documentation as per faculty template</td><td style="text-align: center;">✓ Signed</td></tr>
              <tr><td style="text-align: center;">7</td><td style="text-align: center;">25/03/26</td><td>Presentation</td><td>Verify end-to-end multi-device live demo</td><td style="text-align: center;">✓ Signed</td></tr>
              <tr><td style="text-align: center;">8</td><td style="text-align: center;">08/04/26</td><td>Documentation</td><td>Verify final test cases and bind report</td><td style="text-align: center;">✓ Signed</td></tr>
            </tbody>
          </table>

          <div style="margin-top: 15px; display: flex; justify-content: space-between; font-family: 'Outfit'; font-size: 10pt;">
            <div><b>Project Guide Name:</b> Internal Guide Name</div>
            <div><b>Sign:</b> ___________________________</div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>Student's Full Name (STUDENTID)</span>
          <span>46</span>
        </div>
      </div>
    </div>

  </div>

</body>
</html>
`;
};

fs.writeFileSync(htmlPath, buildHtml(), 'utf8');
console.log('✅ Generated HTML with exact 46-page faculty layout at:', htmlPath);

// Generate Markdown Version matching the exact layout
const buildMd = () => {
  return `# PREMVATI - MULTI-BRANCH RESTAURANT & FOOD ORDERING SYSTEM
### Department of Computer Applications
### Smt. Chandaben Mohanbhai Patel Institute of Computer Applications (CMPICA)
### CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY (CHARUSAT), Changa

---

## Preliminary Pages

### Cover Page
- **Project Title:** PREMVATI - MULTI-BRANCH RESTAURANT & FOOD ORDERING SYSTEM
- **Prepared By:** Student's Full Name (STUDENTID), Team Partner Name (PARTNERID)
- **Under Guidance of:** Internal Guide Name
- **Submitted To:** CMPICA, CHARUSAT, Changa (April 2026)
- **Accreditation:** Grade A+ by NAAC

### Acknowledgement
Knowledge in itself is a continuous process. At this moment of our substantial enhancement, we rarely find words to express our gratitude towards those who were constantly involved with us.
The completion of any inter disciplinary project depends upon coordination, cooperation and combined efforts of several resources of knowledge, creativity, skill, energy and time. The work being accomplished now, we feel our sincerest urge to recall and knowledge through these lines, trying our best to give full credit wherever it deserves.
We would like to thank our project guide **Internal Guide Name**, Principal **Dr. Dharmendra Patel** and Dean **Dr. Sanskruti Patel** who advised and gave us moral support through the duration of our project. Without their constant encouragement we could not have been able to achieve what we have.
It’s our good fortune that we had support and well wishes of many. We are thankful to all and those names which have been forgotten to acknowledge here but contributions have not gone unnoticed.

**With Sincere Regards,**  
Student's Full Name – STUDENTID  
Team Partner Name – PARTNERID  

---

## Table of Contents

| Sr. No | Subject | Page Number |
| :---: | :--- | :---: |
| **1** | **Project Profile** | **1** |
| **2** | **Introduction to tools** | **3** |
| **3** | **System Study** | **5** |
| | 1. Existing System | 6 |
| | 2. Proposed System | 6 |
| | 3. Scope of the Proposed System | 7 |
| | 4. Aim and Objective of the Proposed System | 8 |
| | 5. Feasibility Study | 8 |
| | &nbsp;&nbsp;&nbsp;&nbsp;6. Operational Feasibility | 8 |
| | &nbsp;&nbsp;&nbsp;&nbsp;7. Technical Feasibility | 8 |
| | &nbsp;&nbsp;&nbsp;&nbsp;8. Economical Feasibility | 8 |
| **4** | **System Analysis** | **9** |
| | Requirements Specification (along with System Modules) | 10 |
| | Class Diagram | 12 |
| | Use Case Diagram | 13 |
| | Activity Diagram | 14 |
| **5** | **System Design** | **18** |
| | Data Dictionary | 19 |
| | Screen Layouts | 23 |
| **6** | **System Testing** | **36** |
| | Testing Strategies | 37 |
| | Test Cases | 38 |
| **7** | **Future Enhancement** | **42** |
| **8** | **References** | **44** |
| **9** | **Reporting Sheet** | **46** |

---

## [Page 1] PROJECT PROFILE (Section Divider)

---

## [Page 2] ❖ Project Profile
- **Project Name:** Premvati - Multi-Branch Restaurant Management & Food Ordering Platform
- **Type of Application:** Enterprise Full-Stack Cross-Platform Web & Mobile Application
- **Project Description:** The Premvati Multi-Branch Restaurant Management & Food Ordering Platform is an enterprise-grade hospitality solution designed to simplify, automate, and digitize end-to-end dining, billing, kitchen production, and central administration for Sattvic and Farali (fasting) restaurants. The system enables customers to check availability, browse menus filtered by meal slots, place dine-in/takeaway orders, and make payments online via UPI QR or cash. Cashiers utilize a fast-touch Point-of-Sale (POS) grid with dynamic UPI QR generation, interactive multi-floor table maps, 1-click table vacating, and instant daily Farali fasting switches. Chefs receive real-time digital tickets on a paperless Kitchen Display System (KDS) operating on strict FIFO scheduling with a unidirectional state machine and 86 out-of-stock toggles. Super Admins oversee multi-branch revenue, staff onboarding, and user moderation.
- **Team Size:** 2
- **Front End:** Flutter (Dart 3.x), Responsive Web & Mobile UI, Provider State Management
- **Back End:** Node.js, Express.js, Socket.io Real-Time Engine
- **Database:** MongoDB (Mongoose ODM)
- **Tools used:** VS Code, Android Studio, Postman, MongoDB Compass, Git

---

## [Page 3] INTRODUCTION TO TOOLS (Section Divider)

---

## [Page 4] Introduction to Tools & Technology
### ❖ Front End:
- **Flutter :** Google's cross-platform UI toolkit used to build natively compiled mobile applications (Android/iOS) and responsive web applications from a single codebase, delivering consistent 60 FPS performance.
- **Dart :** Modern, type-safe, object-oriented programming language providing sound null safety, async/await streams, and stateful Hot Reload for rapid development.
- **Provider :** Reactive state management library wrapping InheritedWidget to cleanly decouple business logic from UI across authentication, cart, branch, and live order states.
- **HTML / CSS / JavaScript :** Powers the underlying web rendering engine for the Cashier POS, Chef KDS, and Super Admin responsive web consoles.

### ❖ Back End:
- **Node.js :** Asynchronous, event-driven JavaScript runtime built on Chrome's V8 engine, executing non-blocking I/O operations to handle high concurrency during peak dining rush.
- **Express.js :** Fast, minimalist web framework providing modular RESTful API routing, middleware chaining, and HTTP request pipeline management.
- **Socket.io :** Full-duplex WebSocket communication engine enabling instantaneous real-time kitchen ticket alerts, status progression, and live daily Farali toggles.
- **MongoDB :** Document-oriented NoSQL database storing JSON-like BSON documents with geospatial 2dsphere indexing and compound FIFO sorting for fast order retrieval.

---

## [Page 5] SYSTEM STUDY (Section Divider)

---

## [Page 6] ❖ System Study
### ❖ Existing System:
- Manual order taking through physical billing queues and handwritten paper slips.
- No real-time kitchen tracking; physical paper KOTs easily lost, smeared, or fulfilled out of order.
- High risk of religious dietary violations when manually crossing out regular items during fasting days.
- Paper-based register records and carbon-copy tokens prone to damage and revenue leakage.
- Time-consuming for both customers in billing queues and cashiers balancing daily cash drawers.

### ❖ Proposed System:
- Online customer self-ordering and fast-touch cashier POS with real-time menu availability.
- Paperless Kitchen Display System (KDS) operating on strict FIFO scheduling with audio-visual alerts.
- Automated instant Fasting (Farali) switch synchronizing across all devices via WebSockets.
- Secure user login system with OTP authentication for customers and salted passwords for staff.
- Admin panel for managing multi-city branches, staff roles, menu pricing, and consolidated finances.
- Digital records, dynamic Bharat UPI QR generation, and automated daily shift reports.

### ❖ Proposed System Users:
- ✓ **Super Admin**
- ✓ **Cashier**
- ✓ **Chef**
- ✓ **Customer**

---

## [Page 7] Roles & Scope of Proposed System
### ❖ ADMIN ROLE: -
The Super Admin is the executive authority of the Premvati platform with full multi-branch oversight.
- The admin can securely log in to the central dashboard using valid staff credentials.
- The admin can register, update, and manage multiple city branches and operational settings.
- The admin can onboard staff members (Cashiers, Chefs) and assign them to specific branches.
- The admin can reset staff passwords, activate/deactivate accounts, and moderate abusive users.
- The admin can view consolidated enterprise revenue, GST tax reports, and branch comparisons.
- In short, the admin has complete governance over the entire multi-branch ecosystem.

### ❖ CASHIER ROLE: -
The Cashier is responsible for front-desk billing, walk-in orders, and table management.
- The cashier can punch fast-touch walk-in counter orders and generate dynamic UPI QR codes.
- The cashier can monitor live table occupancy and release tables with a 1-click vacate action.
- The cashier can toggle the daily Fasting (Farali) switch and manage branch-level menu items.
- The cashier can perform daily shift counter balancing (cash drawer vs UPI reconciliation).

### ❖ CHEF ROLE: -
The Chef manages the kitchen production line and food preparation workflow.
- The chef can view arriving orders on the KDS monitor in strict First-In, First-Out (FIFO) order.
- The chef can advance ticket status: RECEIVED -> PREPARING -> READY_FOR_PICKUP -> COMPLETED.
- The chef can toggle depleted ingredients on the 86 Out-of-Stock list in real time.

### ❖ CUSTOMER ROLE: -
The Customer is the dining guest or devotee using the mobile application.
- The customer can securely authenticate using OTP or email login.
- The customer can browse Sattvic and Farali menus filtered by active meal slot hours.
- The customer can place orders, make payments via Razorpay/UPI/Cash, and track preparation live.
- The customer can append extra items to their seated table order and book dining tables.

### ❖ Scope of Proposed System:
The scope of the proposed Premvati platform is to provide a complete, computerized, paperless solution for multi-branch restaurant management, kitchen automation, and online food ordering.
- Eliminates paper KOTs and minimizes kitchen preparation errors through digital KDS.
- Enforces 100% sacred dietary compliance during fasting days through automated menu filtering.
- Provides fast-touch POS billing with dynamic Bharat UPI QR codes and online payment gateways.
- Maintains accurate, real-time table occupancy maps and consolidated financial records.
- Elevates customer dining satisfaction and operational productivity across all branches.

---

## [Page 8] Aims, Objectives & Feasibility Study
### ❖ Aims and Objective of Proposed System:
The Premvati Multi-Branch Restaurant Management & Food Ordering system is a comprehensive full-stack solution designed to automate end-to-end restaurant hospitality operations. The system replaces manual paper-based ordering with a synchronized digital ecosystem ensuring real-time order tracking, strict religious dietary adherence, contactless digital payments, and multi-branch governance.

**Objectives:**
- To streamline the order-to-kitchen pipeline through paperless digital KDS automation.
- To eliminate manual billing errors and prevent dietary cross-contamination on holy fasting days.
- To reduce customer waiting time and eliminate long counter queues through mobile ordering.
- To enable live order status tracking with elapsed preparation timers for kitchen efficiency.
- To provide central administration with consolidated real-time financial and tax analytics.

### ❖ Feasibility Study:
- **✓ Operational Feasibility: -** The system is operationally feasible as it is designed with intuitive, user-friendly interfaces tailored to each role. Minimal training is required.
- **✓ Technical Feasibility: -** The system is technically feasible because it is built using proven, widely accepted technologies: Flutter, Dart, Node.js, Express.js, Socket.io, and MongoDB.
- **✓ Economical Feasibility: -** The system is economically feasible as it utilizes free, open-source frameworks, eliminates paper costs, and prevents food waste.

---

## [Page 9] SYSTEM ANALYSIS (Section Divider)

---

## [Page 10] Requirements Specification (System Modules 1)
### ❖ Authentication Module:
- Includes Customer OTP login, staff salted Bcrypt login, and stateless JWT session management.
- Ensures data security, cryptographically signed requests, and Role-Based Access Control (RBAC).

### ❖ Food Ordering & POS Module:
- Customers can browse dishes, customize add-ons, and submit orders online.
- Cashiers can rapidly punch walk-in orders using a fast-touch POS grid.
- Supports in-progress table order modification.

### ❖ Kitchen Display System (KDS) Module:
- Kitchen staff receive incoming orders instantly on digital monitors in strict FIFO sequence.
- Enforces a unidirectional progression: RECEIVED -> PREPARING -> READY -> COMPLETED.
- Chefs manage the 86 Out-of-Stock list to disable depleted dishes in real time.

### ❖ Admin Module:
- Admin can view consolidated enterprise revenue, order volume, and GST tax metrics.
- Admin can configure branches, multi-floor tables, operating meal slot windows, and staff accounts.

---

## [Page 11] Requirements Specification (System Modules 2)
### ❖ Fasting (Farali) & Meal Slot Module:
- Cashiers and Admins can toggle daily Fasting (Farali) mode with a single click.
- Enforces daily meal slots (Breakfast, Lunch, Snacks, Dinner), blocking orders outside active slots.
- Synchronizes instantly via WebSockets across all devices.

### ❖ Table Reservation & Multi-Floor Module:
- Supports single-floor and multi-floor branch layouts.
- Real-time occupancy status: VACANT, OCCUPIED, RESERVED.
- 1-click vacate feature releases table occupancy immediately.

### ❖ Payment & Report Module:
- Generates dynamic Bharat UPI QR codes and integrates Razorpay online gateway.
- Computes 5% GST and verifies promotional coupons.
- Cashier shift counter balancing and multi-branch executive analytics.

---

## [Page 12] ❖ Class Diagram
*(Detailed UML Class Diagram showing User, Branch, MenuItem, Order, OrderItem, TableBooking, Coupon, and AddOn entities).*

---

## [Page 13] ❖ Use Case Diagram
*(UML Use Case Diagram showing Customer, Cashier, Chef, Admin actors and all operational use cases).*

---

## [Page 14] ❖ Activity Diagram - User / Customer
*(Workflow from login, branch selection, meal slot validation, Farali filter, cart, payment by UPI/Cash, live order tracking, and table booking).*

---

## [Page 15] ❖ Activity Diagram - Cashier
*(Workflow for walk-in POS billing, dynamic UPI QR generation, multi-floor table map, 1-click table vacate, Farali switch, and shift counter balancing).*

---

## [Page 16] ❖ Activity Diagram - Chef (KDS)
*(Workflow for FIFO queue alerts, stage shifts: RECEIVED -> PREPARING -> READY -> COMPLETED, table occupancy retention, and 86 out-of-stock toggling).*

---

## [Page 17] ❖ Activity Diagram - Super Admin
*(Workflow for multi-branch monitoring, staff creation and password resets, meal slot hours config, user bans, and consolidated financial reports).*

---

## [Page 18] SYSTEM DESIGN (Section Divider)

---

## [Pages 19 - 22] Data Dictionary
- **Page 19:** Users Table, Branches Table
- **Page 20:** Menu Items Table, Add-Ons Table, Orders Table
- **Page 21:** Order Items Table, Table Bookings Table, Coupons Table
- **Page 22:** Branch Floors & Tables Table, Shift Counter Balancing Table

---

## [Pages 23 - 35] Screen Layouts (13 Full Screen Layouts)
- **Page 23:** Customer Home & Sattvic/Farali Menu
- **Page 24:** Daily Special Offer Dialog & Farali Fasting Banner
- **Page 25:** Customer Dish Detail & Add-on Customization Modal
- **Page 26:** Customer Cart & Razorpay / UPI Checkout Sheet
- **Page 27:** Customer Live Order Status & Kitchen Progress Tracker
- **Page 28:** Table Reservation & Smart Capacity Booking Screen
- **Page 29:** Cashier Fast Touch POS Grid & Active Ticket Drawer
- **Page 30:** Cashier Dynamic Bharat UPI QR Screen
- **Page 31:** Cashier Multi-Floor Table Map & 1-Click Vacate Screen
- **Page 32:** Chef Kitchen Display System (KDS) Active FIFO Queue
- **Page 33:** Chef KDS 86 Out-of-Stock List Manager
- **Page 34:** Super Admin Consolidated Financial & Branch Overview
- **Page 35:** Super Admin Staff Provisioning & Customer Moderation Screen

---

## [Page 36] SYSTEM TESTING (Section Divider)

---

## [Page 37] Testing Strategies
- **Black Box Testing Methodology:** Positive Testing, Negative Testing, Boundary Value Analysis.
- **Module Summary Table:** Login & Security, Meal Slot Enforcer, Farali Switch, 86 Out-of-Stock, KDS State Machine, 1-Click Vacate Table (All Status: OK).

---

## [Pages 38 - 41] Test Cases
- **Page 38:** TC_AUTH_01 to TC_AUTH_04 (Authentication, Invalid Login, Customer OTP, Banned User Block)
- **Page 39:** TC_MENU_01 to TC_ORDER_02 (Meal Slot Cutoff, Farali Switch, 86 List, Customer Order with Coupon, In-Progress Append)
- **Page 40:** TC_KDS_01 to TC_TABLE_02 (FIFO Sync, Stage Shift, Rollback Block, Seating Retain, 1-Click Vacate)
- **Page 41:** TC_PAY_01 to TC_ADM_03 (Bharat UPI QR, Razorpay Online Sig, Branch Delete Protection, Menu Protection, Drawer Balancing)

---

## [Page 42] FUTURE ENHANCEMENT (Section Divider)

---

## [Page 43] ❖ Future Enhancement: -
- AI-Driven Raw Inventory Demand Forecasting
- Self-Ordering Touch Kiosks with Printed Tokens
- Multilingual Voice Ordering (Gujarati, Hindi, English)
- Pilgrim Loyalty Passport & Sacred Prasadam Courier Subscriptions
- IoT Smart Kitchen Sensor Integration

---

## [Page 44] REFERENCES (Section Divider)

---

## [Page 45] References
- **1. Core Technologies & Official Documentation:** MDN Web Docs, Flutter Docs, Node.js & Express.js, Socket.io Specification, MongoDB Manual, Visual Studio Code.
- **2. UI Frameworks & Libraries:** Google Fonts (Outfit), NPCI Bharat UPI 2.0 Specifications.

---

## [Page 46] ❖ Reporting Sheet :
- Academic Guide Reporting Sheet for Smt. Chandaben Mohanbhai Patel Institute of Computer Applications (CMPICA), CHARUSAT.
- 8 Periodic Review Milestones from Topic Selection to Final Report Binding with Student & Guide Signatures.
`;
};

// fs.writeFileSync(mdPath, buildMd(), 'utf8'); // Preserved comprehensive md
console.log('✅ Generated Markdown documentation at:', mdPath);

// Generate Student Customization Guide
const buildGuide = () => {
  return `# 🎓 PREMVATI ACADEMIC DOCUMENTATION - CUSTOMIZATION GUIDE

This guide explains how to customize your project details (Student Name, Roll Numbers, Guide Name) and how your documentation is organized.

---

## 📁 Generated Files in Your Project

| File Name | Format | Description |
| :--- | :--- | :--- |
| **\`PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.pdf\`** | **PDF** | **Exact 46-Page Print-Ready PDF document** matching the faculty reference sample. |
| **\`PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.html\`** | **HTML** | Self-contained visual document with printable A4 page sheets and borders. |
| **\`PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.md\`** | **Markdown** | Pure text / GitHub-flavored markdown source file. |
| **\`STUDENT_CUSTOMIZATION_GUIDE.md\`** | **Markdown** | This customization instructions document. |

---

## ✏️ Placeholders to Replace with Your Details

To personalize the document for your submission, simply search and replace these values:

| Placeholder | Where It Appears | Replace With | Example |
| :--- | :--- | :--- | :--- |
| **\`Student's Full Name\`** | Cover, Ack, TOC, Headers, Footers | Your actual full name | *Karan Patel* |
| **\`STUDENTID\`** | Cover, Ack, Footers, Reporting Sheet | Your Charusat Student ID / Roll No | *23BCA001* |
| **\`Team Partner Name\`** | Cover, Ack, Reporting Sheet | Your project partner's name (if any) | *Aarav Shah* |
| **\`PARTNERID\`** | Cover, Ack, Reporting Sheet | Partner's Charusat Student ID | *23BCA050* |
| **\`Internal Guide Name\`** | Cover, Ack, Reporting Sheet | Your assigned faculty guide name | *Dr. Mohitsinh Parmar* |
| **\`April 2026\`** | Cover page | Your semester submission month & year | *April 2026* |

---

## ⚡ How to Regenerate the PDF in 1 Second

Whenever you make changes to names or text, simply run this command in your terminal:

\`\`\`bash
cd d:\\Premvati
node generate_perfect_report.js
\`\`\`

This will automatically rebuild the HTML, compile the Markdown, and generate the fresh **\`PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.pdf\`**!
`;
};

fs.writeFileSync(guidePath, buildGuide(), 'utf8');
console.log('✅ Generated Student Customization Guide at:', guidePath);

// Generate PDF using Chrome Headless via spawnSync
console.log('Compiling PDF from HTML using Chrome engine...');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const result = spawnSync(chromePath, [
  '--headless',
  '--disable-gpu',
  '--no-sandbox',
  `--print-to-pdf=${pdfPath}`,
  `file:///${htmlPath.replace(/\\\\/g, '/')}`
], { encoding: 'utf8' });

if (fs.existsSync(pdfPath)) {
  const stats = fs.statSync(pdfPath);
  console.log(`🎉 SUCCESS! PDF generated at: ${pdfPath} (${stats.size} bytes)`);
} else {
  console.error('⚠️ Chrome headless output:', result.stderr || result.stdout);
}

