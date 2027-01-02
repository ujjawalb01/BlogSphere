import "dotenv/config";
import { verifyEmailConnection } from "./emailService.js";

try {
  await verifyEmailConnection();
  console.log("SMTP connection verified");
} catch (error) {
  console.error("SMTP verification failed", error.code, error.responseCode ?? "");
  process.exitCode = 1;
}
