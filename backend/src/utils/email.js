const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  tls: {
    rejectUnauthorized: false // Allow self-signed certificates
  },
  debug: true, // Enable debug output
  logger: true // Enable logger
});

/**
 * Sends a simple HTML email.
 */
async function sendMail(to, subject, html) {
  try {
    const info = await transporter.sendMail({
      from: `"Off-Campus Support" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html
    });
    console.log('✉️  Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    throw error;
  }
}

module.exports = { sendMail };
//helllo