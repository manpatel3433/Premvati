const fs = require('fs');
const path = require('path');

const scriptPath = path.join(__dirname, 'generate_perfect_report.js');
let content = fs.readFileSync(scriptPath, 'utf8');

const startMarker = '    <!-- PAGE 12: CLASS DIAGRAM                                                -->';
const endMarker = '    <!-- PAGE 18: SECTION DIVIDER - SYSTEM DESIGN';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.error('Markers not found!');
  process.exit(1);
}

const newHtml = `    <!-- PAGE 12: CLASS DIAGRAM                                                -->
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

`;

content = content.substring(0, startIndex) + newHtml + content.substring(endIndex);
fs.writeFileSync(scriptPath, content, 'utf8');
console.log('Successfully updated generate_perfect_report.js with image diagrams!');

