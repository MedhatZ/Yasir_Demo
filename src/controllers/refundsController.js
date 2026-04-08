const orderStore = require("../services/orderStore");
const { createRefund } = require("../services/stripeService");
const { ok, fail } = require("../utils/response");

function parseAmount(amount) {
  if (amount === undefined || amount === null || amount === "") return null;
  const n = Number(amount);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n <= 0) return null;
  return n;
}

async function create(req, res, next) {
  try {
    const paymentIntentId = req.body?.paymentIntentId;
    const amount = parseAmount(req.body?.amount);

    if (!paymentIntentId) {
      return fail(res, "Validation error", 400, {
        paymentIntentId: "paymentIntentId is required",
      });
    }

    if (req.body?.amount !== undefined && amount === null) {
      return fail(res, "Validation error", 400, {
        amount:
          "amount must be a positive integer (smallest currency unit, e.g. cents)",
      });
    }

    const refund = await createRefund({
      paymentIntentId: String(paymentIntentId),
      ...(amount ? { amount } : {}),
    });

    // Update order immediately; webhook `charge.refunded` will also reconcile.
    const updated = orderStore.updateOrderStatusByPaymentIntentId(
      String(paymentIntentId),
      "refunded"
    );

    console.log(
      `[refund] created refund=${refund.id} pi=${paymentIntentId} order=${
        updated?.orderId || "not_found"
      }`
    );

    return ok(res, {
      refundId: refund.id,
      paymentIntentId: String(paymentIntentId),
      status: "refunded",
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  create,
};

