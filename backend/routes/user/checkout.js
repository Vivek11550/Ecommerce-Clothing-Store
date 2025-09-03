const express = require("express");
const router = express.Router();
const checkoutCtrl = require("../../controllers/user/checkout");

router.put("/getCartOrders", checkoutCtrl.getCartOrders);
router.post("/", checkoutCtrl.createOrder);
router.post("/verify", checkoutCtrl.verifyPayment);
router.post("/failure", checkoutCtrl.paymentFail);
router.delete("/failure/:razorpayOrderId", checkoutCtrl.removeTempOrder);

module.exports = router;
