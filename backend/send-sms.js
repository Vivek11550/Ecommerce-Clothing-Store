const http = require("https");

const options = {
  method: "POST",
  hostname: "control.msg91.com",
  port: null,
  path: "/api/v5/flow/",
  headers: {
    Authkey: "442346AGD6BzdrWwd67c15200P1",
    accept: "application/json",
    "content-type": "application/json",
  },
};

const req = http.request(options, function (res) {
  const chunks = [];

  res.on("data", function (chunk) {
    chunks.push(chunk);
  });

  res.on("end", function () {
    const body = Buffer.concat(chunks);
    console.log(body.toString());
  });
});

req.write(
  JSON.stringify({
    // template_id: "1307174192735547102",
    template_id: "67dbd0a1d6fc054c571f9da2",
    sender: "TTRiya",
    short_url: "1 (On) or 0 (Off)",
    mobiles: "919604374210",
    var1: "123456",
  })
);
req.end();
