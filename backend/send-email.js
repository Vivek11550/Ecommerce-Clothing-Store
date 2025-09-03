require("dotenv").config({ path: __dirname + "/.env" });
const fs = require("fs");
const nodemailer = require("nodemailer");
const handlebars = require("handlebars");
const path = require("path");

// EMAIL_HOST = "smtp.zeptomail.in";
// EMAIL_PORT=465
// EMAIL_USER="emailapikey"
// EMAIL_PASS = "PHtE6r1cFuDrizUvo0VRtP67QJTyYI8u9LszeQZF49sUCfADGk0Dq9F6l2K2+k8tUqNGRv+ZmYk+tLqVtOnWJGnsYT1PXWqyqK3sx/VYSPOZsbq6x00btF8fdUHfUoXnet9u3SzTs9/dNA==";
// EMAIL_FROM="info@shrednshape.co.uk"
// EMAIL_SECURE="true"

const transporter = nodemailer.createTransport({
  /*host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },*/
  host: "smtp.zeptomail.in",
  port: 465,
  secure: true,
  auth: {
    user: "emailapikey",
    pass: "PHtE6r1YE+noiWQroRJS5qK8FM73Y9koq7tleAlGs4xEDKcDF01Xo4ovlzHl+hssBKYUEvPJyYtpuL2as+yHJz3uNmdFDmqyqK3sx/VYSPOZsbq6x00ctF4ZfkbUUoTqct5i0ibfuNbTNA==",
  },
  logger: true,
  debug: true,
});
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

const mailOptions = {
  to: "mohsinsha@gmail.com",
  from: process.env.EMAIL_FROM,
  subject: "Welcome to Trendy Threads",
  html: htmlToSend,
  // attachments: [
  //   {
  //     filename: "test.pdf",
  //     path: __dirname + "/invoice/03d860f7-e3ef-4f55-aaf1-6cbc5b1f6fdc.pdf",
  //   },
  // ],
};

// verify transporter
// transporter.verify((transError, transSuccess) => {
//   if (transError) {
//     console.log("transError--------------------", transError);
//   } else {
//     console.log("Server is ready to take our messages");
//   }
// });

transporter.sendMail(mailOptions, (err, info) => {
  if (err) {
    console.log("ERR", err);
  } else {
    console.log("Email sent successfully");
  }
});
