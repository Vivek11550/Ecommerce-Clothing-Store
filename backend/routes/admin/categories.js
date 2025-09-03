const express = require("express");
const routes = express.Router();
const categoryCtrl = require("../../controllers/admin/categories");
const { MEDIA } = require("../../lib/constants");
const { mediaUpload } = require("../../middleware/multer-upload");

// / = api/admin/categories


routes.get("/", categoryCtrl.getCategories);
routes.post("/", mediaUpload(MEDIA.Category), categoryCtrl.createCategory);
routes.get("/:_id", categoryCtrl.getCategoryById);
routes.put("/:_id", mediaUpload(MEDIA.Category), categoryCtrl.updateCategory);
routes.delete("/:_id", categoryCtrl.deleteCategory);



module.exports = routes;
