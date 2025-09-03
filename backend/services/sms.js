const https = require("https");
const { log } = require("../services/logger");
const { SMS_TYPE } = require("../lib/constants");

const sendSMS = (phone, variable, type) => {
  let templateId = "";
  if (type === SMS_TYPE.OTP) {
    templateId = process.env.OTP_TEMPLATE_ID;
  }
  if (type === SMS_TYPE.ORDER_PLACED) {
    templateId = process.env.ORDER_PLACED_TEMPLATE_ID;
  }
  if (type === SMS_TYPE.ORDER_DELIVERED) {
    templateId = process.env.ORDER_DELIVERED_TEMPLATE_ID;
  }
  if (type === SMS_TYPE.ORDER_CANCELLED) {
    templateId = process.env.ORDER_CANCELLED_TEMPLATE_ID;
  }

  return new Promise((resolve, reject) => {
    const options = {
      method: "POST",
      hostname: process.env.SMS_HOST,
      port: null,
      path: process.env.SMS_PATH,
      headers: {
        Authkey: process.env.SMS_AUTH_KEY,
        accept: "application/json",
        "content-type": "application/json",
      },
    };

    const req = https.request(options, (res) => {
      let chunks = [];

      res.on("data", (chunk) => {
        chunks.push(chunk);
      });

      res.on("end", () => {
        const body = Buffer.concat(chunks).toString();
        try {
          const parsedBody = JSON.parse(body);
          log({
            level: "info",
            user: "Unknown User",
            url: `${options.hostname}${options.path}`,
            message: parsedBody,
          });
          resolve({
            success: true,
            message: "SMS sent successfully",
          });
        } catch (error) {
          log({
            level: "error",
            user: "Unknown User",
            url: `${options.hostname}${options.path}`,
            message: error,
          });
          reject({
            success: false,
            message: "Failed to parse response",
          });
        }
      });
    });

    req.on("error", (error) => {
      log({
        level: "error",
        user: "Unknown User",
        url: `${options.hostname}${options.path}`,
        message: error,
      });
      reject({ success: false, message: "Request failed" });
    });

    try {
      req.write(
        JSON.stringify({
          template_id: templateId,
          sender: process.env.SMS_SENDER,
          short_url: "1 (On) or 0 (Off)",
          mobiles: `91${phone}`,
          var1: variable,
        })
      );
      req.end();
    } catch (error) {
      log({
        level: "error",
        user: "Unknown User",
        url: `${options.hostname}${options.path}`,
        message: error,
      });
      reject({ success: false, message: "Failed to send request" });
    }
  });
};

module.exports = { sendSMS };
