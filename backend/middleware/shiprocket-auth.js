const verifyWebhook = (req, res, next) => {
  try {
    const receivedToken = req.headers["x-api-key"];
    const expectedToken = process.env.SHIPROCKET_WEBHOOK_TOKEN; // Store this securely

    if (!receivedToken || receivedToken !== expectedToken) {
      return res.status(401).json({ message: "Unauthorized webhook request" });
    }

    return next();
  } catch {
    return res.status(500).json({ message: "Error while verifying webhook" });
  }
};

module.exports = {
  verifyWebhook,
};
