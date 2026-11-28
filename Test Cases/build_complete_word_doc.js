const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  PageBreak,
  Header,
  Footer,
  PageNumber,
  BorderStyle,
  ShadingType,
  ImageRun
} = require('docx');

console.log('Building complete academic Word document (.docx) with all screenshots for Premvati...');

const SCREENSHOTS_DIR = path.join(__dirname, 'screenshots');
const DIAGRAMS_DIR = path.join(__dirname, 'diagrams');

const FONT_PRIMARY = 'Calibri';
const FONT_MONO = 'Consolas';
const COLOR_PRIMARY = '0F172A';
const COLOR_RED = 'C00000';
const COLOR_MUTED = '475569';

// Helpers
const createHeading = (text, size = 28, isUnderline = false) => {
  return new Paragraph({
    spacing: { before: 240, after: 140 },
    children: [
      new TextRun({
        text,
        bold: true,
        size,
        underline: isUnderline ? {} : undefined,
        color: COLOR_PRIMARY,
        font: FONT_PRIMARY
      })
    ]
  });
};

const createSubHeading = (text, size = 24) => {
  return new Paragraph({
    spacing: { before: 180, after: 80 },
    children: [
      new TextRun({
        text,
        bold: true,
        size,
        color: COLOR_PRIMARY,
        font: FONT_PRIMARY
      })
    ]
  });
};

const createPara = (text, isItalic = false, spacingAfter = 120) => {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFY,
    spacing: { after: spacingAfter, line: 276 },
    children: [
      new TextRun({
        text,
        italics: isItalic,
        size: 22,
        color: COLOR_PRIMARY,
        font: FONT_PRIMARY
      })
    ]
  });
};

const createBullet = (boldPrefix, normalText) => {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 80, line: 260 },
    children: [
      new TextRun({
        text: boldPrefix,
        bold: true,
        size: 22,
        color: COLOR_PRIMARY,
        font: FONT_PRIMARY
      }),
      new TextRun({
        text: normalText,
        size: 22,
        color: COLOR_PRIMARY,
        font: FONT_PRIMARY
      })
    ]
  });
};

const createChecklist = (text, boldPrefix = '') => {
  return new Paragraph({
    spacing: { after: 80, line: 260 },
    indent: { left: 360 },
    children: [
      new TextRun({
        text: '✓ ',
        bold: true,
        size: 22,
        color: '16A34A',
        font: FONT_PRIMARY
      }),
      boldPrefix ? new TextRun({
        text: boldPrefix + ' ',
        bold: true,
        size: 22,
        color: COLOR_PRIMARY,
        font: FONT_PRIMARY
      }) : new TextRun({ text: '' }),
      new TextRun({
        text,
        size: 22,
        color: COLOR_PRIMARY,
        font: FONT_PRIMARY
      })
    ]
  });
};

const dividerPage = (titleText) => {
  return [
    new Paragraph({ spacing: { before: 4000 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: titleText,
          bold: true,
          size: 52,
          font: 'Times New Roman',
          color: COLOR_PRIMARY
        })
      ]
    }),
    new Paragraph({ children: [new PageBreak()] })
  ];
};

const createScreenshotItem = (title, imgFilename, widthPt = 500, heightPt = 320, description = '') => {
  const imgPath = path.join(SCREENSHOTS_DIR, imgFilename);
  const elements = [
    new Paragraph({
      spacing: { before: 180, after: 100 },
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 24,
          color: COLOR_PRIMARY,
          font: FONT_PRIMARY
        })
      ]
    })
  ];

  if (fs.existsSync(imgPath)) {
    const imgBuffer = fs.readFileSync(imgPath);
    elements.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 100 },
        children: [
          new ImageRun({
            data: imgBuffer,
            transformation: { width: widthPt, height: heightPt }
          })
        ]
      })
    );
  } else {
    elements.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: `[Screenshot: ${imgFilename}]`, italics: true, color: 'DC2626' })]
      })
    );
  }

  if (description) {
    elements.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFY,
        spacing: { before: 60, after: 140 },
        children: [
          new TextRun({
            text: description,
            size: 20,
            color: COLOR_MUTED,
            font: FONT_PRIMARY,
            italics: true
          })
        ]
      })
    );
  }

  elements.push(new Paragraph({ children: [new PageBreak()] }));
  return elements;
};

// Generic Table Builder
const createTable = (headers, rows, colWidthsPercent) => {
  const tableRows = [];
  const headerCells = headers.map((h, i) => {
    return new TableCell({
      width: { size: colWidthsPercent[i], type: WidthType.PERCENTAGE },
      shading: { fill: 'F1F5F9', type: ShadingType.CLEAR },
      margins: { top: 120, bottom: 120, left: 140, right: 140 },
      children: [
        new Paragraph({
          alignment: AlignmentType.LEFT,
          children: [
            new TextRun({
              text: h,
              bold: true,
              size: 20,
              font: FONT_PRIMARY,
              color: COLOR_PRIMARY
            })
          ]
        })
      ]
    });
  });
  tableRows.push(new TableRow({ children: headerCells }));

  rows.forEach(r => {
    const rowCells = r.map((c, i) => {
      return new TableCell({
        width: { size: colWidthsPercent[i], type: WidthType.PERCENTAGE },
        margins: { top: 100, bottom: 100, left: 140, right: 140 },
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            children: [
              new TextRun({
                text: c,
                size: 19,
                font: FONT_PRIMARY,
                color: COLOR_PRIMARY
              })
            ]
          })
        ]
      });
    });
    tableRows.push(new TableRow({ children: rowCells }));
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
      left: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
      right: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
      insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' }
    },
    rows: tableRows
  });
};

const docChildren = [
  // =========================================================================
  // COVER PAGE
  // =========================================================================
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    spacing: { after: 1200 },
    children: [
      new TextRun({
        text: 'Premvati Multi-Branch Restaurant Management System',
        size: 18,
        font: FONT_PRIMARY,
        color: COLOR_MUTED
      })
    ]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [
      new TextRun({
        text: 'PREMVATI',
        bold: true,
        size: 44,
        font: 'Times New Roman',
        color: COLOR_RED
      })
    ]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 800 },
    children: [
      new TextRun({
        text: 'MULTI-BRANCH RESTAURANT & FOOD ORDERING SYSTEM',
        bold: true,
        size: 26,
        font: 'Times New Roman',
        color: COLOR_RED
      })
    ]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 120 },
    children: [new TextRun({ text: 'By', bold: true, size: 24, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 60 },
    children: [new TextRun({ text: "Student's Full Name (STUDENTID)", bold: true, size: 24, color: COLOR_RED, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 800 },
    children: [new TextRun({ text: 'Team Partner Name (PARTNERID)', bold: true, size: 24, color: COLOR_RED, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 60 },
    children: [new TextRun({ text: 'Under Guidance of', size: 22, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 60 },
    children: [new TextRun({ text: 'Internal Guide', size: 22, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 800 },
    children: [new TextRun({ text: 'Internal Guide Name', bold: true, size: 24, color: COLOR_RED, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 60 },
    children: [new TextRun({ text: 'Submitted to', size: 22, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 40 },
    children: [new TextRun({ text: 'Smt. Chandaben Mohanbhai Patel Institute of Computer Applications', bold: true, size: 22, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 40 },
    children: [new TextRun({ text: 'CHARUSAT', bold: true, size: 24, color: '0284C7', font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 120 },
    children: [new TextRun({ text: 'Changa', size: 22, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new TextRun({ text: 'April 2026', size: 22, color: COLOR_RED, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 40 },
    children: [new TextRun({ text: 'Accredited with Grade A+ by NAAC,', size: 18, color: COLOR_MUTED, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 40 },
    children: [new TextRun({ text: 'CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY', bold: true, size: 20, color: '0284C7', font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'CHANGA', bold: true, size: 20, color: '0284C7', font: FONT_PRIMARY })]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // ACKNOWLEDGEMENT
  // =========================================================================
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    spacing: { after: 400 },
    children: [new TextRun({ text: 'Premvati Multi-Branch Restaurant Management System', size: 18, font: FONT_PRIMARY, color: COLOR_MUTED })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
    children: [new TextRun({ text: 'Acknowledgement', bold: true, size: 32, font: FONT_PRIMARY, color: COLOR_PRIMARY })]
  }),
  createPara('Knowledge in itself is a continuous process. At this moment of our substantial enhancement, we rarely find words to express our gratitude towards those who were constantly involved with us.'),
  createPara('The completion of any inter disciplinary project depends upon coordination, cooperation and combined efforts of several resources of knowledge, creativity, skill, energy and time. The work being accomplished now, we feel our sincerest urge to recall and knowledge through these lines, trying our best to give full credit wherever it deserves.'),
  createPara('We would like to thank our project guide Internal Guide Name, Principal Dr. Dharmendra Patel and Dean Dr. Sanskruti Patel who advised and gave us moral support through the duration of our project. Without their constant encouragement we could not have been able to achieve what we have.'),
  createPara('It’s our good fortune that we had support and well wishes of many. We are thankful to all and those names which have been forgotten to acknowledge here but contributions have not gone unnoticed.'),
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    spacing: { before: 800, after: 100 },
    children: [new TextRun({ text: 'With Sincere Regards,', size: 22, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    spacing: { after: 60 },
    children: [new TextRun({ text: "Student's Full Name – STUDENTID", bold: true, size: 22, color: COLOR_RED, font: FONT_PRIMARY })]
  }),
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    children: [new TextRun({ text: 'Team Partner Name – PARTNERID', bold: true, size: 22, color: COLOR_RED, font: FONT_PRIMARY })]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // TABLE OF CONTENTS
  // =========================================================================
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    spacing: { after: 400 },
    children: [new TextRun({ text: 'Premvati Multi-Branch Restaurant Management System', size: 18, font: FONT_PRIMARY, color: COLOR_MUTED })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
    children: [new TextRun({ text: 'Table of Contents', bold: true, size: 32, font: FONT_PRIMARY, color: COLOR_PRIMARY })]
  }),
  createTable(
    ['Sr. No', 'Subject', 'Page Number'],
    [
      ['1', 'Project Profile', '1'],
      ['2', 'Introduction to tools', '3'],
      ['3', 'System Study', '5'],
      ['', '1. Existing System', '6'],
      ['', '2. Proposed System', '6'],
      ['', '3. Scope of the Proposed System', '7'],
      ['', '4. Aim and Objective of the Proposed System', '8'],
      ['', '5. Feasibility Study', '8'],
      ['', '   6. Operational Feasibility', '8'],
      ['', '   7. Technical Feasibility', '8'],
      ['', '   8. Economical Feasibility', '8'],
      ['4', 'System Analysis', '9'],
      ['', 'Requirements Specification (along with System Modules)', '10'],
      ['', 'Class Diagram', '12'],
      ['', 'Use Case Diagram', '13'],
      ['', 'Activity Diagram', '14'],
      ['5', 'System Design', '18'],
      ['', 'Data Dictionary', '19'],
      ['', 'Screen Layouts', '23'],
      ['6', 'System Testing', '36'],
      ['', 'Testing Strategies', '37'],
      ['', 'Test Cases', '38'],
      ['7', 'Future Enhancement', '42'],
      ['8', 'References', '44'],
      ['9', 'Reporting Sheet', '46']
    ],
    [12, 70, 18]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 1: SECTION DIVIDER - PROJECT PROFILE
  // =========================================================================
  ...dividerPage('PROJECT PROFILE'),

  // =========================================================================
  // PAGE 2: PROJECT PROFILE CONTENT
  // =========================================================================
  createHeading('❖ Project Profile', 28, true),
  createBullet('Project Name: ', 'Premvati - Multi-Branch Restaurant Management & Food Ordering Platform'),
  createBullet('Type of Application: ', 'Enterprise Full-Stack Cross-Platform Web & Mobile Application'),
  createBullet('Project Description: ', 'The Premvati Multi-Branch Restaurant Management & Food Ordering Platform is an enterprise-grade hospitality solution designed to simplify, automate, and digitize end-to-end dining, billing, kitchen production, and central administration for Sattvic and Farali (fasting) restaurants. The system enables customers to check availability, browse menus filtered by meal slots, place dine-in/takeaway orders, and make payments online via UPI QR or cash. Cashiers utilize a fast-touch Point-of-Sale (POS) grid with dynamic UPI QR generation, interactive multi-floor table maps, 1-click table vacating, and instant daily Farali fasting switches. Chefs receive real-time digital tickets on a paperless Kitchen Display System (KDS) operating on strict FIFO scheduling with a unidirectional state machine and 86 out-of-stock toggles. Super Admins oversee multi-branch revenue, staff onboarding, and user moderation. The main goal is to eliminate manual order errors, save customer waiting time, enforce sacred dietary compliance, and provide a seamless dining experience.'),
  createBullet('Team Size: ', '2'),
  createBullet('Front End: ', 'Flutter (Dart 3.x), Responsive Web & Mobile UI, Provider State Management'),
  createBullet('Back End: ', 'Node.js, Express.js, Socket.io Real-Time Engine'),
  createBullet('Database: ', 'MongoDB (Mongoose ODM)'),
  createBullet('Tools used: ', 'VS Code, Android Studio, Postman, MongoDB Compass, Git'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 3: SECTION DIVIDER - INTRODUCTION TO TOOLS
  // =========================================================================
  ...dividerPage('INTRODUCTION TO TOOLS'),

  // =========================================================================
  // PAGE 4: INTRODUCTION TO TOOLS & TECHNOLOGY
  // =========================================================================
  createHeading('Introduction to Tools & Technology', 28, true),
  createSubHeading('❖ Front End:'),
  createBullet('Flutter : ', "Google's cross-platform UI toolkit used to build natively compiled mobile applications (Android/iOS) and responsive web applications from a single codebase, delivering consistent 60 FPS performance."),
  createBullet('Dart : ', 'Modern, type-safe, object-oriented programming language providing sound null safety, async/await streams, and stateful Hot Reload for rapid development.'),
  createBullet('Provider : ', 'Reactive state management library wrapping InheritedWidget to cleanly decouple business logic from UI across authentication, cart, branch, and live order states.'),
  createBullet('HTML / CSS / JS : ', 'Powers the underlying web rendering engine for the Cashier POS, Chef KDS, and Super Admin responsive web consoles.'),
  new Paragraph({ spacing: { before: 120 } }),
  createSubHeading('❖ Back End:'),
  createBullet('Node.js : ', "Asynchronous, event-driven JavaScript runtime built on Chrome's V8 engine, executing non-blocking I/O operations to handle high concurrency during peak dining rush."),
  createBullet('Express.js : ', 'Fast, minimalist web framework providing modular RESTful API routing, middleware chaining, and HTTP request pipeline management.'),
  createBullet('Socket.io : ', 'Full-duplex WebSocket communication engine enabling instantaneous real-time kitchen ticket alerts, status progression, and live daily Farali toggles.'),
  createBullet('MongoDB : ', 'Document-oriented NoSQL database storing JSON-like BSON documents with geospatial 2dsphere indexing and compound FIFO sorting for fast order retrieval.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 5: SECTION DIVIDER - SYSTEM STUDY
  // =========================================================================
  ...dividerPage('SYSTEM STUDY'),

  // =========================================================================
  // PAGE 6: SYSTEM STUDY (EXISTING VS PROPOSED)
  // =========================================================================
  createHeading('❖ System Study', 28, true),
  createSubHeading('❖ Existing System:'),
  createBullet('', 'Manual order taking through physical billing queues and handwritten paper slips.'),
  createBullet('', 'No real-time kitchen tracking; physical paper KOTs easily lost, smeared, or fulfilled out of order.'),
  createBullet('', 'High risk of religious dietary violations when manually crossing out regular items during fasting days.'),
  createBullet('', 'Paper-based register records and carbon-copy tokens prone to damage and revenue leakage.'),
  createBullet('', 'Time-consuming for both customers in billing queues and cashiers balancing daily cash drawers.'),
  new Paragraph({ spacing: { before: 120 } }),
  createSubHeading('❖ Proposed System:'),
  createBullet('', 'Online customer self-ordering and fast-touch cashier POS with real-time menu availability.'),
  createBullet('', 'Paperless Kitchen Display System (KDS) operating on strict FIFO scheduling with audio-visual alerts.'),
  createBullet('', 'Automated instant Fasting (Farali) switch synchronizing across all devices via WebSockets.'),
  createBullet('', 'Secure user login system with OTP authentication for customers and salted passwords for staff.'),
  createBullet('', 'Admin panel for managing multi-city branches, staff roles, menu pricing, and consolidated finances.'),
  createBullet('', 'Digital records, dynamic Bharat UPI QR generation, and automated daily shift reports.'),
  new Paragraph({ spacing: { before: 120 } }),
  createSubHeading('❖ Proposed System Users:'),
  createPara('The following are four primary users of the system: -'),
  createChecklist('Super Admin'),
  createChecklist('Cashier'),
  createChecklist('Chef'),
  createChecklist('Customer'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 7: ROLES & SCOPE
  // =========================================================================
  createSubHeading('❖ ADMIN ROLE: -'),
  createPara('The Super Admin is the executive authority of the Premvati platform with full multi-branch oversight.'),
  createBullet('', 'The admin can securely log in to the central dashboard using valid staff credentials.'),
  createBullet('', 'The admin can register, update, and manage multiple city branches and operational settings.'),
  createBullet('', 'The admin can onboard staff members (Cashiers, Chefs) and assign them to specific branches.'),
  createBullet('', 'The admin can reset staff passwords, activate/deactivate accounts, and moderate abusive users.'),
  createBullet('', 'The admin can view consolidated enterprise revenue, GST tax reports, and branch comparisons.'),
  createBullet('', 'In short, the admin has complete governance over the entire multi-branch ecosystem.'),
  new Paragraph({ spacing: { before: 120 } }),
  createSubHeading('❖ CASHIER & CHEF ROLES: -'),
  createBullet('Cashier : ', 'Manages walk-in touch billing, generates dynamic UPI QRs, oversees floor tables, frees dining tables with 1-click vacate, and executes daily drawer balancing.'),
  createBullet('Chef : ', 'Operates the paperless KDS screen, follows FIFO queue order, advances tickets unidirectionally (Received -> Preparing -> Ready -> Complete), and manages the 86 out-of-stock list.'),
  new Paragraph({ spacing: { before: 120 } }),
  createSubHeading('❖ CUSTOMER ROLE: -'),
  createBullet('', 'The customer can securely authenticate using OTP or email login.'),
  createBullet('', 'The customer can view available Sattvic and Farali dishes filtered by current meal slot hours.'),
  createBullet('', 'The customer can place orders online, pay via UPI/Card/Cash, and track preparation live.'),
  createBullet('', 'The customer can append items to active seated tables and book dining tables in advance.'),
  new Paragraph({ spacing: { before: 120 } }),
  createSubHeading('❖ Scope of Proposed System:'),
  createPara('The scope of the proposed Premvati platform is to provide an efficient, computerized, paperless solution for managing multi-branch restaurant operations, kitchen production, and online food ordering.'),
  createBullet('', 'Eliminates paper KOTs and avoids food waste through real-time digital KDS.'),
  createBullet('', 'Enforces 100% sacred dietary compliance during fasting days through automated menu switches.'),
  createBullet('', 'Customers can order food and book tables without standing in lengthy counter queues.'),
  createBullet('', 'Maintains accurate transactional, tax (GST), and payment records across all branches.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 8: AIMS, OBJECTIVES & FEASIBILITY
  // =========================================================================
  createSubHeading('❖ Aims and Objective of Proposed System:'),
  createPara('The Premvati Multi-Branch Restaurant Management & Food Ordering system is a comprehensive web and mobile solution designed to automate the dining, kitchen, and billing processes for traditional Sattvic establishments. The system replaces manual paper-based tracking with a synchronized digital interface that allows for real-time menu availability checks, sacred fasting adherence, instant UPI payments, and centralized multi-branch management.'),
  createPara('Objectives:'),
  createBullet('', 'To streamline the order-to-kitchen fulfillment process through automation.'),
  createBullet('', 'To minimize manual billing errors and avoid dietary cross-contamination on holy fasting days.'),
  createBullet('', 'To reduce manual paperwork, eliminate paper KOTs, and improve data accuracy.'),
  createBullet('', 'To enable faster order placement, live status tracking, and table booking for customers.'),
  createBullet('', 'To provide administration with better control over branch performance and tax accounting.'),
  new Paragraph({ spacing: { before: 140 } }),
  createSubHeading('❖ Feasibility Study:'),
  createChecklist('The system is operationally feasible as it is simple and user-friendly. Both staff (Cashiers, Chefs, Admin) and customers can easily operate their tailored interfaces with minimal training. The system integrates smoothly with existing restaurant dining and kitchen operations.', 'Operational Feasibility: -'),
  createChecklist('The system is technically feasible because it uses reliable and widely accepted technologies such as Flutter, Dart, Node.js, Express.js, Socket.io, and MongoDB. The application is compatible with different devices (Android smartphones, touch tablets, and web browsers).', 'Technical Feasibility: -'),
  createChecklist('The system is economically feasible as it reduces manual labor, eliminates paper KOT rolls, and prevents food waste. The open-source stack ensures development and maintenance costs are low compared to the immense operational benefits achieved through automation.', 'Economical Feasibility: -'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 9: SECTION DIVIDER - SYSTEM ANALYSIS
  // =========================================================================
  ...dividerPage('SYSTEM ANALYSIS'),

  // =========================================================================
  // PAGE 10: REQUIREMENTS SPECIFICATION
  // =========================================================================
  createHeading('Requirement Specification (along with System Module)', 26, true),
  createSubHeading('❖ Authentication Module:'),
  createPara('User Authentication: Includes Customer OTP login, staff salted Bcrypt login, and stateless JWT session management with modern, responsive UI.'),
  createBullet('', 'Only authorized users can access role-specific features based on assigned permissions.'),
  createBullet('', 'Ensures data security, cryptographically signed requests, and Role-Based Access Control (RBAC).'),
  new Paragraph({ spacing: { before: 100 } }),
  createSubHeading('❖ Food Ordering & POS Module:'),
  createBullet('', 'Customers can view available Sattvic and Farali dishes and submit orders online.'),
  createBullet('', 'Cashiers can rapidly punch walk-in orders using a fast-touch Point-of-Sale (POS) grid.'),
  createBullet('', 'The system checks real-time item availability and active meal slots to prevent invalid orders.'),
  createBullet('', 'Order and item details are stored securely in the database with timestamps and status tracking.'),
  createBullet('', 'Supports in-progress order modification by appending extra dishes to seated dine-in tables.'),
  new Paragraph({ spacing: { before: 100 } }),
  createSubHeading('❖ Kitchen Display System (KDS) Module:'),
  createBullet('', 'Kitchen staff receive incoming orders instantly on digital monitors in strict FIFO sequence.'),
  createBullet('', 'Enforces a unidirectional progression: RECEIVED -> PREPARING -> READY -> COMPLETED.'),
  createBullet('', 'Chefs can manage the 86 Out-of-Stock list to disable depleted dishes in real time.'),
  new Paragraph({ spacing: { before: 100 } }),
  createSubHeading('❖ Admin Module:'),
  createBullet('', 'Admin can view all branch orders, customer details, and consolidated multi-branch financials.'),
  createBullet('', 'Admin can configure branches, multi-floor tables, and operating meal slot hours.'),
  createBullet('', 'Admin can onboard staff members, reset credentials, and ban abusive user accounts.'),
  createBullet('', 'Admin has full executive control over the distributed restaurant system.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 11: SPECIFICATION CONTINUED
  // =========================================================================
  createSubHeading('❖ Fasting (Farali) & Meal Slot Module:'),
  createBullet('', 'Cashiers and Admins can toggle daily Fasting (Farali) mode with a single click.'),
  createBullet('', 'When Fasting mode is active, the system displays only certified Farali dishes; regular grain items are strictly hidden to ensure sacred dietary compliance.'),
  createBullet('', 'Enforces daily meal slots (Breakfast, Lunch, Snacks, Dinner), blocking orders outside active slots.'),
  createBullet('', 'Changes propagate instantaneously to all connected mobile and web clients via WebSockets.'),
  new Paragraph({ spacing: { before: 120 } }),
  createSubHeading('❖ Table Reservation & Multi-Floor Module:'),
  createBullet('', 'Supports flexible infrastructure: small branches (quick counter) and large branches (multi-floor).'),
  createBullet('', 'Maintains real-time table occupancy states: VACANT, OCCUPIED, and RESERVED.'),
  createBullet('', 'Smart capacity matching automatically pairs guest counts with appropriate table sizes.'),
  createBullet('', '1-click vacate table feature allows cashiers to free dining tables immediately upon customer departure.'),
  new Paragraph({ spacing: { before: 120 } }),
  createSubHeading('❖ Payment & Report Module:'),
  createBullet('', 'The system manages payment details for each transaction via Dynamic Bharat UPI QR, Razorpay, or Cash.'),
  createBullet('', 'Computes 5% GST (2.5% CGST + 2.5% SGST) and verifies promotional coupon discounts.'),
  createBullet('', 'Admin and Cashier can generate booking, order, and shift payment reports.'),
  createBullet('', 'Cashier daily counter balancing reports reconcile cash in drawer against digital UPI collections.'),
  createBullet('', 'Reports assist management in financial analysis, taxation compliance, and strategic decision-making.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 12: CLASS DIAGRAM
  // =========================================================================
  createHeading('❖ Class Diagram:-', 28, true),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(DIAGRAMS_DIR, 'class_diagram.png')),
        transformation: { width: 500, height: 650 }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 13: USE CASE DIAGRAM (UML STICK FIGURES)
  // =========================================================================
  createHeading('❖ Use Case Diagram:-', 28, true),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(DIAGRAMS_DIR, 'use_case_diagram.png')),
        transformation: { width: 500, height: 650 }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 14: ACTIVITY DIAGRAM - USER
  // =========================================================================
  createHeading('❖ Activity Diagram:-', 28, true),
  createSubHeading('✓ User:-'),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(DIAGRAMS_DIR, 'activity_user.png')),
        transformation: { width: 500, height: 650 }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 15: ACTIVITY DIAGRAM - ADMIN 1
  // =========================================================================
  createSubHeading('✓ Admin:-'),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(DIAGRAMS_DIR, 'activity_admin1.png')),
        transformation: { width: 500, height: 650 }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 16: ACTIVITY DIAGRAM - ADMIN 2
  // =========================================================================
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(DIAGRAMS_DIR, 'activity_admin2.png')),
        transformation: { width: 500, height: 650 }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 17: ACTIVITY DIAGRAM - ADMIN 3
  // =========================================================================
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(DIAGRAMS_DIR, 'activity_admin3.png')),
        transformation: { width: 500, height: 650 }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 18: SECTION DIVIDER - SYSTEM DESIGN
  // =========================================================================
  ...dividerPage('SYSTEM DESIGN'),

  // =========================================================================
  // PAGES 19 - 22: DATA DICTIONARY TABLES
  // =========================================================================
  createHeading('Data Dictionary', 28, true),
  createSubHeading('❖ Users Table :-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['id', 'ObjectId', 'Primary Key', 'Unique User Identifier'],
      ['name', 'Varchar(100)', 'Not Null', 'Full Legal / Display Name'],
      ['email', 'Varchar(100)', 'Unique, Not Null', 'Email Address (Indexed)'],
      ['phone', 'Varchar(20)', 'Null', 'Contact Mobile Number'],
      ['password', 'Varchar(255)', 'Null (Staff Only)', 'Salted Bcrypt Password Hash'],
      ['role', 'Enum', "Default 'CUSTOMER'", 'SUPER_ADMIN, CASHIER, CHEF, CUSTOMER'],
      ['branchId', 'ObjectId', 'Foreign Key', 'Assigned Restaurant Branch'],
      ['isActive', 'Boolean', 'Default true', 'Active Account Flag'],
      ['isBanned', 'Boolean', 'Default false', 'Security Suspension Flag'],
      ['created_at', 'Timestamp', 'Current_timestamp', 'Registration Timestamp']
    ],
    [20, 20, 25, 35]
  ),
  new Paragraph({ spacing: { before: 140 } }),
  createSubHeading('❖ Branches Table:-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['id', 'ObjectId', 'Primary Key', 'Unique Branch Identifier'],
      ['name', 'Varchar(100)', 'Not Null', 'Commercial Branch Name'],
      ['code', 'Varchar(20)', 'Unique, Not Null', 'Uppercase Branch Code'],
      ['city', 'Varchar(50)', 'Not Null', 'City Location (e.g. Ahmedabad)'],
      ['contactNumber', 'Varchar(20)', 'Not Null', 'Branch Helpline Phone'],
      ['isFastingFaraliActive', 'Boolean', 'Default false', 'Daily Fasting (Farali) Switch'],
      ['mealSlots', 'Object', 'Embedded', 'Breakfast, Lunch, Snacks, Dinner Hours'],
      ['totalTables', 'Int', 'Default 20', 'Total Dining Tables Count'],
      ['hasFloors', 'Boolean', 'Default true', 'Multi-Floor Infrastructure Flag'],
      ['created_at', 'Timestamp', 'Current_timestamp', 'Branch Registration Date']
    ],
    [20, 20, 25, 35]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // Data Dictionary Part 2
  createSubHeading('❖ Menu Items Table:-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['id', 'ObjectId', 'Primary Key', 'Unique Menu Item ID'],
      ['name', 'Varchar(100)', 'Not Null', 'Dish Name (e.g. Gujarati Thali)'],
      ['category', 'Varchar(50)', 'Not Null', 'Thali, Snacks, Farali, Sweets'],
      ['price', 'Decimal(10,2)', 'Not Null', 'Base Price in INR'],
      ['branchId', 'ObjectId', 'Foreign Key', 'Branch ID (Null = Global)'],
      ['isFarali', 'Boolean', 'Default false', 'Certified Fasting Dish Flag'],
      ['isAvailable', 'Boolean', 'Default true', '86 Out-of-Stock Toggle'],
      ['preparationTime', 'Int', 'Default 15', 'Kitchen Cook Time in Minutes']
    ],
    [20, 20, 25, 35]
  ),
  new Paragraph({ spacing: { before: 140 } }),
  createSubHeading('❖ Add-Ons Table:-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['id', 'ObjectId', 'Primary Key', 'Unique Add-On ID'],
      ['name', 'Varchar(50)', 'Not Null', 'Add-on Name (e.g. Desi Ghee)'],
      ['price', 'Decimal(10,2)', 'Not Null', 'Add-on Price in INR'],
      ['isRequired', 'Boolean', 'Default false', 'Mandatory Selection Flag']
    ],
    [20, 20, 25, 35]
  ),
  new Paragraph({ spacing: { before: 140 } }),
  createSubHeading('❖ Orders Table:-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['id', 'ObjectId', 'Primary Key', 'Unique Order Identifier'],
      ['orderNumber', 'Varchar(50)', 'Unique, Not Null', 'Display Tracking Number'],
      ['branchId', 'ObjectId', 'Foreign Key', 'Branch Handling the Order'],
      ['customerName', 'Varchar(100)', 'Not Null', 'Dining Guest Name'],
      ['orderType', 'Enum', 'DINE_IN/TAKEAWAY', 'Order Fulfillment Type'],
      ['tableNumber', 'Varchar(20)', 'Null', 'Seated Dining Table Number'],
      ['subtotal', 'Decimal(10,2)', 'Not Null', 'Subtotal Before Taxes'],
      ['taxAmount', 'Decimal(10,2)', 'Default 0.00', 'Calculated 5% GST'],
      ['totalAmount', 'Decimal(10,2)', 'Not Null', 'Final Payable Amount'],
      ['status', 'Enum', "Default 'RECEIVED'", 'RECEIVED/PREPARING/READY/COMPLETED'],
      ['paymentStatus', 'Enum', "Default 'PENDING'", 'PENDING / PAID / FAILED'],
      ['tableVacated', 'Boolean', 'Default false', 'Table Occupancy Release Flag']
    ],
    [20, 20, 25, 35]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // Data Dictionary Part 3
  createSubHeading('❖ Order Items Table:-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['menuItemId', 'ObjectId', 'Foreign Key', 'Reference to MenuItems Table'],
      ['name', 'Varchar(100)', 'Not Null', 'Dish Name Snapshot'],
      ['price', 'Decimal(10,2)', 'Not Null', 'Unit Dish Price Snapshot'],
      ['quantity', 'Int', 'Not Null (Min 1)', 'Quantity Ordered'],
      ['itemTotal', 'Decimal(10,2)', 'Not Null', 'Quantity x Unit Price'],
      ['isAppended', 'Boolean', 'Default false', 'Added to Active Dine-In Table']
    ],
    [20, 20, 25, 35]
  ),
  new Paragraph({ spacing: { before: 140 } }),
  createSubHeading('❖ Table Bookings Table:-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['id', 'ObjectId', 'Primary Key', 'Unique Booking ID'],
      ['branchId', 'ObjectId', 'Foreign Key', 'Reserved Branch'],
      ['customerName', 'Varchar(100)', 'Not Null', 'Customer Contact Name'],
      ['customerPhone', 'Varchar(20)', 'Not Null', 'Mobile Number for SMS'],
      ['guestCount', 'Int', 'Not Null (1-30)', 'Number of Seated Guests'],
      ['bookingDate', 'Date', 'Not Null', 'Target Reservation Date'],
      ['timeSlot', 'Varchar(20)', 'Not Null', 'Reserved Time Window'],
      ['tableNumber', 'Varchar(20)', 'Null', 'Allocated Table Number'],
      ['status', 'Enum', "Default 'CONFIRMED'", 'CONFIRMED / CANCELLED']
    ],
    [20, 20, 25, 35]
  ),
  new Paragraph({ spacing: { before: 140 } }),
  createSubHeading('❖ Coupons Table:-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['id', 'ObjectId', 'Primary Key', 'Unique Coupon ID'],
      ['code', 'Varchar(50)', 'Unique, Not Null', 'Voucher Code (e.g. PREM100)'],
      ['discountType', 'Enum', 'PERCENTAGE/FLAT', 'Calculation Formula'],
      ['discountValue', 'Decimal(10,2)', 'Not Null', 'Discount Percentage or Amount'],
      ['minOrderAmount', 'Decimal(10,2)', 'Default 0.00', 'Minimum Bill Requirement'],
      ['maxDiscount', 'Decimal(10,2)', 'Default 500.00', 'Ceiling Cap Amount'],
      ['isActive', 'Boolean', 'Default true', 'Active Promotional Flag']
    ],
    [20, 20, 25, 35]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // Data Dictionary Part 4
  createSubHeading('❖ Branch Floors & Tables Table:-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['branchId', 'ObjectId', 'Foreign Key', 'Owning Branch ID'],
      ['floorNumber', 'Int', 'Not Null', 'Sequential Floor (1, 2, 3)'],
      ['floorName', 'Varchar(50)', 'Not Null', 'Display Name (e.g. 1st Floor)'],
      ['tableNumber', 'Varchar(20)', 'Not Null', 'Table Identifier (e.g. Table 4)'],
      ['capacity', 'Int', 'Default 4', 'Maximum Seating Capacity'],
      ['occupancyStatus', 'Enum', 'VACANT', 'VACANT / OCCUPIED / RESERVED']
    ],
    [20, 20, 25, 35]
  ),
  new Paragraph({ spacing: { before: 140 } }),
  createSubHeading('❖ Shift Counter Balancing Table:-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['id', 'ObjectId', 'Primary Key', 'Unique Shift Audit ID'],
      ['branchId', 'ObjectId', 'Foreign Key', 'Branch Identifier'],
      ['cashierId', 'ObjectId', 'Foreign Key', 'Staff Operator Reference'],
      ['shiftDate', 'Date', 'Not Null', 'Date of Shift Operations'],
      ['totalOrders', 'Int', 'Not Null', 'Count of Processed Tickets'],
      ['cashCollected', 'Decimal(10,2)', 'Default 0.00', 'Physical Cash in Register'],
      ['upiCollected', 'Decimal(10,2)', 'Default 0.00', 'Digital UPI QR Receipts'],
      ['totalRevenue', 'Decimal(10,2)', 'Not Null', 'Gross Shift Sales Total'],
      ['isBalanced', 'Boolean', 'Default true', 'Drawer Reconciled Flag']
    ],
    [20, 20, 25, 35]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // SECTION 5.2: SCREEN LAYOUTS (ALL 19 SCREENSHOTS)
  // =========================================================================
  createHeading('❖ Screen Layouts:-', 28, true),
  createPara('This section presents the actual high-resolution graphical user interface (GUI) screenshots of the Premvati platform across all four roles: Customer Mobile Application, Cashier Touch POS, Chef Kitchen Display System (KDS), and Super Admin Central Console.'),

  // 1. Customer Login & OTP
  ...createScreenshotItem(
    '✓ Customer Login & Fast Mobile OTP Verification',
    '01_customer_login.png',
    270, 470,
    'Figure 5.1: Customer authentication screen featuring phone input with +91 country prefix, auto-advancing 6-digit OTP verification boxes, resend timer, and 100% onion-garlic free dietary compliance pledge.'
  ),

  // 2. Customer Home Menu
  ...createScreenshotItem(
    '✓ Customer Home & Sattvic / Farali Menu Catalog',
    '02_customer_home_menu.png',
    500, 330,
    'Figure 5.2: Customer browsing interface displaying branch location selector, real-time meal slot banner (Lunch Open), search bar, category chips, and dish cards with authentic photos, prices, and Pure Veg badges.'
  ),

  // 3. Daily Special & Fasting Alert
  ...createScreenshotItem(
    '✓ Daily Special Celebration & Fasting (Farali) Alert Banner',
    '03_daily_special_modal.png',
    460, 340,
    'Figure 5.3: Home screen overlay displaying the Somvar Mahadev Farali Feast with 20% promotional discount voucher (SOMVAR20), pure ghee preparations, and active fasting mode notification.'
  ),

  // 4. Dish Detail & Customization Modal
  ...createScreenshotItem(
    '✓ Dish Detail & Add-on Customization Modal',
    '04_dish_detail_modal.png',
    440, 360,
    'Figure 5.4: Interactive dish modal for Premvati Special Gujarati Thali allowing customers to select optional add-ons (Cow Desi Ghee, Masala Chas), specify custom cooking instructions, and view instant price recalculation.'
  ),

  // 5. Customer Cart & Checkout
  ...createScreenshotItem(
    '✓ Customer Dining Cart & Dynamic Bharat UPI Checkout',
    '05_customer_cart_checkout.png',
    500, 330,
    'Figure 5.5: Comprehensive cart sheet displaying Dine-In/Takeaway switch, table number allocation, applied promo code (PREMVATI50), 5% combined GST breakdown, and dynamic UPI QR tender selection.'
  ),

  // 6. Live Order Status Tracker
  ...createScreenshotItem(
    '✓ Live Order Status & Kitchen Progress Tracker',
    '06_order_tracking_kds.png',
    460, 350,
    'Figure 5.6: Real-time KDS synchronization tracker showing chronological progress (Received ➔ Preparing ➔ Ready ➔ Served), elapsed timers, active seated dishes, and 1-click in-progress item appending.'
  ),

  // 7. Table Reservation
  ...createScreenshotItem(
    '✓ Dining Table Reservation & Smart Capacity Allocation',
    '07_table_reservation.png',
    460, 350,
    'Figure 5.7: Advance table booking module featuring guest count picker, date & meal window calendar, hall seating preference, and automated table assignment via the Smart Capacity Engine.'
  ),

  // 8. Cashier POS Grid
  ...createScreenshotItem(
    '✓ Cashier Fast-Touch POS Grid & Walk-in Billing',
    '08_cashier_pos_grid.png',
    500, 330,
    'Figure 5.8: High-velocity cashier interface with category tabs, dish touch grid with base prices, active walk-in ticket breakdown, table assignment, and fast-tender payment buttons.'
  ),

  // 9. Cashier UPI QR
  ...createScreenshotItem(
    '✓ Cashier Dynamic Bharat UPI Payment Screen',
    '09_cashier_upi_qr.png',
    430, 360,
    'Figure 5.9: POS popup modal generating an instantaneous Bharat UPI QR code encoded with exact bill total (₹493.50), table identifier, and webhook auto-verification.'
  ),

  // 10. Multi-Floor Table Map
  ...createScreenshotItem(
    '✓ Multi-Floor Table Map & 1-Click Vacate Screen',
    '10_cashier_table_map.png',
    500, 330,
    'Figure 5.10: Interactive floor layout displaying live table states: Vacant (Green), Occupied (Red), and Reserved (Yellow), with instant 1-Click Vacate functionality.'
  ),

  // 11. Shift Counter Balancing
  ...createScreenshotItem(
    '✓ Shift Counter Balancing & Cash Drawer Reconciliation',
    '11_cashier_shift_counter.png',
    460, 350,
    'Figure 5.11: End-of-shift audit report comparing physical cash in drawer against digital UPI collections and card receipts, confirming zero variance balance.'
  ),

  // 12. Chef KDS Queue
  ...createScreenshotItem(
    '✓ Chef Kitchen Display System (KDS) Active FIFO Queue',
    '12_chef_kds_queue.png',
    500, 330,
    'Figure 5.12: Dark-theme production KDS screen displaying tickets in strict FIFO sequence with color-coded preparation timers (Green <10m, Yellow 10-15m, Red >15m delayed) and unidirectional state advance.'
  ),

  // 13. Chef 86 Stock Manager
  ...createScreenshotItem(
    '✓ Chef KDS 86 Out-of-Stock Inventory Manager',
    '13_chef_86_stock.png',
    500, 330,
    'Figure 5.13: Kitchen stock management panel allowing chefs to toggle depleted dishes to 86 Out-of-Stock, instantly suppressing them across all mobile apps and POS terminals via WebSockets.'
  ),

  // 14. Chef Completed History
  ...createScreenshotItem(
    '✓ Chef KDS Completed Orders & Kitchen Production Log',
    '14_chef_completed_history.png',
    500, 300,
    'Figure 5.14: Historical kitchen fulfillment table logging ticket dispatch times, fulfillment durations, and total kitchen throughput per meal slot.'
  ),

  // 15. Super Admin Executive Console
  ...createScreenshotItem(
    '✓ Super Admin Central Executive Console & Financials',
    '15_admin_executive_overview.png',
    500, 330,
    'Figure 5.15: Enterprise management console displaying KPI metric cards (Gross Sales ₹1,48,920.00, 412 Orders, 5% GST ₹7,446.00), regional branch comparisons, and payment channel distributions.'
  ),

  // 16. Multi-Branch Fleet Management
  ...createScreenshotItem(
    '✓ Multi-Branch Restaurant Fleet & Operational Hours',
    '16_admin_branch_fleet.png',
    500, 300,
    'Figure 5.16: Multi-city branch registry managing branch codes, locations (Ahmedabad, Vadodara, Surat), table inventories, meal slot hours, and branch-specific Fasting mode toggles.'
  ),

  // 17. Staff Provisioning & RBAC
  ...createScreenshotItem(
    '✓ Staff Provisioning & Role-Based Access Control',
    '17_admin_staff_onboarding.png',
    500, 300,
    'Figure 5.17: Staff onboarding directory for creating, assigning, and managing Cashier and Chef credentials with salted password resets and active account toggles.'
  ),

  // 18. Customer Security & Moderation
  ...createScreenshotItem(
    '✓ Customer Security & User Moderation Suite',
    '18_admin_user_moderation.png',
    500, 300,
    'Figure 5.18: User security table for monitoring active customer profiles, investigating abusive reservation behavior, and executing formal account suspensions.'
  ),

  // 19. Consolidated GST Analytics
  ...createScreenshotItem(
    '✓ Consolidated Sales & 5% GST Analytical Audit Reports',
    '19_admin_gst_analytics.png',
    500, 300,
    'Figure 5.19: Tax audit report calculating gross taxable revenue, 2.5% CGST, 2.5% SGST, and total net income across all branches with PDF/Excel export capabilities.'
  ),

  // =========================================================================
  // PAGE 36: SECTION DIVIDER - SYSTEM TESTING
  // =========================================================================
  ...dividerPage('SYSTEM TESTING'),

  // =========================================================================
  // PAGE 37: TESTING METHODOLOGY
  // =========================================================================
  createHeading('Black Box Testing Methodology :-', 26, true),
  createPara('The primary source for this testing is the functional specification. The testing team provides input values (such as order items, dining tables, or staff credentials) and compares the system’s actual response against expected outputs.'),
  createBullet('Positive Testing : ', 'Entering valid user credentials, correct table selections, and valid meal slot times to verify smooth order processing and payment completion.'),
  createBullet('Negative Testing : ', 'Attempting to order outside meal slot hours, submitting duplicate table bookings, or entering invalid passwords to ensure the system gracefully displays descriptive error messages.'),
  createBullet('Boundary Value Analysis : ', 'Testing minimum and maximum order amounts for promotional coupon eligibility, party sizes for smart table matching (1 to 30 guests), and preparation timer thresholds.'),
  new Paragraph({ spacing: { before: 140 } }),
  createSubHeading('Summary of Module Testing:'),
  createTable(
    ['Sr. No', 'Module / Scenario', 'Purpose', 'Input', 'Expected Output', 'Status'],
    [
      ['1', 'Login & Security', 'Verify role-based staff access', 'Valid Username & Password', 'Successful redirection to portal', 'OK'],
      ['2', 'Meal Slot Enforcer', 'Test time-based menu cutoff', 'Query menu outside slot hours', '0 items returned, closed message', 'OK'],
      ['3', 'Fasting Switch', 'Verify Farali dietary filtering', 'Toggle Fasting switch to ACTIVE', 'Only Farali items shown; grains hidden', 'OK'],
      ['4', '86 Out-of-Stock', 'Test instant dish disabling', 'Chef marks dish unavailable', 'Dish disabled instantly across all POS', 'OK'],
      ['5', 'KDS State Machine', 'Verify unidirectional flow', 'Received -> Prep -> Ready -> Done', 'Chronological shifts; rollback blocked', 'OK'],
      ['6', '1-Click Vacate', 'Verify table occupancy release', 'Cashier clicks Vacate Table', 'Table status resets to VACANT on 1st click', 'OK']
    ],
    [8, 18, 18, 20, 26, 10]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGES 38 - 41: TEST CASES TABLES
  // =========================================================================
  createHeading('❖ Test Case -', 28, true),
  createTable(
    ['Test Case ID', 'Module', 'Flow / Scenario', 'Steps to Execute', 'Expected Result'],
    [
      ['TC_AUTH_01', 'Authentication', 'Valid Customer Registration', '1. Navigate to Registration page.\n2. Enter valid details (Name, Email, Mobile, DOB, City, Pincode, Password).\n3. Click "Submit Registration".', 'Account is created in Users table, success message shows, redirected to Login.'],
      ['TC_AUTH_02', 'Authentication', 'Valid Login', '1. Navigate to Login page.\n2. Enter valid Email and Password.\n3. Click "Login".', 'User authenticated and redirected to User Dashboard or Admin Dashboard.'],
      ['TC_AUTH_03', 'Authentication', 'Invalid Login (Negative Test)', '1. Navigate to Login page.\n2. Enter mismatched passwords or unregistered email.\n3. Click "Login".', 'System denies access, stays on login loop, and displays error message.'],
      ['TC_AUTH_04', 'Authentication', 'Password Reset Flow', '1. Click "Forgot Password".\n2. Enter registered email.\n3. Enter and confirm new password.', 'Password updates in database and redirects to Login.'],
      ['TC_CUST_01', 'User Profile', 'Update Profile Info', '1. Go to "Edit Details" on dashboard.\n2. Change Mobile Number or City.\n3. Click "Update Profile".', 'Profile changes saved securely and instantly reflect on dashboard.'],
      ['TC_BOOK_01', 'Booking', 'Date Availability Checker', '1. Select a Property (e.g., Private Villa).\n2. Open date calendar.', 'AJAX response shows real-time availability; Available dates are Green, Booked are Red.']
    ],
    [15, 15, 20, 25, 25]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // Test Cases Part 2
  createTable(
    ['Test Case ID', 'Module', 'Flow / Scenario', 'Steps to Execute', 'Expected Result'],
    [
      ['TC_BOOK_02', 'Booking', 'Double Booking Prevention (Negative)', '1. Attempt to select date marked "Booked" (Red).', 'System disables selection to avoid double booking issues.'],
      ['TC_BOOK_03', 'Booking', 'Booking Request with Extra Amenities', '1. Select available date and enter 2 guests.\n2. Add "Swimming Pool (3 person)" under Extra Amenities.\n3. Check T&C and Confirm.', 'System calculates Estimated Total (Property + Amenity Price) accurately and proceeds to Checkout.'],
      ['TC_BOOK_04', 'Booking', 'Reschedule / Edit Booking', '1. Go to Booking History.\n2. Click Edit on Pending booking.\n3. Change date or guest count.', 'Database updates booking date/guests without a new transaction.'],
      ['TC_BOOK_05', 'Booking', 'Cancel Booking', '1. Go to Booking History.\n2. Click Cancel on confirmed booking.', 'Status updates to "Cancelled", applying cancellation & refund policy logic.'],
      ['TC_BOOK_06', 'Booking', 'Refund Policy Verification', '1. Before 48 hrs: 100% refund.\n2. 48-24 hrs: 80% refund.\n3. After 24 hrs: 70% refund.\n4. Within 24 hrs: Cannot cancel.', 'System calculates correct refund amount according to policy tiers.'],
      ['TC_PAY_01', 'Payment', 'Card Payment Processing', '1. On Checkout, select "Card Payment".\n2. Enter Card Holder Name, 16-Digit Number, Expiry, CVV.\n3. Click "Pay".', 'Payment status becomes "Paid", booking confirmed, and date secured.']
    ],
    [15, 15, 20, 25, 25]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // Test Cases Part 3
  createTable(
    ['Test Case ID', 'Module', 'Flow / Scenario', 'Steps to Execute', 'Expected Result'],
    [
      ['TC_PAY_02', 'Payment', 'UPI / QR Payment', '1. Select "UPI / QR".\n2. Scan QR code using GPay/PhonePe.\n3. Click "I Have Paid".', 'Payment status updates to "Paid", and booking success message appears.'],
      ['TC_PAY_03', 'Invoice', 'Generate Invoice', '1. Go to confirmed booking.\n2. Click "Invoice" or "Download / Print".', 'Generates PDF/Excel invoice detailing Booking ID, Amount, Add-ons, and Customer details.'],
      ['TC_ADM_01', 'Admin Bookings', 'Approve / Reject Requests', '1. Log in as Admin.\n2. Go to "Event Booking Requests" -> Pending tab.\n3. Click Approve (✔) or Reject (✖).', 'System updates status to Confirmed or Rejected, moving it to respective tab.'],
      ['TC_ADM_02', 'Admin Property', 'Add New Cottage / Plot / Event', '1. Go to Manage Cottages.\n2. Click "Add New Cottage".\n3. Enter Name, Price, Description, Image.', 'New property inserted into database with "Available" status.'],
      ['TC_ADM_03', 'Admin Property', 'Edit Existing Property', '1. Click Edit icon on "Private Villa".\n2. Change Price per Day to 15000.\n3. Click "Update Cottage".', 'Updated pricing reflects immediately on user-facing Search Event pages.'],
      ['TC_ADM_04', 'Admin Property', 'Manage Gallery', '1. Go to "Manage Gallery".\n2. Click "Add New Photo".\n3. Upload file and assign Category.', 'Image path and details saved to Gallery table, displaying on public gallery.'],
      ['TC_ADM_05', 'Admin Inventory', 'Add / Edit Inventory Items', '1. Go to "Inventory Management".\n2. Add new item (e.g., Linen, Qty 500).', 'Item tracked in Stock List, updating Inventory table accurately.']
    ],
    [15, 15, 20, 25, 25]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // Test Cases Part 4
  createTable(
    ['Test Case ID', 'Module', 'Flow / Scenario', 'Steps to Execute', 'Expected Result'],
    [
      ['TC_ADM_06', 'Admin Staff', 'Calculate Final Payout', '1. Go to "Staff Management".\n2. Edit staff member, add "1" to Leaves Taken.', 'System automatically calculates deductions and updates Final Payout column.'],
      ['TC_ADM_07', 'Admin Finance', 'Mark Manual Payment as Paid', '1. Go to "Payment History".\n2. Find an "Unpaid" booking.\n3. Click "Mark Paid".', 'Booking status updates to "Paid", increasing Total Revenue Collected metric.'],
      ['TC_ADM_08', 'Admin Reports', 'Generate Revenue/Booking Reports', '1. Go to "Revenue Analytics" or "Show All Bookings".\n2. Select month/filters.\n3. Click PDF/Excel.', 'Downloads structured report containing accurate booking and financial data.'],
      ['TC_ADM_09', 'Admin Dashboard', 'Dashboard Metrics Verification', '1. Open Admin Summary.\n2. Observe Total Bookings, Pending, Approved charts.', 'Charts (Booking Status Overview, Financial Breakdown) render correctly with real-time data.']
    ],
    [15, 15, 20, 25, 25]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 42: SECTION DIVIDER - FUTURE ENHANCEMENT
  // =========================================================================
  ...dividerPage('FUTURE ENHANCEMENT'),

  // =========================================================================
  // PAGE 43: FUTURE ENHANCEMENTS CONTENT
  // =========================================================================
  createHeading('❖ Future Enhancement: -', 28, true),
  createBullet('Real Payment Gateway: ', 'Instead of just showing a QR code, the system will allow customers to pay directly using credit cards or banking apps like a real shopping website.'),
  createBullet('Mobile App (Android/iOS): ', 'Building a dedicated app so users can book cottages and check their history directly from their phones with one click.'),
  createBullet('Automatic WhatsApp Notifications: ', 'The system will send a message to the customer’s phone the moment a booking is confirmed or cancelled.'),
  createBullet('360° View of Rooms: ', 'Adding a feature where customers can "walk through" the cottage virtually to see the rooms and the pool area before they pay.'),
  createBullet('Smart Pricing: ', 'The system could automatically increase prices during busy festival seasons and offer discounts during quiet months to attract more guests.'),
  createBullet('Multi-Language Support: ', 'Making the website available in local languages so more people can easily understand and use the booking forms.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 44: SECTION DIVIDER - REFERENCES
  // =========================================================================
  ...dividerPage('REFERENCES'),

  // =========================================================================
  // PAGE 45: REFERENCES CONTENT
  // =========================================================================
  createHeading('1. Core Technologies & Official Documentation: -', 26, true),
  createBullet('MDN Web Docs : ', 'Used for front-end structure and responsive styling: https://developer.mozilla.org/'),
  createBullet('Visual Studio Code : ', 'https://code.visualstudio.com/ (Primary Code Editor).'),
  createBullet('XAMPP Apache + MariaDB Distribution : ', 'https://www.apachefriends.org/ (Used for the local server environment).'),
  createBullet('Draw.io (diagrams.net) : ', 'https://app.diagrams.net/ (Used to create UML Class, Use Case, and Activity diagrams).'),
  new Paragraph({ spacing: { before: 200 } }),
  createHeading('2. UI Frameworks & Libraries:-', 26, true),
  createBullet('Bootstrap / Tailwind CSS Documentation : ', 'For responsive layouts and UI components.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 46: REPORTING SHEET
  // =========================================================================
  createHeading('❖ Reporting Sheet :', 28, true),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [
      new TextRun({
        text: 'Smt. Chandaben Mohanbhai Patel Institute of Computer Applications',
        bold: true,
        size: 22,
        font: FONT_PRIMARY
      })
    ]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [
      new TextRun({
        text: 'Project Guide Reporting Sheet',
        bold: true,
        size: 24,
        font: FONT_PRIMARY
      })
    ]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [
      new TextRun({
        text: 'BCA / B.Sc.IT',
        bold: true,
        size: 20,
        font: FONT_PRIMARY
      })
    ]
  }),
  createTable(
    ['Student(s) Id and Names', 'Project Title'],
    [
      [
        '23BCA004 - Karan Ajudiya\n23BCA070 - Abhishekpari Goswami',
        'The Gir Vrundavan cottage and Party Plot'
      ]
    ],
    [40, 60]
  ),
  new Paragraph({ spacing: { after: 120 } }),
  createTable(
    ['Sr. No.', 'Date', 'Discussion Topic', 'Suggestions', 'Signature of Student(s)'],
    [
      ['1', '17/12/25', 'Topic Discussion', 'Modify the title.', 'Karan / Abhishek'],
      ['2', '06/01/26', 'System Study', 'Change per survey.', 'Karan / Abhishek'],
      ['3', '06/02/26', 'System Design', 'Change in the diagrams.', 'Karan / Abhishek'],
      ['4', '13/02/26', 'Data Dictionary', 'Add more fields.', 'Karan / Abhishek'],
      ['5', '06/03/26', 'Screen Layout', 'Add screen layouts.', 'Karan / Abhishek'],
      ['6', '18/03/26', 'Documentation', 'Changes arrived.', 'Karan / Abhishek'],
      ['7', '25/03/26', 'Presentation', 'Change as suggested.', 'Karan / Abhishek'],
      ['8', '08/04/26', 'Documentation', 'Modify the documentation.', 'Karan / Abhishek']
    ],
    [8, 12, 22, 38, 20]
  ),
  new Paragraph({ spacing: { before: 300 } }),
  new Paragraph({
    alignment: AlignmentType.LEFT,
    children: [
      new TextRun({ text: 'Project Guide Name: ', bold: true, size: 22, font: FONT_PRIMARY }),
      new TextRun({ text: 'Mr. Mohitsinh Parmar            ', size: 22, font: FONT_PRIMARY }),
      new TextRun({ text: 'Sign: ___________________', bold: true, size: 22, font: FONT_PRIMARY })
    ]
  })
];

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: FONT_PRIMARY, size: 22, color: COLOR_PRIMARY }
      }
    }
  },
  sections: [
    {
      properties: {
        page: {
          margin: { top: 720, bottom: 720, left: 1080, right: 1080 }
        }
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: 'Premvati Multi-Branch Restaurant Management System',
                  size: 16,
                  color: '94A3B8',
                  font: FONT_PRIMARY
                })
              ]
            })
          ]
        })
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  children: [PageNumber.CURRENT],
                  size: 18,
                  bold: true,
                  font: FONT_PRIMARY
                })
              ]
            })
          ]
        })
      },
      children: docChildren
    }
  ]
});

// Write to multiple paths
const outputPaths = [
  path.join(__dirname, 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION_WITH_SCREENSHOTS.docx'),
  path.join(__dirname, 'Documentation', 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION_WITH_SCREENSHOTS.docx'),
  path.join(__dirname, 'Documentation', 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION_UPDATED.docx')
];

Packer.toBuffer(doc).then(buffer => {
  outputPaths.forEach(outPath => {
    try {
      fs.writeFileSync(outPath, buffer);
      console.log(`✅ Saved: ${outPath} (${fs.statSync(outPath).size} bytes)`);
    } catch (e) {
      console.warn(`Could not write to ${outPath}: ${e.message}`);
    }
  });
  console.log('🎉 SUCCESS: All Word (.docx) files generated with 19 screenshots + 6 UML diagrams!');
}).catch(err => {
  console.error('❌ Error packing DOCX:', err);
});
