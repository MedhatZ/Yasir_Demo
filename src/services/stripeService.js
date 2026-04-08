const stripe = require("../config/stripe");

async function createPaymentIntent({ amount, currency, metadata }) {
  // Stripe expects amount in the smallest currency unit (e.g. cents).
  return stripe.paymentIntents.create({
    amount,
    currency,
    metadata,
    automatic_payment_methods: { enabled: true, allow_redirects: "never" },
  });
}

async function createRefund({ paymentIntentId, amount }) {
  const params = {
    payment_intent: paymentIntentId,
    ...(amount ? { amount } : {}),
  };

  return stripe.refunds.create(params);
}

function constructWebhookEvent({ payload, signature, webhookSecret }) {
  return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
}

module.exports = {
  createPaymentIntent,
  createRefund,
  constructWebhookEvent,
};

