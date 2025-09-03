const express = require("express");
const routes = express.Router();
const tnxCtrl = require("../../controllers/admin/transactions");

// /api/admin/transactions

routes.get("/", tnxCtrl.getTransactions);
routes.get("/:tnxId", tnxCtrl.getTnxById);

module.exports = routes;
