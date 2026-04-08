const { createPaymentIntent } = require("../services/stripeService");
const orderStore = require("../services/orderStore");
const { ok, fail } = require("../utils/response");

function parseAmount(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n <= 0) return null;
  return n;
}

async function create(req, res, next) {
  try {
    const amount = parseAmount(req.body?.amount);
    const currency = (req.body?.currency || "usd").toLowerCase();
    const orderId = req.body?.orderId;

    if (!orderId) {
      return fail(res, "Validation error", 400, {
        orderId: "orderId is required",
      });
    }

    if (!amount) {
      return fail(res, "Validation error", 400, {
        amount:
          "amount is required and must be a positive integer (smallest currency unit, e.g. cents)",
      });
    }

    const paymentIntent = await createPaymentIntent({
      amount,
      currency,
      metadata: { orderId: String(orderId) },
    });

    orderStore.createOrder({
      orderId,
      amount,
      status: "pending",
      paymentIntentId: paymentIntent.id,
    });

    return ok(res, {
      clientSecret: paymentIntent.client_secret,
      orderId: String(orderId),
    });
  } catch (err) {
    return next(err);
  }
}

async function getByOrderId(req, res, next) {
  try {
    const orderId = req.params.orderId;
    const order = orderStore.getOrderById(orderId);

    if (!order) {
      return fail(res, "Order not found", 404);
    }

    return ok(res, {
      orderId: order.orderId,
      status: order.status,
      paymentIntentId: order.paymentIntentId,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  create,
  getByOrderId,
};

