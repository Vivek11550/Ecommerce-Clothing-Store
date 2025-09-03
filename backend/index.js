require("dotenv").config({ path: __dirname + "/.env" });
const express = require("express");
const cors = require("cors");
const path = require("path");
const helmet = require("helmet");
const engines = require("consolidate");
const bodyParser = require("body-parser");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const MongoStore = require("connect-mongo");
require("../backend/db/connection.js");
const app = express();
app.set("trust proxy", 1);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.use(
  process.env.BACKEND_PUBLIC_FOLDER,
  express.static(path.join(__dirname, "public"))
);

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: true },
    store: MongoStore.create({
      mongoUrl: process.env.DB,
    }),
  })
);

app.use(
  cors({
    origin: "http://localhost:3007, https://apiv2.shiprocket.in".split(", "),
    credentials: true, // Allow cookies to be sent with requests
  })
);

app.use(helmet());
app.use(bodyParser.json());
app.use(
  bodyParser.urlencoded({
    extended: true,
  })
);
app.engine("html", engines.mustache);
app.set("view engine", "html");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser()); // Parses cookies attached to the incoming request

const authRoute = require("../backend/routes/auth.js");
const userRoutes = require("../backend/routes/user/index.js");
const adminRoutes = require("../backend/routes/admin/index.js");
const publicRoutes = require("../backend/routes/public.js");
const { log } = require("../backend/services/logger.js");

app.use("/test", (req, res) => {
  res.send("ok");
});

app.use((req, res, next) => {
  console.log("========", JSON.stringify(req.cookies));
  console.log("========", req.cookies);
  next();
});

app.use("/api/auth", authRoute);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/public", publicRoutes);

// only run when next() is called   || success response
app.use((req, res) => {
  const response = {
    ...req.successResponse,
    error: false,
  };

  log({
    level: "info",
    user: req?.userData?._id || "Unknown User",
    url: req?.method + ": " + req?.originalUrl,
    message: response?.message,
  });

  return res.status(200).json(response);
});

// only run when error occurs || when next(err) is called  || error response
app.use((err, req, res, next) => {
  if (err) {
    const response = {
      error: true,
      message: err.message || "Internal Server Error",
    };

    log({
      level: err.status === 500 ? "error" : "warn",
      user: req?.userData?._id || "Unknown User",
      url: req?.method + ": " + req?.originalUrl,
      message: err.message,
    });

    return res.status(err.status || 500).json(response);
  }

  return res
    .status(500)
    .json({ error: true, message: "Internal Server Error" });
});

const PORT = process.env.PORT;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});
