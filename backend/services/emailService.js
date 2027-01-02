import nodemailer from "nodemailer";

function smtpConfig() {
  const { SMTP_HOST, SMTP_PORT = "587", SMTP_USER, SMTP_PASS, SENDER_EMAIL } = process.env;
  const port = Number(SMTP_PORT);
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !SENDER_EMAIL ||
      !Number.isInteger(port) || port < 1 || port > 65535) {
    throw Object.assign(new Error("Incomplete SMTP configuration"), {
      code: "EMAIL_CONFIG_MISSING",
    });
  }

  return {
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    disableFileAccess: true,
    disableUrlAccess: true,
  };
}

export const verifyEmailConnection = () => nodemailer.createTransport(smtpConfig()).verify();

export async function sendOTPEmail(email, otp, purpose) {
  if (typeof email !== "string" || !/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(email) ||
      !/^\d{6}$/.test(otp) || !["register", "forgot-password"].includes(purpose)) {
    throw new Error("Invalid verification request");
  }
  const transport = nodemailer.createTransport(smtpConfig());
  const subject = purpose === "register"
    ? "Verify your BlogSphere account"
    : "Reset your BlogSphere password";
  try {
    const result = await transport.sendMail({
      from: { name: "BlogSphere", address: process.env.SENDER_EMAIL },
      to: { address: email },
      subject,
      text: `${subject}. Your code is ${otp}. It expires in 5 minutes. Never share this code.`,
      html: `<main style="font:16px/1.6 Arial,sans-serif;color:#183d37">
        <h2>${subject}</h2>
        <p>Enter this code in BlogSphere within 5 minutes.</p>
        <strong style="font-size:28px;letter-spacing:6px">${otp}</strong>
        <p>Never share this code. If you didn’t request it, you can ignore this email.</p>
      </main>`,
    });
    if (!result.accepted?.length) throw new Error("Recipient rejected");
  } catch (cause) {
    console.error("SMTP delivery failed", cause.code, cause.responseCode);
    throw Object.assign(new Error("Email delivery failed"), { code: "EMAIL_DELIVERY_FAILED" });
  }
}
