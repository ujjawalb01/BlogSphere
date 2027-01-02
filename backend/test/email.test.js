import { test } from "node:test";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import { sendOTPEmail } from "../services/emailService.js";

for (const [purpose, port, subject] of [
  ["register", "465", /Verify/],
  ["forgot-password", "587", /Reset/],
]) {
  test(purpose, async (t) => {
    Object.assign(process.env, {
      SMTP_HOST: "smtp.example.org", SMTP_PORT: port, SMTP_USER: "user",
      SMTP_PASS: "test", SENDER_EMAIL: "sender@example.org",
    });
    const sendMail = t.mock.fn(async () => ({ accepted: ["reader@example.org"] }));
    t.mock.method(nodemailer, "createTransport", options => {
      assert.equal(options.secure, port === "465");
      assert.equal(options.requireTLS, port === "587");
      return { sendMail };
    });
    await sendOTPEmail("reader@example.org", "012345", purpose);
    const [message] = sendMail.mock.calls[0].arguments;
    assert.equal(message.to.address, "reader@example.org");
    assert.match(message.subject, subject);
    for (const part of [message.text, message.html]) {
      assert.match(part, /012345/);
      assert.match(part, /5 minutes/);
    }
    sendMail.mock.mockImplementation(async () => ({ accepted: [] }));
    await assert.rejects(sendOTPEmail("reader@example.org", "012345", purpose),
      { code: "EMAIL_DELIVERY_FAILED" });
  });
}

test("rejects invalid challenges and missing configuration before sending", async () => {
  delete process.env.SMTP_PASS;
  await assert.rejects(sendOTPEmail("reader@example.org", "123456", "register"),
    { code: "EMAIL_CONFIG_MISSING" });
  await assert.rejects(sendOTPEmail("reader@example.org", "123", "register"), /Invalid/);
  await assert.rejects(sendOTPEmail("reader@example.org", "123456", "other"), /Invalid/);
});
