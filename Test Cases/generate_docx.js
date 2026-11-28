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

console.log('Generating complete Word document (.docx) for Premvati...');

const docxPath = path.join(__dirname, 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION.docx');

// Styling constants
const FONT_PRIMARY = 'Calibri';
const FONT_MONO = 'Consolas';
const COLOR_PRIMARY = '0F172A';
const COLOR_RED = 'C00000';
const COLOR_MUTED = '475569';

// Helpers
const createHeading = (text, size = 28, isUnderline = false) => {
  return new Paragraph({
    spacing: { before: 200, after: 120 },
    children: [
      new TextRun({
        text,
        bold: true,
        size,
        font: FONT_PRIMARY,
        color: COLOR_PRIMARY,
        underline: isUnderline ? {} : undefined
      })
    ]
  });
};

const createSubHeading = (text) => {
  return new Paragraph({
    spacing: { before: 160, after: 80 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 24,
        font: FONT_PRIMARY,
        color: COLOR_PRIMARY
      })
    ]
  });
};

const createParagraph = (text, isJustified = true) => {
  return new Paragraph({
    alignment: isJustified ? AlignmentType.JUSTIFIED : AlignmentType.LEFT,
    spacing: { before: 60, after: 60, line: 280 },
    children: [
      new TextRun({
        text,
        size: 22,
        font: FONT_PRIMARY,
        color: COLOR_PRIMARY
      })
    ]
  });
};

const createBullet = (label, text) => {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 40, after: 40, line: 260 },
    children: [
      label ? new TextRun({ text: label + ' : ', bold: true, size: 21, font: FONT_PRIMARY }) : new TextRun(''),
      new TextRun({ text, size: 21, font: FONT_PRIMARY, color: COLOR_PRIMARY })
    ]
  });
};

const createWireframeBox = (content) => {
  const lines = content.trim().split('\n');
  return lines.map(line => new Paragraph({
    spacing: { before: 20, after: 20 },
    children: [
      new TextRun({
        text: line,
        font: FONT_MONO,
        size: 15,
        color: '1E293B'
      })
    ]
  }));
};

const createTable = (headers, rows, colWidths = []) => {
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) => new TableCell({
      width: colWidths[i] ? { size: colWidths[i], type: WidthType.PERCENTAGE } : undefined,
      shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
      margins: { top: 100, bottom: 100, left: 120, right: 120 },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: h, bold: true, size: 19, font: FONT_PRIMARY, color: '0F172A' })
          ]
        })
      ]
    }))
  });

  const dataRows = rows.map(r => new TableRow({
    children: r.map((cellText, i) => new TableCell({
      width: colWidths[i] ? { size: colWidths[i], type: WidthType.PERCENTAGE } : undefined,
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [
        new Paragraph({
          alignment: i === 0 && colWidths[i] <= 15 ? AlignmentType.CENTER : AlignmentType.LEFT,
          children: [
            new TextRun({ text: cellText, size: 18, font: FONT_PRIMARY, color: '1E293B' })
          ]
        })
      ]
    }))
  }));

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...dataRows]
  });
};

const dividerPage = (title) => {
  return [
    new Paragraph({ spacing: { before: 3600 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 48,
          font: 'Times New Roman',
          color: '0F172A'
        })
      ]
    }),
    new Paragraph({ children: [new PageBreak()] })
  ];
};

// Document Content Elements
const docChildren = [

  // =========================================================================
  // PRELIMINARY: TITLE PAGE
  // =========================================================================
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    children: [
      new TextRun({ text: 'Premvati Restaurant & Management System', color: COLOR_RED, bold: true, size: 20 })
    ]
  }),
  new Paragraph({ spacing: { before: 1200 } }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new TextRun({ text: 'PREMVATI', bold: true, size: 54, color: COLOR_RED, font: 'Times New Roman' })
    ]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new TextRun({ text: 'MULTI-BRANCH RESTAURANT & FOOD ORDERING SYSTEM', bold: true, size: 28, color: COLOR_RED, font: 'Times New Roman' })
    ]
  }),
  new Paragraph({ spacing: { before: 600 } }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'By', bold: true, size: 24 })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100 },
    children: [
      new TextRun({ text: "Student's Full Name (STUDENTID)", bold: true, size: 26, color: COLOR_RED }),
    ]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60 },
    children: [
      new TextRun({ text: 'Team Partner Name (PARTNERID)', bold: true, size: 26, color: COLOR_RED }),
    ]
  }),
  new Paragraph({ spacing: { before: 600 } }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Under Guidance of', size: 22 })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Internal Guide', bold: true, size: 24 })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80 },
    children: [
      new TextRun({ text: 'Internal Guide Name', bold: true, size: 26, color: COLOR_RED })
    ]
  }),
  new Paragraph({ spacing: { before: 600 } }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Submitted to', size: 22 })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100 },
    children: [
      new TextRun({ text: 'Smt. Chandaben Mohanbhai Patel Institute of Computer Applications', bold: true, size: 22 }),
    ]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new TextRun({ text: 'CHARUSAT', bold: true, size: 26, color: '1E3A8A' }),
    ]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Changa', size: 22 })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100 },
    children: [
      new TextRun({ text: 'April 2026', bold: true, size: 24, color: COLOR_RED })
    ]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 400 },
    children: [
      new TextRun({ text: 'Accredited with Grade A+ by NAAC,\nCHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY\nCHANGA', size: 18, color: COLOR_MUTED })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PRELIMINARY: ACKNOWLEDGEMENT
  // =========================================================================
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 200 },
    children: [new TextRun({ text: 'Acknowledgement', bold: true, size: 34, font: FONT_PRIMARY })]
  }),
  createParagraph('Knowledge in itself is a continuous process. At this moment of our substantial enhancement, we rarely find words to express our gratitude towards those who were constantly involved with us.'),
  createParagraph('The completion of any inter disciplinary project depends upon coordination, cooperation and combined efforts of several resources of knowledge, creativity, skill, energy and time. The work being accomplished now, we feel our sincerest urge to recall and knowledge through these lines, trying our best to give full credit wherever it deserves.'),
  createParagraph('We would like to thank our project guide Internal Guide Name, Principal Dr. Dharmendra Patel and Dean Dr. Sanskruti Patel who advised and gave us moral support through the duration of our project. Without their constant encouragement we could not have been able to achieve what we have.'),
  createParagraph('It’s our good fortune that we had support and well wishes of many. We are thankful to all and those names which have been forgotten to acknowledge here but contributions have not gone unnoticed.'),
  new Paragraph({ spacing: { before: 600 } }),
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    children: [new TextRun({ text: 'With Sincere Regards,', bold: true, size: 22 })]
  }),
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    spacing: { before: 80 },
    children: [new TextRun({ text: "Student's Full Name – STUDENTID", bold: true, size: 22, color: COLOR_RED })]
  }),
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    spacing: { before: 40 },
    children: [new TextRun({ text: 'Team Partner Name – PARTNERID', bold: true, size: 22, color: COLOR_RED })]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PRELIMINARY: TABLE OF CONTENTS
  // =========================================================================
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 200 },
    children: [new TextRun({ text: 'Table of Contents', bold: true, size: 34, font: FONT_PRIMARY })]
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
  createHeading('❖ Project Profile', 30, true),
  createParagraph('Project Name: Premvati - Multi-Branch Restaurant Management & Food Ordering Platform'),
  createParagraph('Type of Application: Enterprise Full-Stack Cross-Platform Web & Mobile Application'),
  createParagraph('Project Description: The Premvati Multi-Branch Restaurant Management & Food Ordering Platform is an enterprise-grade hospitality solution designed to simplify, automate, and digitize end-to-end dining, billing, kitchen production, and central administration for Sattvic and Farali (fasting) restaurants. The system enables customers to check availability, browse menus filtered by meal slots, place dine-in/takeaway orders, and make payments online via UPI QR or cash. Cashiers utilize a fast-touch Point-of-Sale (POS) grid with dynamic UPI QR generation, interactive multi-floor table maps, 1-click table vacating, and instant daily Farali fasting switches. Chefs receive real-time digital tickets on a paperless Kitchen Display System (KDS) operating on strict FIFO scheduling with a unidirectional state machine and 86 out-of-stock toggles. Super Admins oversee multi-branch revenue, staff onboarding, and user moderation. The main goal is to eliminate manual order errors, save customer waiting time, enforce sacred dietary compliance, and provide a seamless dining experience.'),
  new Paragraph({ spacing: { before: 120 } }),
  createParagraph('Team Size: 2'),
  createParagraph('Front End: Flutter (Dart 3.x), Responsive Web & Mobile UI, Provider State Management'),
  createParagraph('Back End: Node.js, Express.js, Socket.io Real-Time Engine'),
  createParagraph('Database: MongoDB (Mongoose ODM)'),
  createParagraph('Tools used: VS Code, Android Studio, Postman, MongoDB Compass, Git'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 3: SECTION DIVIDER - INTRODUCTION TO TOOLS
  // =========================================================================
  ...dividerPage('INTRODUCTION TO TOOLS'),

  // =========================================================================
  // PAGE 4: INTRODUCTION TO TOOLS & TECHNOLOGY CONTENT
  // =========================================================================
  createHeading('Introduction to Tools & Technology', 30, true),
  createSubHeading('❖ Front End:'),
  createBullet('Flutter', "Google's cross-platform UI toolkit used to build natively compiled mobile applications (Android/iOS) and responsive web applications from a single codebase, delivering consistent 60 FPS performance."),
  createBullet('Dart', 'Modern, type-safe, object-oriented programming language providing sound null safety, async/await streams, and stateful Hot Reload for rapid development.'),
  createBullet('Provider', 'Reactive state management library wrapping InheritedWidget to cleanly decouple business logic from UI across authentication, cart, branch, and live order states.'),
  createBullet('HTML / CSS / JS', 'Powers the underlying web rendering engine for the Cashier POS, Chef KDS, and Super Admin responsive web consoles.'),
  createSubHeading('❖ Back End:'),
  createBullet('Node.js', "Asynchronous, event-driven JavaScript runtime built on Chrome's V8 engine, executing non-blocking I/O operations to handle high concurrency during peak dining rush."),
  createBullet('Express.js', 'Fast, minimalist web framework providing modular RESTful API routing, middleware chaining, and HTTP request pipeline management.'),
  createBullet('Socket.io', 'Full-duplex WebSocket communication engine enabling instantaneous real-time kitchen ticket alerts, status progression, and live daily Farali toggles.'),
  createBullet('MongoDB', 'Document-oriented NoSQL database storing JSON-like BSON documents with geospatial 2dsphere indexing and compound FIFO sorting for fast order retrieval.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 5: SECTION DIVIDER - SYSTEM STUDY
  // =========================================================================
  ...dividerPage('SYSTEM STUDY'),

  // =========================================================================
  // PAGE 6: SYSTEM STUDY CONTENT
  // =========================================================================
  createHeading('❖ System Study', 30, true),
  createSubHeading('❖ Existing System:'),
  createBullet('', 'Manual order taking through physical billing queues and handwritten paper slips.'),
  createBullet('', 'No real-time kitchen tracking; physical paper KOTs easily lost, smeared, or fulfilled out of order.'),
  createBullet('', 'High risk of religious dietary violations when manually crossing out regular items during fasting days.'),
  createBullet('', 'Paper-based register records and carbon-copy tokens prone to damage and revenue leakage.'),
  createBullet('', 'Time-consuming for both customers in billing queues and cashiers balancing daily cash drawers.'),
  createSubHeading('❖ Proposed System:'),
  createBullet('', 'Online customer self-ordering and fast-touch cashier POS with real-time menu availability.'),
  createBullet('', 'Paperless Kitchen Display System (KDS) operating on strict FIFO scheduling with audio-visual alerts.'),
  createBullet('', 'Automated instant Fasting (Farali) switch synchronizing across all devices via WebSockets.'),
  createBullet('', 'Secure user login system with OTP authentication for customers and salted passwords for staff.'),
  createBullet('', 'Admin panel for managing multi-city branches, staff roles, menu pricing, and consolidated finances.'),
  createBullet('', 'Digital records, dynamic Bharat UPI QR generation, and automated daily shift reports.'),
  createSubHeading('❖ Proposed System Users:'),
  createParagraph('The following are four primary users of the system: -'),
  createBullet('', '✓ Super Admin'),
  createBullet('', '✓ Cashier'),
  createBullet('', '✓ Chef'),
  createBullet('', '✓ Customer'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 7: USER ROLES & SCOPE OF PROPOSED SYSTEM
  // =========================================================================
  createSubHeading('❖ ADMIN ROLE: -'),
  createParagraph('The Super Admin is the executive authority of the Premvati platform with full multi-branch oversight.'),
  createBullet('', 'The admin can securely log in to the central dashboard using valid staff credentials.'),
  createBullet('', 'The admin can register, update, and manage multiple city branches and operational settings.'),
  createBullet('', 'The admin can onboard staff members (Cashiers, Chefs) and assign them to specific branches.'),
  createBullet('', 'The admin can reset staff passwords, activate/deactivate accounts, and moderate abusive users.'),
  createBullet('', 'The admin can view consolidated enterprise revenue, GST tax reports, and branch comparisons.'),
  createBullet('', 'In short, the admin has complete governance over the entire multi-branch ecosystem.'),
  createSubHeading('❖ CASHIER & CHEF ROLES: -'),
  createBullet('Cashier', 'Manages walk-in touch billing, generates dynamic UPI QRs, oversees floor tables, frees dining tables with 1-click vacate, and executes daily drawer balancing.'),
  createBullet('Chef', 'Operates the paperless KDS screen, follows FIFO queue order, advances tickets unidirectionally (Received -> Preparing -> Ready -> Complete), and manages the 86 out-of-stock list.'),
  createSubHeading('❖ CUSTOMER ROLE: -'),
  createBullet('', 'The customer can securely authenticate using OTP or email login.'),
  createBullet('', 'The customer can view available Sattvic and Farali dishes filtered by current meal slot hours.'),
  createBullet('', 'The customer can place orders online, pay via UPI/Card/Cash, and track preparation live.'),
  createBullet('', 'The customer can append items to active seated tables and book dining tables in advance.'),
  createSubHeading('❖ Scope of Proposed System:'),
  createParagraph('The scope of the proposed Premvati platform is to provide an efficient, computerized, paperless solution for managing multi-branch restaurant operations, kitchen production, and online food ordering.'),
  createBullet('', 'Eliminates paper KOTs and avoids food waste through real-time digital KDS.'),
  createBullet('', 'Enforces 100% sacred dietary compliance during fasting days through automated menu switches.'),
  createBullet('', 'Customers can order food and book tables without standing in lengthy counter queues.'),
  createBullet('', 'Maintains accurate transactional, tax (GST), and payment records across all branches.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 8: AIMS, OBJECTIVES & FEASIBILITY STUDY
  // =========================================================================
  createHeading('❖ Aims and Objective of Proposed System:', 28, true),
  createParagraph('The Premvati Multi-Branch Restaurant Management & Food Ordering system is a comprehensive web and mobile solution designed to automate the dining, kitchen, and billing processes for traditional Sattvic establishments. The system replaces manual paper-based tracking with a synchronized digital interface that allows for real-time menu availability checks, sacred fasting adherence, instant UPI payments, and centralized multi-branch management.'),
  createSubHeading('Objectives:'),
  createBullet('', 'To streamline the order-to-kitchen fulfillment process through automation.'),
  createBullet('', 'To minimize manual billing errors and avoid dietary cross-contamination on holy fasting days.'),
  createBullet('', 'To reduce manual paperwork, eliminate paper KOTs, and improve data accuracy.'),
  createBullet('', 'To enable faster order placement, live status tracking, and table booking for customers.'),
  createBullet('', 'To provide administration with better control over branch performance and tax accounting.'),
  createHeading('❖ Feasibility Study:', 28, true),
  createParagraph('✓ Operational Feasibility: - The system is operationally feasible as it is simple and user-friendly. Both staff (Cashiers, Chefs, Admin) and customers can easily operate their tailored interfaces with minimal training. The system integrates smoothly with existing restaurant dining and kitchen operations.'),
  createParagraph('✓ Technical Feasibility: - The system is technically feasible because it uses reliable and widely accepted technologies such as Flutter, Dart, Node.js, Express.js, Socket.io, and MongoDB. The application is compatible with different devices (Android smartphones, touch tablets, and web browsers).'),
  createParagraph('✓ Economical Feasibility: - The system is economically feasible as it reduces manual labor, eliminates paper KOT rolls, and prevents food waste. The open-source stack ensures development and maintenance costs are low compared to the immense operational benefits achieved through automation.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 9: SECTION DIVIDER - SYSTEM ANALYSIS
  // =========================================================================
  ...dividerPage('SYSTEM ANALYSIS'),

  // =========================================================================
  // PAGE 10: REQUIREMENTS SPECIFICATION & MODULES 1
  // =========================================================================
  createHeading('Requirement Specification (along with System Module)', 28, true),
  createSubHeading('❖ Authentication Module:'),
  createParagraph('User Authentication: Includes Customer OTP login, staff salted Bcrypt login, and stateless JWT session management with modern, responsive UI.'),
  createBullet('', 'Only authorized users can access role-specific features based on assigned permissions.'),
  createBullet('', 'Ensures data security, cryptographically signed requests, and Role-Based Access Control (RBAC).'),
  createSubHeading('❖ Food Ordering & POS Module:'),
  createBullet('', 'Customers can view available Sattvic and Farali dishes and submit orders online.'),
  createBullet('', 'Cashiers can rapidly punch walk-in orders using a fast-touch Point-of-Sale (POS) grid.'),
  createBullet('', 'The system checks real-time item availability and active meal slots to prevent invalid orders.'),
  createBullet('', 'Order and item details are stored securely in the database with timestamps and status tracking.'),
  createBullet('', 'Supports in-progress order modification by appending extra dishes to seated dine-in tables.'),
  createSubHeading('❖ Kitchen Display System (KDS) Module:'),
  createBullet('', 'Kitchen staff receive incoming orders instantly on digital monitors in strict FIFO sequence.'),
  createBullet('', 'Enforces a unidirectional progression: RECEIVED -> PREPARING -> READY -> COMPLETED.'),
  createBullet('', 'Chefs can manage the 86 Out-of-Stock list to disable depleted dishes in real time.'),
  createSubHeading('❖ Admin Module:'),
  createBullet('', 'Admin can view all branch orders, customer details, and consolidated multi-branch financials.'),
  createBullet('', 'Admin can configure branches, multi-floor tables, and operating meal slot hours.'),
  createBullet('', 'Admin can onboard staff members, reset credentials, and ban abusive user accounts.'),
  createBullet('', 'Admin has full executive control over the distributed restaurant system.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 11: SYSTEM MODULES 2 (FARALI, TABLES, REPORTS)
  // =========================================================================
  createSubHeading('❖ Fasting (Farali) & Meal Slot Module:'),
  createBullet('', 'Cashiers and Admins can toggle daily Fasting (Farali) mode with a single click.'),
  createBullet('', 'When Fasting mode is active, the system displays only certified Farali dishes; regular grain items are strictly hidden to ensure sacred dietary compliance.'),
  createBullet('', 'Enforces daily meal slots (Breakfast, Lunch, Snacks, Dinner), blocking orders outside active slots.'),
  createBullet('', 'Changes propagate instantaneously to all connected mobile and web clients via WebSockets.'),
  createSubHeading('❖ Table Reservation & Multi-Floor Module:'),
  createBullet('', 'Supports flexible infrastructure: small branches (quick counter) and large branches (multi-floor).'),
  createBullet('', 'Maintains real-time table occupancy states: VACANT, OCCUPIED, and RESERVED.'),
  createBullet('', 'Smart capacity matching automatically pairs guest counts with appropriate table sizes.'),
  createBullet('', '1-click vacate table feature allows cashiers to free dining tables immediately upon customer departure.'),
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
    spacing: { before: 100, after: 100 },
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(__dirname, 'diagrams', 'class_diagram.png')),
        transformation: {
          width: 520,
          height: 700
        }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 13: USE CASE DIAGRAM
  // =========================================================================
  createHeading('❖ Use Case Diagram:-', 28, true),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 100 },
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(__dirname, 'diagrams', 'use_case_diagram.png')),
        transformation: {
          width: 520,
          height: 624
        }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 14: ACTIVITY DIAGRAM - CUSTOMER
  // =========================================================================
  createHeading('❖ Activity Diagram:-', 28, true),
  createSubHeading('✓ User:-'),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 60 },
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(__dirname, 'diagrams', 'activity_user.png')),
        transformation: {
          width: 500,
          height: 675
        }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 15: ACTIVITY DIAGRAM - ADMIN (OPERATIONS)
  // =========================================================================
  createSubHeading('✓ Admin:-'),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 80 },
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(__dirname, 'diagrams', 'activity_admin1.png')),
        transformation: {
          width: 500,
          height: 675
        }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 16: ACTIVITY DIAGRAM - ADMIN 2 (REPORTS & ANALYTICS)
  // =========================================================================
  createSubHeading('✓ Admin 2 (Reports & Analytics):-'),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 80 },
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(__dirname, 'diagrams', 'activity_admin2.png')),
        transformation: {
          width: 500,
          height: 675
        }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 17: ACTIVITY DIAGRAM - ADMIN 3 (STAFF & KITCHEN INVENTORY)
  // =========================================================================
  createSubHeading('✓ Admin 3 (Staff & Kitchen Inventory / KDS):-'),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 80 },
    children: [
      new ImageRun({
        data: fs.readFileSync(path.join(__dirname, 'diagrams', 'activity_admin3.png')),
        transformation: {
          width: 500,
          height: 675
        }
      })
    ]
  }),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 18: SECTION DIVIDER - SYSTEM DESIGN
  // =========================================================================
  ...dividerPage('SYSTEM DESIGN'),

  // =========================================================================
  // PAGE 19: DATA DICTIONARY 1 (USERS & BRANCHES)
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
    [22, 20, 26, 32]
  ),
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
    [22, 20, 26, 32]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 20: DATA DICTIONARY 2 (MENU, ADD-ONS, ORDERS)
  // =========================================================================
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
    [22, 20, 26, 32]
  ),
  createSubHeading('❖ Add-Ons Table:-'),
  createTable(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
      ['id', 'ObjectId', 'Primary Key', 'Unique Add-On ID'],
      ['name', 'Varchar(50)', 'Not Null', 'Add-on Name (e.g. Desi Ghee)'],
      ['price', 'Decimal(10,2)', 'Not Null', 'Add-on Price in INR'],
      ['isRequired', 'Boolean', 'Default false', 'Mandatory Selection Flag']
    ],
    [22, 20, 26, 32]
  ),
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
    [22, 20, 26, 32]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 21: DATA DICTIONARY 3 (ORDER ITEMS, BOOKINGS, COUPONS)
  // =========================================================================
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
    [22, 20, 26, 32]
  ),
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
    [22, 20, 26, 32]
  ),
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
    [22, 20, 26, 32]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 22: DATA DICTIONARY 4 (FLOORS & COUNTER BALANCING)
  // =========================================================================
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
    [22, 20, 26, 32]
  ),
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
    [22, 20, 26, 32]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGES 23 - 35: SCREEN LAYOUTS (13 DISTINCT SCREENS)
  // =========================================================================

  // PAGE 23
  createHeading('❖ Screen Layouts:-', 28, true),
  createSubHeading('✓ Customer Home & Sattvic/Farali Menu:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
| 🌿 PREMVATI RESTAURANT                       [ Branch: SG Highway v ]        [ 🛒 Cart (2) ₹360 ]  |
| 📍 Ahmedabad, Gujarat                        [ Status: Lunch Open   ]        [ 👤 My Profile    ]  |
+---------------------------------------------------------------------------------------------------+
| [ 🔍 Search authentic Sattvic Thalis, Farali items, Sweets, and Farsan...                       ] |
+---------------------------------------------------------------------------------------------------+
| ⏰ ACTIVE MEAL SLOT: LUNCH HOURS (11:30 AM - 03:30 PM) | Daily Fasting: REGULAR SATTVIC MENU      |
+---------------------------------------------------------------------------------------------------+
| CATEGORIES:                                                                                       |
| [• All Dishes ]   [ 🍱 Thalis ]   [ 🥨 Farsan / Snacks ]   [ 🚩 Farali Special ]   [ 🍧 Sweets ]  |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
| +-----------------------------------------------------------------------------------------------+ |
| | [Photo: Gujarati Thali]   Premvati Special Gujarati Thali                            [PURE VEG]| |
| |                           4 Phulka Rotli, 2 Seasonal Sabzi, Sweet Dal, Rice, Salad.  ★ 4.9(480)| |
| |                           Price: ₹180.00                                                        | |
| |                           [ - 1 + ]   [ + Customize Add-ons ]          [ ADD TO CART BUTTON ]   | |
| +-----------------------------------------------------------------------------------------------+ |
|                                                                                                   |
| +-----------------------------------------------------------------------------------------------+ |
| | [Photo: Crispy Handvo]    Special Swaminarayan Crispy Handvo                         [PURE VEG]| |
| |                           Traditional baked savory lentil cake without onion/garlic. ★ 4.8(310)| |
| |                           Price: ₹90.00                                                         | |
| |                           [ - 1 + ]                                    [ ADD TO CART BUTTON ]   | |
| +-----------------------------------------------------------------------------------------------+ |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 24
  createSubHeading('✓ Daily Special Offer Dialog & Farali Fasting Banner:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
|                                     CUSTOMER HOME VIEW OVERLAY                                    |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|           +-----------------------------------------------------------------------+               |
|           | 🚩 TODAY'S FASTING & SATTVIC CELEBRATION SPECIAL                      |               |
|           +-----------------------------------------------------------------------+               |
|           |                                                                       |               |
|           |   [ PHOTO: ROYAL MAHAPRASAD THALI & CHILLED MASALA CHAS ]             |               |
|           |                                                                       |               |
|           |   Offer Title   : Somvar Mahadev Farali Feast                         |               |
|           |   Day Highlight : FLAT 20% DISCOUNT ON ALL FARALI SPECIALS            |               |
|           |   Coupon Code   : SOMVAR20                                            |               |
|           |                                                                       |               |
|           |   Description   : Sacred Ekadashi & Somvar fasting specials prepared  |               |
|           |                   with pure cow ghee, rock salt, and peanuts.         |               |
|           |                                                                       |               |
|           |   [ APPLY COUPON CODE ]                      [ BROWSE TODAY'S MENU ]  |               |
|           +-----------------------------------------------------------------------+               |
|                                                                                                   |
| ───────────────────────────────────────────────────────────────────────────────────────────────── |
| FASTING (FARALI) BANNER COMPONENT:                                                                |
|                                                                                                   |
| +-----------------------------------------------------------------------------------------------+ |
| | 🕉️ EKADASHI FASTING ALERT: FASTING MODE IS ACTIVE FOR THIS BRANCH                            | |
| | All regular grain dishes have been suppressed. Only 100% certified Farali dishes are shown.   | |
| +-----------------------------------------------------------------------------------------------+ |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 25
  createSubHeading('✓ Customer Dish Detail & Add-on Customization Modal:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
|                                 DISH CUSTOMIZATION & ADD-ON MODAL                                 |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
| +-----------------------------------------------------------------------------------------------+ |
| | [ Photo: Premvati Special Gujarati Thali ]                                         [ Close X ]| |
| |                                                                                               | |
| | 🍱 Premvati Special Gujarati Thali                                                [PURE VEG]  | |
| | Base Price: ₹180.00 | Prep Time: ~15 mins | Rating: ★ 4.9                                     | |
| | Authentic Sattvic lunch prepared strictly without onion, garlic, or artificial spices.         | |
| | Includes 4 Phulka Rotli, 2 Seasonal Sabzi, Gujarati Dal, Rice, Farsan, and Masala Chas.       | |
| +-----------------------------------------------------------------------------------------------+ |
| |                                                                                               | |
| | CUSTOMIZE YOUR THALI WITH EXTRA ADD-ONS:                                                      | |
| |                                                                                               | |
| | [ ] Extra Pure Cow Desi Ghee on Rotlis ............................................ +₹20.00   | |
| | [ ] Additional Bowl of Sweet Gujarati Dal ......................................... +₹35.00   | |
| | [ ] Extra Surati Khaman Piece (2 pcs) ............................................. +₹25.00   | |
| | [x] Extra Chilled Masala Chas Glass ............................................... +₹30.00   | |
| | [ ] Eco-Friendly Takeaway Packaging Box ........................................... +₹15.00   | |
| |                                                                                               | |
| | SPECIAL PREPARATION INSTRUCTIONS:                                                             | |
| | [ Mild sweet dal preferred, please add green chillies separately........................... ] | |
| |                                                                                               | |
| | QUANTITY:  [ - ]   1   [ + ]                                                                  | |
| | TOTAL ITEM PRICE: ₹210.00                                            [ CONFIRM & ADD TO CART ]| |
| +-----------------------------------------------------------------------------------------------+ |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 26
  createSubHeading('✓ Customer Cart & Razorpay / UPI Checkout Sheet:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
| < Back to Menu                        MY DINING CART (2 ITEMS)                     Branch: SG Hwy |
+---------------------------------------------------------------------------------------------------+
| ORDER TYPE:    (• Dine-In Seated )      ( Takeaway Counter Pickup )                               |
| Table Number:  [ Table 4             ]  (Scan QR on Table to Auto-Fill)                           |
+---------------------------------------------------------------------------------------------------+
| ITEMS IN CART:                                                                                    |
| 1. Premvati Special Gujarati Thali ......................................... Qty: 2  =  ₹360.00    |
|    • Add-on: Extra Pure Cow Desi Ghee (2) ..................................  =   ₹40.00          |
|    • Add-on: Chilled Masala Chas (1) ........................................  =   ₹30.00          |
| 2. Crispy Swaminarayan Handvo .............................................. Qty: 1  =   ₹90.00    |
| ------------------------------------------------------------------------------------------------- |
| PROMO COUPON CODE:                                                                                |
| [ PREMVATI50               ]   [ APPLY CODE ]   &rarr; ✅ Coupon Applied! Flat ₹50.00 Saved          |
+---------------------------------------------------------------------------------------------------+
| BILL DETAILS:                                                                                     |
| Item Subtotal: ......................................................................   ₹520.00    |
| Promo Discount (PREMVATI50): ........................................................   -₹50.00    |
| Taxable Net Total: ..................................................................   ₹470.00    |
| GST (5% Combined - 2.5% CGST + 2.5% SGST): ..........................................    ₹23.50    |
| ------------------------------------------------------------------------------------------------- |
| NET PAYABLE AMOUNT: .................................................................   ₹493.50    |
+---------------------------------------------------------------------------------------------------+
| SELECT PAYMENT METHOD:                                                                            |
| [•] Instant Dynamic UPI QR (Google Pay / PhonePe / Paytm / BHIM)                                  |
| [ ] Online Payment via Razorpay (Credit/Debit Card / Net Banking)                                 |
| [ ] Pay with Cash at Cashier Billing Counter                                                      |
|                                                                                                   |
| [                                  PROCEED TO PAY ₹493.50                                      ]  |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 27
  createSubHeading('✓ Customer Live Order Status & Kitchen Progress Tracker:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
| < Return to Home                LIVE ORDER STATUS TRACKER                 Ticket: #ORD-1718290-9021|
+---------------------------------------------------------------------------------------------------+
| 🌿 Premvati - SG Highway Branch | Seated at Table 4 | Estimated Prep Time: ~12 Mins               |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|   (✓) ORDER RECEIVED AT KITCHEN                                                                   |
|    │  12:45 PM - Order confirmed and printed digitally on Chef KDS monitor.                       |
|    ▼                                                                                              |
|   (●) KITCHEN PREPARING YOUR DISHES ............................... [ Animated Chef Cooking Icon ]|
|    │  12:47 PM - Head Chef started cooking fresh Phulkas and Thali preparation.                  |
|    ▼                                                                                              |
|   ( ) READY FOR PICKUP / TABLE RUNNER ASSIGNED                                                    |
|    │  Food plated and ready at service counter.                                                   |
|    ▼                                                                                              |
|   ( ) COMPLETED & SERVED                                                                          |
|       Dishes served on Table 4. Enjoy your pure Sattvic meal!                                     |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
| SUMMARY OF ACTIVE DISHES:                                                                         |
| • 2x Premvati Special Gujarati Thali (+ Desi Ghee) ..................................   ₹400.00  |
| • 1x Chilled Masala Chas ............................................................    ₹30.00  |
| • 1x Crispy Handvo Platter ..........................................................    ₹90.00  |
| Net Amount Paid (UPI): ₹493.50 [PAID]                                                             |
+---------------------------------------------------------------------------------------------------+
| IN-PROGRESS TABLE ACTIONS:                                                                        |
| Need more hot Rotlis, Chas, or Sweets?                                                            |
| [ + APPEND EXTRA DISHES TO THIS TABLE ORDER ]                           [ 🧾 VIEW TAX INVOICE ]   |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 28
  createSubHeading('✓ Table Reservation & Smart Capacity Booking Screen:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
| < Back                                ADVANCE TABLE RESERVATION                     Branch: SG Hwy|
+---------------------------------------------------------------------------------------------------+
| GUEST & CONTACT DETAILS:                                                                          |
| Full Name     : [ Aarav Patel                             ]                                       |
| Mobile Number : [ 9876543210                              ] (SMS confirmation sent here)          |
| Email Address : [ aarav.patel@gmail.com                   ]                                       |
+---------------------------------------------------------------------------------------------------+
| RESERVATION SCHEDULE:                                                                             |
| Select Booking Date : [ 15-Nov-2026                 v ] (Calendar Picker)                         |
| Select Meal Window  : ( ) Lunch (12:00 - 02:30 PM)    (•) Dinner (07:30 - 09:30 PM)               |
| Target Time Slot    : [ 08:00 PM                    v ]                                           |
+---------------------------------------------------------------------------------------------------+
| SEATING & PARTY SIZE:                                                                             |
| Number of Guests    : [ 6 Guests                    v ]                                           |
| Seating Preference  : (•) Main Family Hall (1st Floor)  ( ) Garden View (Ground Floor)            |
| Special Requests    : [ Senior citizens in party, please allocate a table near entrance...     ] |
+---------------------------------------------------------------------------------------------------+
| SMART CAPACITY ENGINE STATUS:                                                                     |
| Matching Table Found: Table 14 (Capacity: 6 Persons) - 1st Floor Hall                             |
| Status: AVAILABLE FOR RESERVATION                                                                 |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
| [                                  CONFIRM TABLE RESERVATION                                   ]  |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 29
  createSubHeading('✓ Cashier Fast Touch POS Grid & Active Ticket Drawer:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
| 🌿 PREMVATI POS - CASHIER PORTAL | Branch: SG Highway | Cashier: Ramesh P. | [🟢 Online] [Sign Out]|
+------------------------------------+--------------------------------+-----------------------------+
| MENU CATEGORIES & TOUCH GRID       | ACTIVE WALK-IN TICKET          | TABLE OCCUPANCY MAP         |
| [All] [Thalis] [Farsan] [Farali]   | Guest Name: [Aarav Patel     ] | Floor: [1st Floor v]        |
| [🔍 Fast Item Search...          ] | Phone No:   [9876543210      ] |                             |
|                                    | Order Type: (• Dine-In) ( Take)| [T-1: FREE]  [T-2: SEATED]  |
| +--------------------------------+ | Table:      [Table 4         ] | [T-3: SEATED][T-4: ACTIVE]  |
| | Gujarati Thali         ₹180.00 | |                                | [T-5: FREE]  [T-6: FREE]    |
| | Crispy Handvo           ₹90.00 | | TICKET BREAKDOWN:              | [T-7: RESERVED]             |
| | Farali Khichdi         ₹120.00 | | 2x Gujarati Thali ... ₹360 [x] |                             |
| | Surati Khaman           ₹70.00 | |    + Extra Ghee (2) .  ₹40     | ACTIVE TABLE ACTIONS:       |
| | Moraiya Kheer           ₹80.00 | | 1x Crispy Handvo ....  ₹90 [x] | Table 4: Total ₹493.50      |
| | Masala Chas             ₹30.00 | | 1x Masala Chas ......  ₹30 [x] | Status: Food Served         |
| +--------------------------------+ | -----------------------------  | [ 1-CLICK VACATE TABLE ]    |
|                                    | Subtotal:             ₹520.00  | (Frees table occupancy)     |
| CONTROL TOGGLES:                   | Discount (PREM50):    -₹50.00  | --------------------------- |
| [ ⚡ TOGGLE FASTING (FARALI) DAY ] | Tax (5% GST):          ₹23.50  | SHIFT TOTALS:               |
| Mode: REGULAR SATTVIC ACTIVE       | TOTAL PAYABLE:        ₹493.50  | Total Orders: 48            |
| [ ⚙️ Configure Floor Tables      ] | PAYMENT MODE:                  | Cash Drawer:  ₹8,420.00     |
| [ 📊 Daily Counter Balancing     ] | [ CASH ] [ CARD ] [ UPI QR ]   | UPI Online:   ₹14,950.00    |
+------------------------------------+--------------------------------+-----------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 30
  createSubHeading('✓ Cashier Dynamic Bharat UPI QR Screen:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
|                                 DYNAMIC BHARAT UPI PAYMENT SCREEN                                 |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|           +-----------------------------------------------------------------------+               |
|           | 📱 SCAN WITH ANY UPI APP TO COMPLETE PAYMENT                          |               |
|           +-----------------------------------------------------------------------+               |
|           |                                                                       |               |
|           |   Order Number   : #ORD-1718290-9021                                  |               |
|           |   Dine-In Table  : Table 4 (1st Floor)                                |               |
|           |   Customer Name  : Aarav Patel                                        |               |
|           |                                                                       |               |
|           |   #################################################################   |               |
|           |   ##  ██████████████  ██  ████  ████  ████  ██  ██████████████  ##   |               |
|           |   ##  ██          ██  ██  ██    ██    ██    ██  ██          ██  ##   |               |
|           |   ##  ██  ██████  ██  ████████  ██████████  ██  ██  ██████  ██  ##   |               |
|           |   ##  ██  ██████  ██  ████  ██  ████  ████  ██  ██  ██████  ██  ##   |               |
|           |   ##  ██          ██  ██  ████  ██  ██  ██  ██  ██          ██  ##   |               |
|           |   ##  ██████████████  ██  ██  ██  ██  ████  ██  ██████████████  ##   |               |
|           |   ##                  ████████████████████  ██                  ##   |               |
|           |   ##  ██████████  ████  ████████  ██  ████████  ████  ████████  ##   |               |
|           |   ##  ████████████████████████████████████████████████████████  ##   |               |
|           |   #################################################################   |               |
|           |                                                                       |               |
|           |   UPI ID         : premvati.baps@upi                                  |               |
|           |   Payable Amount : ₹493.50 (Exact Bill Amount Encoded)                |               |
|           |                                                                       |               |
|           |   [ ✅ VERIFY & MARK AS PAID ]              [ ✖ CANCEL PAYMENT ]      |               |
|           +-----------------------------------------------------------------------+               |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 31
  createSubHeading('✓ Cashier Multi-Floor Table Map & 1-Click Vacate Screen:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
| 🌿 TABLE OCCUPANCY & MULTI-FLOOR MAP | Branch: SG Highway | Active Floor: [ 1st Floor Main Hall v]|
+---------------------------------------------------------------------------------------------------+
| FLOOR STATISTICS: Total Tables: 10 | Occupied: 4 | Vacant: 5 | Reserved: 1                        |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
| +--------------------+  +--------------------+  +--------------------+  +--------------------+    |
| | TABLE 1 (Cap: 4)   |  | TABLE 2 (Cap: 4)   |  | TABLE 3 (Cap: 4)   |  | TABLE 4 (Cap: 4)   |    |
| | Status: [ VACANT ] |  | Status: [ OCCUPIED]|  | Status: [ OCCUPIED]|  | Status: [ OCCUPIED]|    |
| | Ready for seating  |  | Order: #ORD-9018   |  | Order: #ORD-9020   |  | Order: #ORD-9021   |    |
| |                    |  | Food Preparing...  |  | Food Served/Dining |  | Food Served/Dining |    |
| | [ ASSIGN WALK-IN ] |  | [ VIEW TICKET ]    |  | [ 1-CLICK VACATE ] |  | [ 1-CLICK VACATE ] |    |
| +--------------------+  +--------------------+  +--------------------+  +--------------------+    |
|                                                                                                   |
| +--------------------+  +--------------------+  +--------------------+  +--------------------+    |
| | TABLE 5 (Cap: 6)   |  | TABLE 6 (Cap: 6)   |  | TABLE 7 (Cap: 6)   |  | TABLE 8 (Cap: 6)   |    |
| | Status: [ VACANT ] |  | Status: [ VACANT ] |  | Status: [ RESERVED]|  | Status: [ OCCUPIED]|    |
| | Ready for seating  |  | Ready for seating  |  | Res: Shri Hariprasad| | Order: #ORD-9024   |    |
| |                    |  |                    |  | Party: 6 Guests    |  | Kitchen Cooking... |    |
| | [ ASSIGN WALK-IN ] |  | [ ASSIGN WALK-IN ] |  | [ SEAT GUESTS ]    |  | [ VIEW TICKET ]    |    |
| +--------------------+  +--------------------+  +--------------------+  +--------------------+    |
|                                                                                                   |
| ───────────────────────────────────────────────────────────────────────────────────────────────── |
| 💡 NOTE ON 1-CLICK VACATING:                                                                      |
| When the chef marks an order as 'COMPLETED', the table remains OCCUPIED while guests are eating.  |
| Clicking the green '1-CLICK VACATE' immediately releases table occupancy on the first click.      |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 32
  createSubHeading('✓ Chef Kitchen Display System (KDS) Active FIFO Queue:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
| 👨‍🍳 KITCHEN DISPLAY SYSTEM (KDS) - PREMVATI SG HIGHWAY | Active Tickets: 3 | Heartbeat: OK [🔔 Alert]|
| [• Active Kitchen Queue (3)]   [ Completed Orders History ]   [ 86 Out-of-Stock List Manager ]    |
+---------------------------------+---------------------------------+-------------------------------+
| TICKET #ORD-101 (DINE-IN)       | TICKET #ORD-102 (TAKEAWAY)      | TICKET #ORD-103 (DINE-IN)     |
| Table 4 | Elapsed: 04:12 [GREEN]| Counter | Elapsed: 11:45 [YELL] | Table 7 | Elapsed: 18:22 [RED]|
| Placed: 12:45 PM                | Placed: 12:38 PM                | Placed: 12:31 PM (DELAYED)    |
| ------------------------------- | ------------------------------- | ----------------------------- |
| ITEMS:                          | ITEMS:                          | ITEMS:                        |
| • 2x Premvati Gujarati Thali    | • 3x Surati Khaman Platter      | • 1x Swaminarayan Khichdi     |
|    * Note: Pure Desi Ghee       | • 2x Crispy Handvo              | • 2x Farali Sabudana Vada     |
| • 1x Chilled Masala Chas        |    * Special: Green Chutney     |    * Note: Sendha Namak Only  |
| • 1x [APPENDED] Extra Rotli (4) |                                 | • 1x Moraiya Kheer            |
| ------------------------------- | ------------------------------- | ----------------------------- |
| CURRENT STATUS: PREPARING       | CURRENT STATUS: RECEIVED        | CURRENT STATUS: PREPARING     |
| [ ADVANCE: READY FOR PICKUP v ] | [ ADVANCE: START COOKING v ]    | [ ADVANCE: READY FOR PICKUP v]|
+---------------------------------+---------------------------------+-------------------------------+
|                                                                                                   |
| UNIDIRECTIONAL STATUS PROGRESSION RULE:                                                           |
| RECEIVED  ────────────>  PREPARING  ────────────>  READY_FOR_PICKUP  ────────────>  COMPLETED     |
| (Tickets progress forward only; accidental rollback is strictly blocked by the backend).          |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 33
  createSubHeading('✓ Chef KDS 86 Out-of-Stock List Manager:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
| 👨‍🍳 KDS 86 OUT-OF-STOCK LIST MANAGER | Branch: SG Highway Kitchen Station                          |
| [ Active Kitchen Queue ]        [ Completed Orders History ]        [• 86 Out-of-Stock List ]     |
+---------------------------------------------------------------------------------------------------+
| Search Branch Menu Items: [ 🔍 Type dish name to toggle stock...                                ] |
+---------------------------------------------------------------------------------------------------+
| DISH NAME                   CATEGORY        PORTIONS REMAINING     AVAILABILITY STATUS   ACTION   |
| ------------------------------------------------------------------------------------------------- |
| Premvati Gujarati Thali     Thalis          Ample Stock Available   [ 🟢 AVAILABLE    ]  [TOGGLE] |
| Crispy Swaminarayan Handvo  Farsan/Snacks   Ample Stock Available   [ 🟢 AVAILABLE    ]  [TOGGLE] |
| Surati Khaman Platter        Farsan/Snacks   Ingredients Exhausted   [ 🔴 OUT OF STOCK ]  [TOGGLE] |
| Farali Sabudana Khichdi     Farali Special  Ample Stock Available   [ 🟢 AVAILABLE    ]  [TOGGLE] |
| Moraiya Kheer                Farali Special  Milk Running Low        [ 🟢 AVAILABLE    ]  [TOGGLE] |
| Chilled Masala Chas          Beverages       Curd In Stock           [ 🟢 AVAILABLE    ]  [TOGGLE] |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
| ⚡ REAL-TIME SYNCHRONIZATION BEHAVIOR:                                                            |
| When a Chef clicks [TOGGLE] to mark an item as OUT OF STOCK:                                      |
| 1. The backend immediately emits an 'item_availability' WebSocket broadcast.                      |
| 2. The dish is instantaneously grayed out across all Customer Mobile Apps and Cashier POS.        |
| 3. Customers already seated can finish existing orders, but no new orders can be created.         |
| 4. Prevents cashier order cancellations and food waste.                                           |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 34
  createSubHeading('✓ Super Admin Consolidated Financial & Branch Overview:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
| 👑 PREMVATI CENTRAL EXECUTIVE CONSOLE | Enterprise Mode | Admin: admin@premvati.com     [Sign Out]|
| (• Overview & Financials)  ( Multi-Branch Fleet )  ( Staff Management )  ( Customer Moderation )  |
+---------------------------------------------------------------------------------------------------+
| CONSOLIDATED ENTERPRISE FINANCIALS (TODAY: 13 NOV 2026)                                           |
| +--------------------+ +--------------------+ +--------------------+ +--------------------+       |
| | GROSS SYSTEM SALES | | TOTAL ORDERS       | | TAX COLLECTED(GST) | | ACTIVE BRANCHES    |       |
| | ₹1,48,920.00       | | 412 Orders         | | ₹7,446.00          | | 5 Branches Online  |       |
| +--------------------+ +--------------------+ +--------------------+ +--------------------+       |
|                                                                                                   |
| REGIONAL BRANCH PERFORMANCE COMPARISON:                                                           |
| 1. Premvati - Ahmedabad SG Highway ..... ₹58,400.00 (162 orders) | Avg Ticket: ₹360.49            |
| 2. Premvati - BAPS Temple Complex ..... ₹42,120.00 (124 orders) | Avg Ticket: ₹339.67            |
| 3. Premvati - Vadodara Central ........ ₹26,500.00 ( 74 orders) | Avg Ticket: ₹358.10            |
| 4. Premvati - Surat Ring Road ......... ₹21,900.00 ( 52 orders) | Avg Ticket: ₹421.15            |
|                                                                                                   |
| REVENUE BY PAYMENT METHOD:                                                                        |
| • Bharat Dynamic UPI QR ........................................................... ₹98,420.00   |
| • Physical Cash at Registers ...................................................... ₹41,200.00   |
| • Razorpay Online Mobile App ......................................................  ₹9,300.00   |
|                                                                                                   |
| [ 📊 DOWNLOAD CONSOLIDATED AUDIT REPORT (PDF) ]         [ 📈 EXPORT FINANCIAL EXCEL SHEET ]       |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 35
  createSubHeading('✓ Super Admin Staff Provisioning & Customer Moderation Screen:'),
  ...createWireframeBox(`
+---------------------------------------------------------------------------------------------------+
| 👑 STAFF PROVISIONING & USER MODERATION | Premvati Central Management                             |
| ( Overview & Financials )  ( Multi-Branch Fleet )  (• Staff Management )  ( Customer Moderation ) |
+---------------------------------------------------------------------------------------------------+
| STAFF ACCOUNTS ONBOARDING & MANAGEMENT:                                  [ + Onboard New Staff ]  |
| Filter by Role: [ ALL v ]  |  Filter by Branch: [ SG Highway v ]                                  |
| ------------------------------------------------------------------------------------------------- |
| NAME          EMAIL                     ROLE     BRANCH       STATUS  ACTIONS                     |
| Ramesh Patel  cashier.sg@premvati.com   CASHIER  SG Highway   Active  [Edit] [Reset Password] [x] |
| Mukund V.     chef.sg@premvati.com      CHEF     SG Highway   Active  [Edit] [Reset Password] [x] |
| Suresh Joshi  cashier.baps@premvati.com CASHIER  BAPS Complex Active  [Edit] [Reset Password] [x] |
| Jignesh Shah  chef.baps@premvati.com    CHEF     BAPS Complex Active  [Edit] [Reset Password] [x] |
+---------------------------------------------------------------------------------------------------+
| CUSTOMER SECURITY & MODERATION SUITE:                                                             |
| Search User: [ 🔍 Search by name, phone or email...                                             ] |
| ------------------------------------------------------------------------------------------------- |
| USER NAME     PHONE       EMAIL                   LAST LOGIN      ACCOUNT STATUS   ACTION         |
| Pooja Patel   9876543210  pooja@gmail.com         Today 12:30 PM  [ Normal User ]  [ BAN USER ]   |
| Test Spammer  9123456789  spammer@fake.com        10 Nov 2026     [ BANNED USER ]  [ UNBAN USER ] |
| (Ban Reason: Malicious fake reservations and multiple uncollected counter orders).                |
+---------------------------------------------------------------------------------------------------+
`),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 36: SECTION DIVIDER - SYSTEM TESTING
  // =========================================================================
  ...dividerPage('SYSTEM TESTING'),

  // =========================================================================
  // PAGE 37: BLACK BOX TESTING METHODOLOGY
  // =========================================================================
  createHeading('Black Box Testing Methodology :-', 28, true),
  createParagraph("The primary source for this testing is the functional specification. The testing team provides input values (such as order items, dining tables, or staff credentials) and compares the system's actual response against expected outputs."),
  createBullet('Positive Testing', 'Entering valid user credentials, correct table selections, and valid meal slot times to verify smooth order processing and payment completion.'),
  createBullet('Negative Testing', 'Attempting to order outside meal slot hours, submitting duplicate table bookings, or entering invalid passwords to ensure the system gracefully displays descriptive error messages.'),
  createBullet('Boundary Value Analysis', 'Testing minimum and maximum order amounts for promotional coupon eligibility, party sizes for smart table matching (1 to 30 guests), and preparation timer thresholds.'),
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
    [8, 22, 24, 20, 18, 8]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGES 38 - 41: TEST CASES
  // =========================================================================

  // PAGE 38
  createHeading('❖ Test Case -', 28, true),
  createTable(
    ['Test Case ID', 'Module', 'Flow / Scenario', 'Steps to Execute', 'Expected Result'],
    [
      ['TC_AUTH_01', 'Authentication', 'Valid Staff Login', '1. Go to Staff Login.\n2. Enter valid Email & Password.\n3. Click Login.', 'User authenticated, JWT issued, redirected to Cashier/Chef/Admin portal.'],
      ['TC_AUTH_02', 'Authentication', 'Invalid Password (Negative)', '1. Go to Staff Login.\n2. Enter wrong password.\n3. Click Login.', 'Access denied with HTTP 401 and "Invalid email or password" alert.'],
      ['TC_AUTH_03', 'Authentication', 'Customer OTP Login', '1. Enter mobile/email.\n2. Receive 6-digit OTP.\n3. Enter OTP & click Verify.', 'Customer JWT session created; redirected to menu screen.'],
      ['TC_AUTH_04', 'Authentication', 'Banned User Block', '1. Enter credentials of banned account.\n2. Click Login.', 'Login blocked, ban reason displayed, token refused.']
    ],
    [18, 16, 22, 24, 20]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 39
  createTable(
    ['Test Case ID', 'Module', 'Flow / Scenario', 'Steps to Execute', 'Expected Result'],
    [
      ['TC_MENU_01', 'Menu Control', 'Meal Slot Time Cutoff', '1. Attempt order outside slot hours.\n2. Submit cart.', 'Order rejected with "Premvati is currently closed for this meal slot".'],
      ['TC_MENU_02', 'Menu Control', 'Daily Farali Switch', '1. Cashier toggles Farali switch ON.\n2. Inspect customer menu.', 'Regular grain items hidden; only certified Farali dishes shown.'],
      ['TC_MENU_03', 'Menu Control', '86 Out-of-Stock Toggle', '1. Chef sets dish to Unavailable.\n2. Customer adds to cart.', 'Dish disabled across all apps; order attempt rejected as out of stock.'],
      ['TC_ORDER_01', 'Ordering & POS', 'Order with Coupon', '1. Add dishes to cart.\n2. Apply "PREM50".\n3. Select Dine-In & checkout.', "Order created as 'RECEIVED', coupon discount deducted, 5% GST added."],
      ['TC_ORDER_02', 'Ordering & POS', 'In-Progress Append', '1. Open active table order.\n2. Add extra items.\n3. Click Append.', 'Existing order updated; appended ticket dispatched to KDS.']
    ],
    [18, 16, 22, 24, 20]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 40
  createTable(
    ['Test Case ID', 'Module', 'Flow / Scenario', 'Steps to Execute', 'Expected Result'],
    [
      ['TC_KDS_01', 'Kitchen (KDS)', 'FIFO Queue Ordering', '1. Place 3 successive orders.\n2. Check Chef KDS screen.', 'Orders appear in exact chronological sequence with elapsed timers.'],
      ['TC_KDS_02', 'Kitchen (KDS)', 'Unidirectional State Shift', '1. Advance: Received -> Prep -> Ready -> Complete.', 'Status transitions smoothly; customer mobile reflects cooking progress live.'],
      ['TC_KDS_03', 'Kitchen (KDS)', 'Reverse Rollback Block', "1. Attempt to move 'READY' back to 'PREPARING'.", "Backend rejects transition with HTTP 400 'Invalid status progression'."],
      ['TC_TABLE_01', 'Table & Floor', 'Chef Complete Keeps Seat', '1. Chef marks order COMPLETED.\n2. Check table map.', 'Table correctly remains OCCUPIED while guests are eating.'],
      ['TC_TABLE_02', 'Table & Floor', '1-Click Vacate Table', '1. Customer departs table.\n2. Cashier clicks Vacate Table.', 'Table freed to VACANT status immediately on first click.']
    ],
    [18, 16, 22, 24, 20]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // PAGE 41
  createTable(
    ['Test Case ID', 'Module', 'Flow / Scenario', 'Steps to Execute', 'Expected Result'],
    [
      ['TC_PAY_01', 'Payment', 'Bharat Dynamic UPI QR', '1. Choose UPI at checkout.\n2. Verify generated QR code.', 'Generates scannable QR with exact order total in standard UPI format.'],
      ['TC_PAY_02', 'Payment', 'Razorpay Verification', '1. Select Razorpay.\n2. Complete transaction.', "Server verifies HMAC SHA-256 signature; marks order as 'PAID'."],
      ['TC_ADM_01', 'Super Admin', 'Branch Deletion Block', '1. Admin attempts to delete branch.', 'Operation blocked with HTTP 403 to preserve audit history.'],
      ['TC_ADM_02', 'Super Admin', 'Direct Menu Edit Block', '1. Admin attempts to create/delete dish.', 'Blocked with HTTP 403, preserving branch-level culinary autonomy.'],
      ['TC_ADM_03', 'Super Admin', 'Counter Balancing Audit', '1. Open shift closing report.\n2. Reconcile cash vs UPI.', 'Calculates variance accurately and confirms balanced drawer status.']
    ],
    [18, 16, 22, 24, 20]
  ),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 42: SECTION DIVIDER - FUTURE ENHANCEMENT
  // =========================================================================
  ...dividerPage('FUTURE ENHANCEMENT'),

  // =========================================================================
  // PAGE 43: FUTURE ENHANCEMENT CONTENT
  // =========================================================================
  createHeading('❖ Future Enhancement: -', 28, true),
  createBullet('Real Payment Gateway Integration', 'Instead of just showing a QR code, the system will allow customers to pay directly using credit cards or banking apps like a real shopping website.'),
  createBullet('Mobile App (Android/iOS)', 'Building a dedicated native app so users can book tables and order food directly from their phones with one click.'),
  createBullet('Automatic WhatsApp Notifications', "The system will send a message to the customer's phone the moment an order or table booking is confirmed or ready."),
  createBullet('360° View of Restaurant & Tables', 'Adding a feature where customers can "walk through" the dining hall virtually to see seating areas before booking.'),
  createBullet('Smart Demand Forecasting & Pricing', 'Machine learning models predicting required raw ingredients for festival fasting days and offering automated discounts during quiet hours.'),
  createBullet('Multi-Language Support', 'Making the app available in Gujarati, Hindi, and English so all devotees can easily understand and order food.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 44: SECTION DIVIDER - REFERENCES
  // =========================================================================
  ...dividerPage('REFERENCES'),

  // =========================================================================
  // PAGE 45: REFERENCES CONTENT
  // =========================================================================
  createSubHeading('1. Core Technologies & Official Documentation: -'),
  createBullet('MDN Web Docs', 'Used for front-end structure and responsive styling: https://developer.mozilla.org/'),
  createBullet('Flutter Documentation', 'Official cross-platform UI toolkit reference: https://docs.flutter.dev/'),
  createBullet('Node.js & Express.js', 'Server runtime & RESTful API framework: https://nodejs.org/ & https://expressjs.com/'),
  createBullet('Socket.io Specification', 'Full-duplex WebSocket real-time protocol: https://socket.io/docs/v4/'),
  createBullet('MongoDB Manual', 'NoSQL database and geospatial query documentation: https://www.mongodb.com/docs/manual/'),
  createBullet('Visual Studio Code', 'Primary development IDE: https://code.visualstudio.com/'),
  createSubHeading('2. UI Frameworks & Libraries:-'),
  createBullet('Google Fonts (Outfit)', 'Modern academic and application typography.'),
  createBullet('NPCI Bharat UPI Specifications', 'National Payments Corporation of India dynamic payment QR standards.'),
  new Paragraph({ children: [new PageBreak()] }),

  // =========================================================================
  // PAGE 46: REPORTING SHEET
  // =========================================================================
  createHeading('❖ Reporting Sheet :', 28, true),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new TextRun({ text: 'Smt. Chandaben Mohanbhai Patel Institute of Computer Applications\n', bold: true, size: 22 }),
      new TextRun({ text: 'Project Guide Reporting Sheet\n', bold: true, size: 24 }),
      new TextRun({ text: 'BCA / MCA / B.Sc.IT', size: 20 })
    ]
  }),
  new Paragraph({ spacing: { before: 100 } }),
  createTable(
    ['Student(s) Id and Names', 'Project Title'],
    [
      ["STUDENTID – Student's Full Name\nPARTNERID – Team Partner Name", 'Premvati - Multi-Branch Restaurant & Food Ordering System']
    ],
    [40, 60]
  ),
  new Paragraph({ spacing: { before: 120 } }),
  createTable(
    ['Sr. No.', 'Date', 'Discussion Topic', 'Suggestions', 'Signature of Student(s)'],
    [
      ['1', '17/12/25', 'Topic Discussion', 'Refine multi-branch scope and role permissions', '✓ Signed'],
      ['2', '06/01/26', 'System Study', 'Define Farali switch and meal slot rules', '✓ Signed'],
      ['3', '06/02/26', 'System Design', 'Complete Class and Use Case diagrams', '✓ Signed'],
      ['4', '13/02/26', 'Data Dictionary', 'Finalize MongoDB schemas and indexes', '✓ Signed'],
      ['5', '06/03/26', 'Screen Layouts', 'Wireframe KDS FIFO and Cashier POS', '✓ Signed'],
      ['6', '18/03/26', 'Documentation', 'Format documentation as per faculty template', '✓ Signed'],
      ['7', '25/03/26', 'Presentation', 'Verify end-to-end multi-device live demo', '✓ Signed'],
      ['8', '08/04/26', 'Documentation', 'Verify final test cases and bind report', '✓ Signed']
    ],
    [8, 14, 28, 34, 16]
  ),
  new Paragraph({ spacing: { before: 400 } }),
  new Paragraph({
    alignment: AlignmentType.LEFT,
    children: [
      new TextRun({ text: 'Project Guide Name: Internal Guide Name\t\t\t\t\t\tSign: ___________________', bold: true, size: 20 })
    ]
  })
];

// Build Document Instance with Headers & Footers
const doc = new Document({
  sections: [
    {
      properties: {
        page: {
          margin: { top: 720, bottom: 720, left: 1000, right: 1000 }
        }
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: 'Premvati Restaurant & Management System',
                  color: COLOR_RED,
                  font: FONT_PRIMARY,
                  bold: true,
                  size: 19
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
              alignment: AlignmentType.LEFT,
              children: [
                new TextRun({
                  text: "Student's Full Name (STUDENTID)",
                  font: FONT_PRIMARY,
                  size: 18,
                  color: '333333'
                }),
                new TextRun({
                  text: '\t\t\t\t\t\t\t\t\tPage ',
                  font: FONT_PRIMARY,
                  size: 18,
                  color: '333333'
                }),
                new TextRun({
                  children: [PageNumber.CURRENT],
                  font: FONT_PRIMARY,
                  size: 18,
                  color: '333333'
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

// Pack to buffer and write to disk
Packer.toBuffer(doc).then(buffer => {
  let finalPath = docxPath;
  try {
    fs.writeFileSync(docxPath, buffer);
  } catch (err) {
    console.warn(`Original file is currently open in Word (${err.message}). Saving as updated file...`);
    finalPath = path.join(__dirname, 'PREMVATI_ACADEMIC_PROJECT_DOCUMENTATION_UPDATED.docx');
    fs.writeFileSync(finalPath, buffer);
  }
  const stats = fs.statSync(finalPath);
  console.log(`🎉 SUCCESS! Microsoft Word (.docx) file generated at: ${finalPath} (${stats.size} bytes)`);
}).catch(err => {
  console.error('❌ Error generating Word document:', err);
});
