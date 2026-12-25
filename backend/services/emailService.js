import nodemailer from "nodemailer";

let transporter;

const getTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    const error = new Error("Email delivery is not configured");
    error.code = "EMAIL_CONFIG_MISSING";
    throw error;
  }

  if (!transporter) {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || (host ? 587 : 465));
    const secure = process.env.SMTP_SECURE
      ? process.env.SMTP_SECURE === "true"
      : port === 465;

    transporter = nodemailer.createTransport(host ? {
      host,
      port,
      secure,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    } : {
      // Keep Gmail as the default for existing deployments. Other providers
      // can use SMTP_HOST/SMTP_PORT/SMTP_SECURE without code changes.
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  return transporter;
};

export const verifyEmailConnection = async () => {
  await getTransporter().verify();
  console.log("Email service connected successfully.");
};

export const sendOTPEmail = async (email, otp, purpose) => {
  if (!email || !/^\d{6}$/.test(otp)) {
    throw new Error("Invalid email or OTP.");
  }

  if (!["register", "forgot-password"].includes(purpose)) {
    throw new Error("Invalid OTP purpose.");
  }

  const isRegistration = purpose === "register";

  const subject = isRegistration
    ? "Verify your BlogSphere account"
    : "BlogSphere password reset OTP";

  const heading = isRegistration
    ? "Verify your email"
    : "Reset your password";

  try {
    await getTransporter().sendMail({
      from: `"BlogSphere" <${process.env.EMAIL_USER}>`,
      to: email,
      subject,

      text: `Your BlogSphere verification code is ${otp}. It expires in 5 minutes. Do not share it with anyone.`,

      html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:30px;">
        <h2>${heading}</h2>

        <p>Your BlogSphere verification code is:</p>

        <h1 style="letter-spacing:10px;color:#32174d;">
          ${otp}
        </h1>

        <p>This code expires in 5 minutes.</p>
        <p>Never share this code with anyone.</p>

        <hr />

        <p style="color:#888;font-size:12px;">
          If you did not request this code, you can ignore this email.
        </p>
      </div>
      `,
    });
  } catch (cause) {
    if (cause.code === "EMAIL_CONFIG_MISSING") throw cause;
    console.error("OTP email provider error:", {
      code: cause.code,
      responseCode: cause.responseCode,
      command: cause.command,
      message: cause.message,
    });
    const error = new Error("Email delivery failed");
    error.code = "EMAIL_DELIVERY_FAILED";
    error.cause = cause;
    throw error;
  }
};
