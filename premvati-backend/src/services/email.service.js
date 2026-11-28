const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this._initTransporter();
  }

  _initTransporter() {
    const service = process.env.SMTP_SERVICE;
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = parseInt(process.env.SMTP_PORT || '465', 10);
    const user = process.env.SMTP_USER || 'premvatifoodstall@gmail.com';
    const pass = process.env.SMTP_PASS;

    if (pass && pass.trim()) {
      const cleanPass = pass.trim().replace(/\s+/g, '');
      if (service === 'gmail' || (user && user.includes('gmail.com'))) {
        this.transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: { user, pass: cleanPass }
        });
        console.log(`[EmailService] Configured live Gmail SMTP service for: ${user}`);
      } else if (host) {
        this.transporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass: cleanPass }
        });
        console.log(`[EmailService] Configured live SMTP transport with host: ${host}:${port}`);
      }
    } else {
      this.transporter = null;
      console.log(`[EmailService] No SMTP_PASS found in .env. Running in simulation mode (OTPs logged to console).`);
    }
  }

  /**
   * Send 6-digit registration OTP email to customer
   */
  async sendRegistrationOtpEmail(recipientEmail, otpCode, customerName = 'Guest') {
    if (!this.transporter && process.env.SMTP_PASS) {
      this._initTransporter();
    }
    const formattedEmail = recipientEmail.toLowerCase().trim();
    const fromAddress = process.env.EMAIL_FROM || `"Premvati Dining" <${process.env.SMTP_USER || 'premvatifoodstall@gmail.com'}>`;

    const subject = `Your Premvati Dining Verification Code: ${otpCode}`;
    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #f8f9fa; margin: 0; padding: 20px; color: #333; }
          .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.08); border: 1px solid #eee; }
          .header { background: #8B0000; padding: 24px 20px; text-align: center; color: #ffffff; }
          .header h1 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px; }
          .header p { margin: 6px 0 0; font-size: 13px; color: #ffcccc; }
          .content { padding: 30px 24px; text-align: center; }
          .greeting { font-size: 16px; margin-bottom: 16px; text-align: left; }
          .intro { font-size: 14px; line-height: 1.6; color: #555; text-align: left; margin-bottom: 24px; }
          .otp-box { background: #FFF5F5; border: 2px dashed #8B0000; border-radius: 10px; padding: 18px; margin: 24px 0; display: inline-block; width: 80%; }
          .otp-label { font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; color: #8B0000; font-weight: bold; margin-bottom: 8px; }
          .otp-code { font-size: 38px; font-weight: 900; letter-spacing: 10px; color: #8B0000; font-family: monospace; }
          .validity { font-size: 12px; color: #888; margin-top: 8px; }
          .warning { font-size: 12px; color: #777; background: #fbfbfb; border-radius: 8px; padding: 12px; margin-top: 24px; text-align: left; }
          .footer { background: #fafafa; border-top: 1px solid #f0f0f0; padding: 16px; text-align: center; font-size: 11px; color: #999; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌿 PREMVATI</h1>
            <p>Pure Vegetarian & Sattvic Dining</p>
          </div>
          <div class="content">
            <div class="greeting">Namaste ${customerName},</div>
            <div class="intro">
              Thank you for registering on the <strong>Premvati Mobile Application</strong>. Please use the 6-digit one-time verification code below to activate your customer account.
            </div>
            <div class="otp-box">
              <div class="otp-label">6-Digit Verification Code</div>
              <div class="otp-code">${otpCode}</div>
              <div class="validity">⏱️ Valid for 10 minutes</div>
            </div>
            <div class="warning">
              <strong>Security Notice:</strong> Please never share this one-time code with anyone. Premvati staff will never ask for your verification code.
            </div>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} Premvati Swaminarayan Dining. All rights reserved.<br>
            Ahmedabad &middot; Surat &middot; Vadodara &middot; Rajkot
          </div>
        </div>
      </body>
      </html>
    `;

    const textBody = `Namaste ${customerName},\n\nYour Premvati Mobile App 6-digit verification code is: ${otpCode}\nValid for 10 minutes.\n\nDo not share this code with anyone.\nPremvati Dining`;

    // Visual console dispatch log
    console.log(`\n======================================================`);
    console.log(`✉️  [EMAIL SEND SERVICE - 6-DIGIT OTP DISPATCH]`);
    console.log(`📬 To:      ${formattedEmail}`);
    console.log(`🔑 OTP:     ${otpCode}`);
    console.log(`⏱️  Expiry:  10 Minutes`);
    console.log(`👤 Name:    ${customerName}`);
    console.log(`======================================================\n`);

    if (this.transporter) {
      try {
        const info = await this.transporter.sendMail({
          from: fromAddress,
          to: formattedEmail,
          subject,
          text: textBody,
          html: htmlBody
        });
        console.log(`[EmailService] Live email dispatched successfully. Message ID: ${info.messageId}`);
        return { success: true, mode: 'LIVE_SMTP', messageId: info.messageId };
      } catch (err) {
        console.error(`[EmailService] SMTP delivery failed: ${err.message}. Fallback to simulated delivery logged above.`);
        return { success: true, mode: 'CONSOLE_FALLBACK', error: err.message };
      }
    }

    return { success: true, mode: 'DEV_LOGGED' };
  }
}

module.exports = new EmailService();
