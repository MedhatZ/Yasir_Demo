const orders = [];

function createOrder({ orderId, amount, status, paymentIntentId }) {
  const order = {
    orderId: String(orderId),
    amount,
    status,
    paymentIntentId,
    createdAt: new Date().toISOString(),
  };

  orders.push(order);
  return order;
}

function getOrderById(orderId) {
  return orders.find((o) => o.orderId === String(orderId)) || null;
}

function getOrderByPaymentIntentId(paymentIntentId) {
  return (
    orders.find((o) => o.paymentIntentId === String(paymentIntentId)) || null
  );
}

function updateOrderStatusByPaymentIntentId(paymentIntentId, status) {
  const order = getOrderByPaymentIntentId(paymentIntentId);
  if (!order) return null;

  order.status = status;
  order.updatedAt = new Date().toISOString();
  return order;
}

function listOrders() {
  return [...orders];
}

module.exports = {
  createOrder,
  getOrderById,
  getOrderByPaymentIntentId,
  updateOrderStatusByPaymentIntentId,
  listOrders,
};

