const express = require("express");
const router = express.Router();
const shiprocketCtrl = require("../../controllers/user/shiprocket");
const { userAuth } = require("../../middleware/user-auth");

router.post("/getTopCouriers", userAuth, shiprocketCtrl.getTopCouriers);
router.post("/checkIsDeliverable", userAuth, shiprocketCtrl.checkIsDeliverable);

module.exports = router;
