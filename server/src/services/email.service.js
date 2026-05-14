import nodemailer from "nodemailer";
import env from "../config/env.js";

const hasSmtpConfig = () => env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASS;

const createTransporter = () =>
  nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: Number(env.SMTP_PORT) === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

export const sendVerificationEmail = async (user, token) => {
  const verificationUrl = `${env.CLIENT_URL}/verify-email?token=${token}`;

  if (!hasSmtpConfig()) {
    console.log(`[email verification] ${user.email}: ${verificationUrl}`);
    return { logged: true, verificationUrl };
  }

  await createTransporter().sendMail({
    from: env.SMTP_FROM,
    to: user.email,
    subject: "Verify your SmartEvent email",
    html: `
      <p>Hello ${user.name || "there"},</p>
      <p>Please verify your email to unlock ticket booking.</p>
      <p><a href="${verificationUrl}">Verify email</a></p>
    `,
  });

  return { sent: true };
};
