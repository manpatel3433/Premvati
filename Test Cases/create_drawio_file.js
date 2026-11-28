const fs = require('fs');
const path = require('path');

const drawioFilePath = path.join(__dirname, 'PREMVATI_USE_CASE_DIAGRAM.drawio');

// Construct full Draw.io XML
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" modified="2026-11-14T09:20:00.000Z" agent="5.0" version="21.0.0" type="device">
  <diagram id="premvati_use_case" name="Premvati Use Case Diagram">
    <mxGraphModel dx="1400" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1500" pageHeight="1200" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />

        <!-- SYSTEM BOUNDARY -->
        <mxCell id="boundary" value="Premvati Multi-Branch Restaurant Management System" style="swimlane;whiteSpace=wrap;html=1;startSize=35;fontSize=15;fontStyle=1;fillColor=#FFFFFF;strokeColor=#000000;strokeWidth=2;collapsible=0;" vertex="1" parent="1">
          <mxGeometry x="250" y="40" width="700" height="1060" as="geometry" />
        </mxCell>

        <!-- ==================== ACTORS ==================== -->
        <!-- 1. Customer (Left, Stick Figure) -->
        <mxCell id="actor_customer" value="Customer&#xa;(Dine-in / Mobile)" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontStyle=1;fontSize=12;" vertex="1" parent="1">
          <mxGeometry x="80" y="240" width="45" height="90" as="geometry" />
        </mxCell>

        <!-- 2. Cashier (Left, Stick Figure) -->
        <mxCell id="actor_cashier" value="Cashier&#xa;(POS Operator)" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontStyle=1;fontSize=12;" vertex="1" parent="1">
          <mxGeometry x="80" y="680" width="45" height="90" as="geometry" />
        </mxCell>

        <!-- 3. Chef (Right, Stick Figure) -->
        <mxCell id="actor_chef" value="Chef&#xa;(Kitchen Staff)" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontStyle=1;fontSize=12;" vertex="1" parent="1">
          <mxGeometry x="1070" y="220" width="45" height="90" as="geometry" />
        </mxCell>

        <!-- 4. Super Admin (Right, Stick Figure) -->
        <mxCell id="actor_admin" value="Super Admin&#xa;(Management)" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontStyle=1;fontSize=12;" vertex="1" parent="1">
          <mxGeometry x="1070" y="620" width="45" height="90" as="geometry" />
        </mxCell>

        <!-- 5. Payment Gateway (Right, Stick Figure / System Actor) -->
        <mxCell id="actor_gateway" value="Payment Gateway&#xa;(Bharat UPI / Card)" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontStyle=1;fontSize=12;" vertex="1" parent="1">
          <mxGeometry x="1070" y="930" width="45" height="90" as="geometry" />
        </mxCell>

        <!-- ==================== USE CASES (OVALS) ==================== -->
        <!-- Registration & Login -->
        <mxCell id="uc_reg" value="Register &amp; Verify OTP" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="60" y="60" width="160" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_login" value="Login to Account" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="270" y="60" width="160" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_auth" value="Verify Credentials / OTP" style="ellipse;whiteSpace=wrap;html=1;fontSize=11;strokeColor=#64748B;strokeWidth=1.2;fillColor=#F8FAFC;" vertex="1" parent="boundary">
          <mxGeometry x="480" y="60" width="160" height="50" as="geometry" />
        </mxCell>

        <!-- Customer Operations -->
        <mxCell id="uc_browse" value="Browse Sattvic &amp; Farali Menu" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="60" y="150" width="180" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_order" value="Place Food Order&#xa;(Dine-in / Takeaway)" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="60" y="240" width="180" height="55" as="geometry" />
        </mxCell>

        <mxCell id="uc_mealslot" value="Verify Active Meal Slot Hours" style="ellipse;whiteSpace=wrap;html=1;fontSize=11;strokeColor=#64748B;strokeWidth=1.2;fillColor=#F8FAFC;" vertex="1" parent="boundary">
          <mxGeometry x="290" y="160" width="180" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_append" value="Append Dishes to Table Order" style="ellipse;whiteSpace=wrap;html=1;fontSize=11;strokeColor=#64748B;strokeWidth=1.2;fillColor=#F8FAFC;" vertex="1" parent="boundary">
          <mxGeometry x="290" y="240" width="180" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_track" value="Track Live Order Status on KDS" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="60" y="330" width="190" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_table" value="Book Dining Table" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="60" y="415" width="170" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_review" value="Post Dish Review &amp; Rating" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="60" y="500" width="170" height="50" as="geometry" />
        </mxCell>

        <!-- Cashier Operations -->
        <mxCell id="uc_walkin" value="Punch Walk-In POS Order" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="60" y="600" width="180" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_vacate" value="1-Click Vacate Dining Table" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="60" y="685" width="180" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_farali" value="Toggle Daily Fasting Switch" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="260" y="650" width="180" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_shift" value="Reconcile Cash &amp; Shift Balance" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="60" y="770" width="190" height="50" as="geometry" />
        </mxCell>

        <!-- Payment & Discounts -->
        <mxCell id="uc_pay" value="Process Dynamic Bharat UPI / Cash" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="270" y="325" width="200" height="55" as="geometry" />
        </mxCell>

        <mxCell id="uc_coupon" value="Apply Promotional Coupon" style="ellipse;whiteSpace=wrap;html=1;fontSize=11;strokeColor=#64748B;strokeWidth=1.2;fillColor=#F8FAFC;" vertex="1" parent="boundary">
          <mxGeometry x="285" y="415" width="170" height="50" as="geometry" />
        </mxCell>

        <!-- Chef & Kitchen Operations -->
        <mxCell id="uc_kds" value="Monitor FIFO Kitchen Ticket Queue" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="460" y="240" width="210" height="55" as="geometry" />
        </mxCell>

        <mxCell id="uc_status" value="Advance Order Preparation Stage" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="460" y="330" width="210" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_86" value="Manage 86 Out-of-Stock List" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="460" y="420" width="200" height="50" as="geometry" />
        </mxCell>

        <!-- Super Admin Operations -->
        <mxCell id="uc_branch" value="Manage Multi-Branch Outlets" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="470" y="590" width="190" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_staff" value="Provision Staff Accounts" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="470" y="670" width="190" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_ban" value="Moderate &amp; Suspend Abusive Users" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="470" y="750" width="200" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_reports" value="Generate Sales &amp; 5% GST Reports" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="470" y="830" width="200" height="50" as="geometry" />
        </mxCell>

        <mxCell id="uc_logout" value="Logout from Session" style="ellipse;whiteSpace=wrap;html=1;fontSize=12;fontStyle=1;strokeColor=#000000;strokeWidth=1.5;fillColor=#FFFFFF;" vertex="1" parent="boundary">
          <mxGeometry x="270" y="930" width="160" height="50" as="geometry" />
        </mxCell>

        <!-- ==================== ASSOCIATIONS (SOLID LINES) ==================== -->
        <!-- Customer -> Use Cases -->
        <mxCell id="e_cust_reg" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_reg">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cust_login" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_login">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cust_browse" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_browse">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cust_order" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_order">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cust_track" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_track">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cust_table" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_table">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cust_review" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_review">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cust_logout" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_customer" target="uc_logout">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Cashier -> Use Cases -->
        <mxCell id="e_cash_login" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_login">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cash_walkin" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_walkin">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cash_vacate" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_vacate">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cash_farali" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_farali">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cash_shift" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_shift">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_cash_logout" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_cashier" target="uc_logout">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Chef -> Use Cases -->
        <mxCell id="e_chef_login" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_chef" target="uc_login">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_chef_kds" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_chef" target="uc_kds">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_chef_status" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_chef" target="uc_status">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_chef_86" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_chef" target="uc_86">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_chef_logout" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_chef" target="uc_logout">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Admin -> Use Cases -->
        <mxCell id="e_adm_login" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_login">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_adm_farali" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_farali">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_adm_branch" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_branch">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_adm_staff" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_staff">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_adm_ban" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_ban">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_adm_reports" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_reports">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_adm_logout" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_admin" target="uc_logout">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Gateway -> Pay -->
        <mxCell id="e_gate_pay" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#000000;strokeWidth=1.5;" edge="1" parent="1" source="actor_gateway" target="uc_pay">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- ==================== <<include>> & <<extend>> ==================== -->
        <!-- Reg include Auth -->
        <mxCell id="inc_reg_auth" value="&amp;lt;&amp;lt;include&amp;gt;&amp;gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;" edge="1" parent="1" source="uc_reg" target="uc_auth">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Login include Auth -->
        <mxCell id="inc_login_auth" value="&amp;lt;&amp;lt;include&amp;gt;&amp;gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;" edge="1" parent="1" source="uc_login" target="uc_auth">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Order include MealSlot -->
        <mxCell id="inc_ord_slot" value="&amp;lt;&amp;lt;include&amp;gt;&amp;gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;" edge="1" parent="1" source="uc_order" target="uc_mealslot">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Order include Pay -->
        <mxCell id="inc_ord_pay" value="&amp;lt;&amp;lt;include&amp;gt;&amp;gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;" edge="1" parent="1" source="uc_order" target="uc_pay">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Walkin include Pay -->
        <mxCell id="inc_walk_pay" value="&amp;lt;&amp;lt;include&amp;gt;&amp;gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;" edge="1" parent="1" source="uc_walkin" target="uc_pay">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Coupon extend Pay -->
        <mxCell id="ext_coupon_pay" value="&amp;lt;&amp;lt;extend&amp;gt;&amp;gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;" edge="1" parent="1" source="uc_coupon" target="uc_pay">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Append extend Order -->
        <mxCell id="ext_append_ord" value="&amp;lt;&amp;lt;extend&amp;gt;&amp;gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;" edge="1" parent="1" source="uc_append" target="uc_order">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- 86 extend KDS -->
        <mxCell id="ext_86_kds" value="&amp;lt;&amp;lt;extend&amp;gt;&amp;gt;" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;dashed=1;endArrow=open;endFill=0;strokeColor=#475569;" edge="1" parent="1" source="uc_86" target="uc_kds">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- ==================== LEGEND BOX ==================== -->
        <mxCell id="legend_box" value="Draw.io UML Legend" style="swimlane;whiteSpace=wrap;html=1;startSize=25;fontSize=11;fontStyle=1;fillColor=#FFFFFF;strokeColor=#64748B;strokeWidth=1;collapsible=0;" vertex="1" parent="1">
          <mxGeometry x="60" y="930" width="160" height="170" as="geometry" />
        </mxCell>
        <mxCell id="leg_actor" value="Actor" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontSize=10;" vertex="1" parent="legend_box">
          <mxGeometry x="15" y="35" width="20" height="40" as="geometry" />
        </mxCell>
        <mxCell id="leg_uc" value="Use Case" style="ellipse;whiteSpace=wrap;html=1;fontSize=10;fontStyle=1;strokeColor=#000000;fillColor=#FFFFFF;" vertex="1" parent="legend_box">
          <mxGeometry x="60" y="35" width="85" height="30" as="geometry" />
        </mxCell>
        <mxCell id="leg_edge1" value="Association" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;whiteSpace=wrap;rounded=0;fontSize=10;" vertex="1" parent="legend_box">
          <mxGeometry x="15" y="85" width="130" height="20" as="geometry" />
        </mxCell>
        <mxCell id="leg_edge2" value="- - -&gt; &amp;lt;&amp;lt;include&amp;gt;&amp;gt;" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;whiteSpace=wrap;rounded=0;fontSize=10;" vertex="1" parent="legend_box">
          <mxGeometry x="15" y="110" width="130" height="20" as="geometry" />
        </mxCell>
        <mxCell id="leg_edge3" value="- - -&gt; &amp;lt;&amp;lt;extend&amp;gt;&amp;gt;" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;whiteSpace=wrap;rounded=0;fontSize=10;" vertex="1" parent="legend_box">
          <mxGeometry x="15" y="135" width="130" height="20" as="geometry" />
        </mxCell>

      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`;

fs.writeFileSync(drawioFilePath, xml, 'utf8');
console.log('Successfully generated PREMVATI_USE_CASE_DIAGRAM.drawio (' + fs.statSync(drawioFilePath).size + ' bytes)');
