// To get backup
// mongodump --db=jsm-test --archive=./db.gzip --gzip

// To restore from backup
// mongorestore --gzip --archive="./NCC-20-08-2024-0-0-0.gzip"

require("dotenv").config({ path: __dirname + "/.." + "/.env" });
const { spawn } = require("node:child_process");
const path = require("path");
const cron = require("node-cron");

const getArchivePath = () => {
  return path.join(
    __dirname,
    `NCC-${new Date().toLocaleDateString(
      "es-CL"
    )}-${new Date().getHours()}-${new Date().getMinutes()}-${new Date().getSeconds()}.gzip`
  );
};

// cron.schedule("*/5 * * * * *", () => backupMongoDB()); // every 5 secs
// cron.schedule("*/5 * * * *", () => backupMongoDB()); // every 5 mins
cron.schedule("0 0 0 * * *", () => backupMongoDB()); // every night

// backupMongoDB();

function backupMongoDB() {
  try {
    const child = spawn("mongodump", [
      `--uri=${process.env.DB}`,
      `--archive=${getArchivePath()}`,
      "--gzip",
    ]);

    child.stdout.on("data", (data) => {
      console.log("stdout:\n", Buffer.from(data).toString());
    });

    child.stderr.on("data", (data) => {
      console.log("stderr data:\n", data.toString());
    });

    child.on("error", (error) => {
      console.log("error:\n", error);
    });

    child.on("exit", (code, signal) => {
      if (code) console.log("Process exit with code: ", code);
      else if (signal) console.log("Process killed with signal: ", signal);
      else console.log("Backup is successful!");
    });
  } catch (e) {
    console.log("error: ", e);
  }
}
