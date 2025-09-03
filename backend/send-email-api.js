// https://www.npmjs.com/package/zeptomail

// For ES6
// import { SendMailClient } from "zeptomail";

// For CommonJS
const { SendMailClient } = require("zeptomail");
require("dotenv").config({ path: __dirname + "/.env" });
const fs = require("fs");
const handlebars = require("handlebars");
const path = require("path");

const templateFile = fs.readFileSync(
  path.join(__dirname + "/templates/test.html"),
  {
    encoding: "utf-8",
  }
);
const template = handlebars.compile(templateFile);

const replacements = {
  first_name: "Vaibhav",
  last_name: "Bokare",
};

const htmlToSend = template(replacements);

const url = "api.zeptomail.in/";
const token =
  "Zoho-enczapikey PHtE6r1cFuDrizUvo0VRtP67QJTyYI8u9LszeQZF49sUCfADGk0Dq9F6l2K2+k8tUqNGRv+ZmYk+tLqVtOnWJGnsYT1PXWqyqK3sx/VYSPOZsbq6x00btF8fdUHfUoXnet9u3SzTs9/dNA==";

const client = new SendMailClient({
  url,
  token,
});

const sendEmail = async () => {
  try {
    await client.sendMail({
      from: {
        address: "noreply@trendythreads.co.in",
        name: "noreply",
      },
      to: [
        {
          email_address: {
            address: "bokarevk2001@gmail.com",
            name: "Info",
          },
        },
      ],
      subject: "TrendyThreads: Reset password",
      htmlbody: htmlToSend,
      // attachments: [
      //   {
      //     content: fs.readFileSync(
      //       __dirname + "/invoice/2facca7a-2902-4ac9-a742-f6fc5de70fa4.pdf",
      //       {
      //         encoding: "base64",
      //       }
      //     ),
      //     mime_type: "application/pdf",
      //     name: "test.pdf",
      //   },
      // ],
    });

    console.log("OTP sent to your email successfully!");
  } catch (mailErr) {
    console.log("mailErr", mailErr);
  }
};

sendEmail();
