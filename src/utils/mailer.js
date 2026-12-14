import nodemailer from 'nodemailer';

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    return cachedTransporter;
  }
  return null;
}

export async function sendMailSafe({ to, subject, html, text }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.info(`[Mailer Fallback] To: ${to} | Subject: ${subject}`);
    return { delivered: false, mode: 'logged_preview' };
  }
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || 'support@insomate.com',
    to,
    subject,
    text,
    html
  });
  return { delivered: true, messageId: info.messageId };
}
