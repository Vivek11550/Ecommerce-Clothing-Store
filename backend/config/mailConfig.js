const { SendMailClient } = require("zeptomail");

const mailClient = new SendMailClient({
  url: "api.zeptomail.in/",
  token: process.env.ZEPTO_MAIL_TOKEN,
});

module.exports = mailClient;
