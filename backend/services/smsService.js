// Production SMS via Twilio
// Requires env: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM
const twilio = require("twilio");
let client = null;
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (_) {}

const sendSms = async (mobile, message) => {
  if (!client) throw new Error("SMS service not configured (Twilio)");
  if (!process.env.TWILIO_FROM) throw new Error("TWILIO_FROM not set");
  const to = String(mobile).trim();
  const res = await client.messages.create({ to, from: process.env.TWILIO_FROM, body: message });
  return { success: true, sid: res.sid };
};

module.exports = { sendSms };
