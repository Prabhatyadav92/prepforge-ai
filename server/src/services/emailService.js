import nodemailer from 'nodemailer';
import env from '../config/env.js';

function createTransporter() {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    return null;
  }
  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });
}

export async function sendPasswordResetEmail({ to, fullName, resetUrl }) {
  const transporter = createTransporter();

  if (!transporter) {
    console.info(`[Email Dev Fallback] Password reset for ${to}: ${resetUrl}`);
    return { delivered: false, previewUrl: resetUrl };
  }

  await transporter.sendMail({
    from: env.emailFrom,
    to,
    subject: 'PrepForge AI — Reset Your Password',
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #0f172a; line-height: 1.6;">
        <h2>Reset your PrepForge AI password</h2>
        <p>Hi ${fullName},</p>
        <p>We received a request to reset your password. This link expires in 15 minutes.</p>
        <p><a href="${resetUrl}" style="display:inline-block;padding:10px 18px;background:#7c3aed;color:#ffffff;text-decoration:none;border-radius:6px;">Reset Password</a></p>
        <p>If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });

  return { delivered: true };
}
