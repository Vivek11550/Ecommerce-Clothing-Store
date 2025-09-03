const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { ROLES } = require("../lib/constants");
const rateLimit = require("express-rate-limit");

const userAuth = async (req, res, next) => {
  try {
    const isMobileClient = req.headers["x-client"] === "mobile";

    let accessToken = isMobileClient
      ? req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null
      : req.cookies?.accessToken;

    let refreshToken = isMobileClient
      ? req.headers["x-refresh-token"]
      : req.cookies?.refreshToken;

    if (!accessToken) {
      if (!isMobileClient && refreshToken) clearAuthCookies(res);
      return next({
        status: 401,
        message: "Please login!",
      });
    }

    let verifiedUser;

    verifiedUser = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRETS);
    if (
      !verifiedUser?._id ||
      !verifiedUser.role ||
      verifiedUser.role !== ROLES.USER
    ) {
      return next({
        status: 401,
        message: "You are not authorized for this operation.",
      });
    }
    req.userData = verifiedUser;
    req.isMobileClient = isMobileClient;
    return next();
  } catch (err) {
    // if access token not expired and tampered it makes user logout
    if (err.name !== "TokenExpiredError") {
      if (!isMobileClient) clearAuthCookies(res);
    } else if (err.name === "TokenExpiredError") {
      return next({
        status: 403,
        message: `AccessTokenExpiredError`,
      });
    }
    return next({
      status: 401,
      message: "**Invalid access token, Please login again!**",
    });
  }
};

const otpRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 5,
  message: {
    error: true,
    message: "Too many OTP requests. Please try again later.",
  },
});

const clearAuthCookies = (res) => {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };
  res.clearCookie("accessToken", options);
  res.clearCookie("refreshToken", options);
};

const setAuthCookies = (res, accessToken, refreshToken) => {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    // maxAge: 15 * 60 * 1000, // 15 minutes
    SameSite: "None",
  };
  res.cookie("accessToken", accessToken, options);
  res.cookie("refreshToken", refreshToken, options);
};

module.exports = { userAuth, otpRateLimiter, clearAuthCookies, setAuthCookies };
