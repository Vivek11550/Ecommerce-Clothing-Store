const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { clearAuthCookies, setAuthCookies } = require("./user-auth");

// only for get loged in User details api  || dont use for other public api
const publicAuth = async (req, res, next) => {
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
    if (!verifiedUser?._id || !verifiedUser.role) {
      if (!isMobileClient) clearAuthCookies(res);
      return next({
        status: 401,
        message: "*** Verification falied. Please login! ***",
      });
    }
    req.userData = verifiedUser;
    req.isMobileClient = isMobileClient;
    return next();
  } catch (err) {
    const isMobileClient = req.headers["x-client"] === "mobile";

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

module.exports = publicAuth;
