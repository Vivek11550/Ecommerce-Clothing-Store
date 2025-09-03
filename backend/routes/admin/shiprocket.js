const express = require("express");
const routes = express.Router();
const shiprocketCtrl = require("../../controllers/admin/shiprocket");
const { verifyWebhook } = require("../../middleware/shiprocket-auth");
const adminAuth = require("../../middleware/admin-auth");

routes.get("/getPickupLocation", adminAuth, shiprocketCtrl.getPickupLocation);
routes.post("/addPickupLocation", adminAuth, shiprocketCtrl.addPickupLocation);
routes.post("/updateOrderPickup", adminAuth, shiprocketCtrl.updateOrderPickup);
routes.post("/generateAwb", adminAuth, shiprocketCtrl.generateAwb);
routes.post(
  "/generatePickupAndLabel",
  adminAuth,
  shiprocketCtrl.generatePickupAndLabel
);
routes.post("/webhook/tracking", verifyWebhook, shiprocketCtrl.trackingUpdate);

routes.post("/createOrder", adminAuth, shiprocketCtrl.createOrder);

module.exports = routes;
