const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const env = require("./config/env");
const routes = require("./routes");

const app = express();

// Trust reverse proxies (needed for correct IP/https in many deployments)
app.set("trust proxy", 1);

// Middleware
app.use(cors());
// Stripe webhooks require the raw request body for signature verification.
app.use("/api/webhooks/stripe", bodyParser.raw({ type: "application/json" }));
app.use(bodyParser.json({ limit: "1mb" }));
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use(routes);

// Basic 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { message: "Not Found" },
  });
});

// Basic error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.statusCode || err.status || 500;
  const message =
    env.nodeEnv === "production" ? "Internal Server Error" : err.message;

  res.status(status).json({
    success: false,
    error: { message },
  });
});

if (require.main === module) {
  app.listen(env.port, () => {
    // Keep log minimal and single-line for platform log aggregation
    console.log(`Server listening on port ${env.port}`);
  });
}

module.exports = app;

