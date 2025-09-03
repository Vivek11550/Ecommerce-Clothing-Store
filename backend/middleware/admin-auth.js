const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { ROLES } = require("../lib/constants");
const { clearAuthCookies, setAuthCookies } = require("./user-auth");

const adminAuth = async (req, res, next) => {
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

    console.log("accessToken", accessToken);
    console.log("isMobileClient", isMobileClient);
    console.log("req.headers.authorization", req.headers.authorization);
    console.log("refreshToken", refreshToken);
    console.log("req.cookies?.accessToken", req.cookies?.accessToken, req.cookies);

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
      verifiedUser.role !== ROLES.ADMIN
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
    console.log("err", err);
    const isMobileClient = req.headers["x-client"] === "mobile";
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

module.exports = adminAuth;
