const nodemailer = require("nodemailer");

function makeTransport() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_PASS;
  if (!user || !pass) {
    throw new Error("Gmail SMTP not configured (set GMAIL_USER and GMAIL_PASS)");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

async function sendEmail({ to, subject, html }) {
  const transporter = makeTransport();
  const from = process.env.MAIL_FROM || process.env.GMAIL_USER;
  await transporter.sendMail({ from, to, subject, html });
}

module.exports = { sendEmail };
