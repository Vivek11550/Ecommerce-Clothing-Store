const express = require("express");
const routes = express.Router();
const promotionCtrl = require("../../controllers/admin/promotions");

// /api/admin/promotions

routes.post("/", promotionCtrl.addPromotion);
routes.get("/", promotionCtrl.getPromotions);
routes.delete("/:couponId", promotionCtrl.deleteCoupon);
routes.get("/:couponId", promotionCtrl.getCouponById);
routes.put("/:couponId", promotionCtrl.updateCoupon);

module.exports = routes;