const env = require("../config/env");
const { constructWebhookEvent } = require("../services/stripeService");
const orderStore = require("../services/orderStore");
const processedEventStore = require("../services/processedEventStore");
const { ok, fail } = require("../utils/response");

async function handleStripeWebhook(req, res, next) {
  try {
    const signature = req.headers["stripe-signature"];
    if (!signature) return fail(res, "Missing Stripe signature", 400);

    const webhookSecret = env.required("STRIPE_WEBHOOK_SECRET");

    let event;
    try {
      // `req.body` is a Buffer due to bodyParser.raw on this route.
      event = constructWebhookEvent({
        payload: req.body,
        signature,
        webhookSecret,
      });
    } catch (err) {
      return fail(res, "Webhook signature verification failed", 400);
    }

    if (processedEventStore.has(event.id)) {
      console.log(`[stripe-webhook] duplicate ignored id=${event.id}`);
      return ok(res, { received: true, duplicate: true });
    }

    processedEventStore.add(event.id);

    console.log(`[stripe-webhook] processing id=${event.id} type=${event.type}`);

    if (event.type === "payment_intent.succeeded") {
      const paymentIntent = event.data.object;
      const updated = orderStore.updateOrderStatusByPaymentIntentId(
        paymentIntent.id,
        "paid"
      );
      console.log(
        `[stripe-webhook] payment_intent.succeeded pi=${paymentIntent.id} order=${
          updated?.orderId || "not_found"
        }`
      );
    } else if (event.type === "payment_intent.payment_failed") {
      const paymentIntent = event.data.object;
      const updated = orderStore.updateOrderStatusByPaymentIntentId(
        paymentIntent.id,
        "failed"
      );
      console.log(
        `[stripe-webhook] payment_intent.payment_failed pi=${paymentIntent.id} order=${
          updated?.orderId || "not_found"
        }`
      );
    } else if (event.type === "charge.refunded") {
      const charge = event.data.object;
      const paymentIntentId = charge.payment_intent;
      const updated = orderStore.updateOrderStatusByPaymentIntentId(
        paymentIntentId,
        "refunded"
      );
      console.log(
        `[stripe-webhook] charge.refunded pi=${paymentIntentId} order=${
          updated?.orderId || "not_found"
        }`
      );
    } else {
      console.log(`[stripe-webhook] unhandled type=${event.type}`);
    }

    return ok(res, { received: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  handleStripeWebhook,
};

