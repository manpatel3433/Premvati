const fs = require('fs');
const path = require('path');

const drawioFilePath = path.join(__dirname, 'PREMVATI_USE_CASE_DIAGRAM.drawio');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" modified="2026-11-14T11:45:00.000Z" agent="5.0" version="21.0.0" type="device">
  <diagram id="premvati_usecase_exact" name="Premvati Use Case Diagram">
    <mxGraphModel dx="1400" dy="1600" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1300" pageHeight="1550" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />

        <!-- Title Badge -->
        <mxCell id="badge" value="Use Case Diagram" style="shape=note;whiteSpace=wrap;html=1;size=14;verticalAlign=middle;align=center;fontStyle=1;fontSize=12;fillColor=#F8FAFC;strokeColor=#000000;strokeWidth=1.5;" vertex="1" parent="1">
          <mxGeometry x="30" y="25" width="120" height="30" as="geometry" />
        </mxCell>

        <!-- SYSTEM BOUNDARY -->
        <mxCell id="boundary" value="Premvati Multi-Branch Restaurant Management System" style="swimlane;whiteSpace=wrap;html=1;startSize=35;fontSize=15;fontStyle=1;fillColor=#FFFFFF;strokeColor=#000000;strokeWidth=2;collapsible=0;" vertex="1" parent="1">
          <mxGeometry x="240" y="40" width="760" height="1370" as="geometry" />
        </mxCell>

        <!-- ==================== ACTORS (STICK FIGURES) ==================== -->
        <!-- Customer -->
        <mxCell id="actor_customer" value="Customer&#xa;(Dine-in / Mobile)" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontStyle=1;fontSize=13;strokeWidth=1.8;strokeColor=#000000;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="80" y="270" width="45" height="90" as="geometry" />
        </mxCell>

        <!-- Cashier -->
        <mxCell id="actor_cashier" value="Cashier&#xa;(POS Operator)" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontStyle=1;fontSize=13;strokeWidth=1.8;strokeColor=#000000;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="80" y="900" width="45" height="90" as="geometry" />
        </mxCell>

        <!-- Chef -->
        <mxCell id="actor_chef" value="Chef&#xa;(Kitchen Staff)" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontStyle=1;fontSize=13;strokeWidth=1.8;strokeColor=#000000;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="1080" y="240" width="45" height="90" as="geometry" />
        </mxCell>

        <!-- Super Admin -->
        <mxCell id="actor_admin" value="Super Admin&#xa;(Executive / Admin)" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontStyle=1;fontSize=13;strokeWidth=1.8;strokeColor=#000000;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="1080" y="720" width="45" height="90" as="geometry" />
        </mxCell>

        <!-- Payment Gateway -->
        <mxCell id="actor_gateway" value="Payment Gateway&#xa;(Bharat UPI / Switch)" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontStyle=1;fontSize=13;strokeWidth=1.8;strokeColor=#000000;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="1080" y="1150" width="45" height="90" as="geometry" />
        </mxCell>

        <!-- ==================== USE CASES (OVALS) ==================== -->
        <!-- Center Top: Verify OTP / Auth (Dashed) -->
        <mxCell id="uc_auth" value="Verify OTP / Auth" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;dashed=1;fillColor=#F8FAFC;" vertex="1" parent="1">
          <mxGeometry x="535" y="75" width="170" height="42" as="geometry" />
        </mxCell>

        <!-- Center Top: Login to System -->
        <mxCell id="uc_login" value="Login to System" style="ellipse;whiteSpace=wrap;html=1;fontSize=13;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="530" y="145" width="180" height="46" as="geometry" />
        </mxCell>

        <!-- LEFT COLUMN: Customer & Cashier Use Cases -->
        <mxCell id="uc_reg" value="Registration&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Mobile OTP Verify&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="280" y="130" width="190" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_browse" value="Browse Food Menu&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Sattvic &amp;amp; Farali Catalog&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="280" y="210" width="195" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_order" value="Place Food Order&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Dine-In / Takeaway&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="280" y="290" width="195" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_track" value="Track Order Status&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Live KDS Token Display&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="280" y="375" width="195" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_table" value="Book Dining Table&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Select Slot &amp;amp; Guests&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="280" y="460" width="190" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_review" value="Post Review &amp;amp; Rating&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Dish Quality Feedback&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="280" y="545" width="190" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_pos" value="Punch POS Order&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Counter Walk-In Billing&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="280" y="670" width="195" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_vacate" value="1-Click Vacate Table&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Real-Time Table Free&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="280" y="755" width="195" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_farali" value="Toggle Fasting Switch&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Farali Quick Filter&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="280" y="840" width="195" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_shift" value="Reconcile Shift Cash&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Daily Register Balance&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="280" y="925" width="195" height="48" as="geometry" />
        </mxCell>

        <!-- RIGHT COLUMN: Chef & Admin Use Cases -->
        <mxCell id="uc_kds" value="Monitor Kitchen Queue&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;FIFO Order Tickets&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="760" y="170" width="205" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_prep" value="Update Prep Stage&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Preparing → Ready&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="760" y="250" width="205" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_86" value="Manage 86 Items&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Out-of-Stock Switch&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="760" y="330" width="205" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_branch" value="Manage Branches&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Outlet Slots &amp;amp; Timings&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="760" y="445" width="205" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_staff" value="Staff Provisioning&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Cashier &amp;amp; Chef Accounts&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="760" y="525" width="205" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_ban" value="Moderate &amp;amp; Ban Users&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Security &amp;amp; Blacklisting&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="760" y="605" width="205" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_reports" value="Generate Sales Reports&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;5% GST &amp;amp; Audit Exports&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="760" y="685" width="205" height="48" as="geometry" />
        </mxCell>

        <mxCell id="uc_menu" value="Manage Menu &amp;amp; Pricing&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Dish Master &amp;amp; Farali&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="760" y="765" width="205" height="48" as="geometry" />
        </mxCell>

        <!-- Center Bottom: Payment, Coupon & Logout -->
        <mxCell id="uc_pay" value="Process Payment&#xa;&lt;font color=&quot;#4b5563&quot; size=&quot;10&quot;&gt;Dynamic UPI QR / Cash&lt;/font&gt;" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="515" y="1055" width="210" height="52" as="geometry" />
        </mxCell>

        <mxCell id="uc_coupon" value="Apply Coupon" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;dashed=1;fillColor=#F8FAFC;" vertex="1" parent="1">
          <mxGeometry x="535" y="1145" width="170" height="44" as="geometry" />
        </mxCell>

        <mxCell id="uc_logout" value="Logout from System" style="ellipse;whiteSpace=wrap;html=1;fontSize=13;fontStyle=1;strokeColor=#000000;strokeWidth=1.8;fillColor=#FFFFFF;" vertex="1" parent="1">
          <mxGeometry x="525" y="1235" width="190" height="46" as="geometry" />
        </mxCell>

        <!-- ==================== ASSOCIATIONS (SOLID ARROWS) ==================== -->
        <!-- Customer Connections -->
        <mxCell id="e_c_reg" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_reg" />
        <mxCell id="e_c_login" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_login" />
        <mxCell id="e_c_browse" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_browse" />
        <mxCell id="e_c_order" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_order" />
        <mxCell id="e_c_track" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_track" />
        <mxCell id="e_c_table" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_table" />
        <mxCell id="e_c_review" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_review" />
        <mxCell id="e_c_logout" style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_logout">
          <Array as="points">
            <mxPoint x="180" y="360" />
            <mxPoint x="180" y="1258" />
          </Array>
        </mxCell>

        <!-- Cashier Connections -->
        <mxCell id="e_k_login" style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_login">
          <Array as="points">
            <mxPoint x="195" y="930" />
            <mxPoint x="195" y="168" />
          </Array>
        </mxCell>
        <mxCell id="e_k_pos" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_pos" />
        <mxCell id="e_k_vacate" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_vacate" />
        <mxCell id="e_k_farali" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_farali" />
        <mxCell id="e_k_shift" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_shift" />
        <mxCell id="e_k_logout" style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_logout">
          <Array as="points">
            <mxPoint x="180" y="980" />
            <mxPoint x="180" y="1258" />
          </Array>
        </mxCell>

        <!-- Chef Connections -->
        <mxCell id="e_ch_login" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_chef" target="uc_login" />
        <mxCell id="e_ch_kds" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_chef" target="uc_kds" />
        <mxCell id="e_ch_prep" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_chef" target="uc_prep" />
        <mxCell id="e_ch_86" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_chef" target="uc_86" />
        <mxCell id="e_ch_logout" style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_chef" target="uc_logout">
          <Array as="points">
            <mxPoint x="1050" y="320" />
            <mxPoint x="1050" y="1258" />
          </Array>
        </mxCell>

        <!-- Super Admin Connections -->
        <mxCell id="e_a_login" style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_login">
          <Array as="points">
            <mxPoint x="1040" y="740" />
            <mxPoint x="1040" y="160" />
          </Array>
        </mxCell>
        <mxCell id="e_a_branch" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_branch" />
        <mxCell id="e_a_staff" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_staff" />
        <mxCell id="e_a_ban" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_ban" />
        <mxCell id="e_a_reports" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_reports" />
        <mxCell id="e_a_menu" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_menu" />
        <mxCell id="e_a_logout" style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_logout">
          <Array as="points">
            <mxPoint x="1040" y="800" />
            <mxPoint x="1040" y="1258" />
          </Array>
        </mxCell>

        <!-- Payment Gateway Connection -->
        <mxCell id="e_gateway" style="edgeStyle=straight;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_gateway" target="uc_pay" />

        <!-- ==================== INCLUDES & EXTENDS (DASHED ARROWS) ==================== -->
        <mxCell id="rel_reg_auth" value="&amp;lt;&amp;lt;include&amp;gt;&amp;gt;" style="edgeStyle=straight;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;strokeWidth=1.4;fontSize=10;fontStyle=1;" edge="1" parent="1" source="uc_reg" target="uc_auth" />
        <mxCell id="rel_login_auth" value="&amp;lt;&amp;lt;include&amp;gt;&amp;gt;" style="edgeStyle=straight;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;strokeWidth=1.4;fontSize=10;fontStyle=1;" edge="1" parent="1" source="uc_login" target="uc_auth" />
        <mxCell id="rel_order_pay" value="&amp;lt;&amp;lt;include&amp;gt;&amp;gt;" style="edgeStyle=straight;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;strokeWidth=1.4;fontSize=10;fontStyle=1;" edge="1" parent="1" source="uc_order" target="uc_pay" />
        <mxCell id="rel_pos_pay" value="&amp;lt;&amp;lt;include&amp;gt;&amp;gt;" style="edgeStyle=straight;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;strokeWidth=1.4;fontSize=10;fontStyle=1;" edge="1" parent="1" source="uc_pos" target="uc_pay" />
        <mxCell id="rel_coupon_pay" value="&amp;lt;&amp;lt;extend&amp;gt;&amp;gt;" style="edgeStyle=straight;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;strokeWidth=1.4;fontSize=10;fontStyle=1;" edge="1" parent="1" source="uc_coupon" target="uc_pay" />

        <!-- ==================== LEGEND BOX ==================== -->
        <mxCell id="legend_box" value="Legend" style="swimlane;whiteSpace=wrap;html=1;startSize=26;fontSize=12;fontStyle=1;fillColor=#FFFFFF;strokeColor=#000000;strokeWidth=1.4;collapsible=0;" vertex="1" parent="1">
          <mxGeometry x="30" y="1120" width="160" height="180" as="geometry" />
        </mxCell>
        <mxCell id="leg_actor" value="" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;strokeColor=#000000;strokeWidth=1.2;" vertex="1" parent="legend_box">
          <mxGeometry x="20" y="38" width="16" height="32" as="geometry" />
        </mxCell>
        <mxCell id="leg_actor_lbl" value="Actor (Role)" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;fontSize=11;" vertex="1" parent="legend_box">
          <mxGeometry x="50" y="44" width="90" height="20" as="geometry" />
        </mxCell>
        <mxCell id="leg_uc" value="" style="ellipse;whiteSpace=wrap;html=1;strokeColor=#000000;strokeWidth=1.2;fillColor=#FFFFFF;" vertex="1" parent="legend_box">
          <mxGeometry x="15" y="80" width="26" height="15" as="geometry" />
        </mxCell>
        <mxCell id="leg_uc_lbl" value="Use Case" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;fontSize=11;" vertex="1" parent="legend_box">
          <mxGeometry x="50" y="78" width="90" height="20" as="geometry" />
        </mxCell>
        <mxCell id="leg_arr" value="" style="endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=1.4;html=1;" edge="1" parent="legend_box">
          <mxGeometry width="50" height="50" relative="1" as="geometry">
            <mxPoint x="12" y="116" />
            <mxPoint x="42" y="116" />
          </mxGeometry>
        </mxCell>
        <mxCell id="leg_arr_lbl" value="Association" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;fontSize=11;" vertex="1" parent="legend_box">
          <mxGeometry x="50" y="106" width="90" height="20" as="geometry" />
        </mxCell>
        <mxCell id="leg_inc" value="" style="endArrow=open;endFill=0;strokeColor=#475569;strokeWidth=1.4;dashed=1;html=1;" edge="1" parent="legend_box">
          <mxGeometry width="50" height="50" relative="1" as="geometry">
            <mxPoint x="12" y="148" />
            <mxPoint x="42" y="148" />
          </mxGeometry>
        </mxCell>
        <mxCell id="leg_inc_lbl" value="&amp;lt;&amp;lt;include&amp;gt;&amp;gt; / &amp;lt;&amp;lt;extend&amp;gt;&amp;gt;" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;fontSize=10;" vertex="1" parent="legend_box">
          <mxGeometry x="50" y="138" width="105" height="20" as="geometry" />
        </mxCell>

      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`;

fs.writeFileSync(drawioFilePath, xml, 'utf8');
console.log('Successfully written exact PREMVATI_USE_CASE_DIAGRAM.drawio (' + fs.statSync(drawioFilePath).size + ' bytes)');
