const express = require("express");
const { handleStripeWebhook } = require("../controllers/stripeWebhookController");

const router = express.Router();

router.post("/webhooks/stripe", handleStripeWebhook);

module.exports = router;

