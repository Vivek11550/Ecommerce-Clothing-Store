const express = require("express");
const routes = express.Router();
const publicCtrl = require("../controllers/public-controller");
const publicAuth = require("../middleware/public-auth");
const { MEDIA } = require("../lib/constants");
const { mediaUpload } = require("../middleware/multer-upload");
const { isHuman } = require("../middleware/recaptcha");

routes.get("/refreshToken", publicCtrl.refreshToken);
routes.get("/getUser", publicAuth, publicCtrl.getUser);
routes.get("/getNavbar", publicCtrl.getNavbar);
routes.get("/getGlobalSearchOpt", publicCtrl.getGlobalSearchOpt);
routes.get("/categories", publicCtrl.getCategories);

routes.get("/l1Categories/", publicCtrl.getL1Categories);
routes.get("/l2Categories/:l1_category_slug", publicCtrl.getL2Categories);
routes.get(
  "/l3Categories/:l2_category_slug/:l1_category_slug",
  publicCtrl.getL3Categories
);
routes.get(
  "/getProductsInL3/:l3_category_slug/:l2_category_slug/:l1_category_slug",
  publicCtrl.getProductsInL3
);
routes.get("/getProductById/:product_id", publicCtrl.getProductById);

routes.get("/getProductsInL1/:l1_category_slug", publicCtrl.getProductsInL1);
routes.get(
  "/getProductsInL2/:l2_category_slug/:l1_category_slug",
  publicCtrl.getProductsInL2
);

routes.get("/gallery", publicCtrl.getGalleryImages);
routes.get("/home", publicCtrl.getPublicHomeData);
routes.get("/getTrendyProducts", publicCtrl.getTrendyProducts);
routes.get("/getAccessories", publicCtrl.getAccessories);

routes.get("/master-data", publicCtrl.getMasterData);
routes.post("/subscriptions", isHuman, publicCtrl.addSubscription);
routes.post(
  "/contact-us",
  mediaUpload(MEDIA.ContactUs),
  publicCtrl.createContactUs
);

routes.get("/client-home", publicCtrl.getHomeClientData);

module.exports = routes;
