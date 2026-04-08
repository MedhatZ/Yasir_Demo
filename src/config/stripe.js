const Stripe = require("stripe");
const env = require("./env");

// Lazily validate at require-time so misconfig is obvious early.
const stripe = new Stripe(env.required("STRIPE_SECRET_KEY"));

module.exports = stripe;

