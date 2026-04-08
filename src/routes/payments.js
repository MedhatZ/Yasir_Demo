const express = require("express");
const { create, getByOrderId } = require("../controllers/paymentsController");

const router = express.Router();

router.post("/payments/create", create);
router.get("/payments/:orderId", getByOrderId);

module.exports = router;

