const getEmailConfig = () => {
  if (!process.env.BREVO_API_KEY || !process.env.SENDER_EMAIL) {
    const error = new Error("Email delivery is not configured");
    error.code = "EMAIL_CONFIG_MISSING";
    throw error;
  }

  return {
    apiKey: process.env.BREVO_API_KEY,
    senderEmail: process.env.SENDER_EMAIL,
  };
};

export const verifyEmailConnection = async () => {
  getEmailConfig();
  console.log("Email service configured successfully.");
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
    const { apiKey, senderEmail } = getEmailConfig();
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { email: senderEmail, name: "BlogSphere" },
        to: [{ email }],
        subject,
        textContent: `Your BlogSphere verification code is ${otp}. It expires in 5 minutes. Do not share it with anyone.`,
        htmlContent: `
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
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const errorBody = (await response.text())
        .replaceAll(otp, "[REDACTED]")
        .replaceAll(apiKey, "[REDACTED]");
      console.error("OTP email provider error:", {
        status: response.status,
        body: errorBody,
      });
      const error = new Error("Email delivery failed");
      error.code = "EMAIL_DELIVERY_FAILED";
      throw error;
    }
  } catch (cause) {
    if (cause.code === "EMAIL_CONFIG_MISSING") throw cause;
    if (cause.code !== "EMAIL_DELIVERY_FAILED") {
      console.error("OTP email provider error:", {
        status: cause.status,
        body: cause.message,
      });
    }
    const error = new Error("Email delivery failed");
    error.code = "EMAIL_DELIVERY_FAILED";
    error.cause = cause;
    throw error;
  }
};
