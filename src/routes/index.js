const express = require("express");
const healthRoutes = require("./health");
const paymentsRoutes = require("./payments");
const webhooksRoutes = require("./webhooks");
const refundsRoutes = require("./refunds");

const router = express.Router();

router.use("/api", healthRoutes);
router.use("/api", paymentsRoutes);
router.use("/api", webhooksRoutes);
router.use("/api", refundsRoutes);

module.exports = router;

