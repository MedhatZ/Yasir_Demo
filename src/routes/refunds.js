const express = require("express");
const { create } = require("../controllers/refundsController");

const router = express.Router();

router.post("/refunds", create);

module.exports = router;

