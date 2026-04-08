# Node.js Express + Stripe Backend

Clean, modular Node.js backend using Express (JavaScript) with Stripe Payments, webhooks, and refunds.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create your env file:

```bash
copy .env.example .env
```

3. Fill in Stripe keys inside `.env`:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

4. Run the server:

```bash
npm start
```

Server runs on `PORT` (default `3000`).

## Environment variables

- `PORT`: Server port (default `3000`)
- `NODE_ENV`: `development` / `production`
- `STRIPE_SECRET_KEY`: Stripe secret key (starts with `sk_...`)
- `STRIPE_WEBHOOK_SECRET`: Stripe webhook signing secret (starts with `whsec_...`)

## API Endpoints

### Health

- `GET /api/health`

Response:

```json
{ "success": true, "data": { "status": "ok" } }
```

### Create Payment Intent

- `POST /api/payments/create`

Body:
- `amount` (required, integer, smallest currency unit e.g. cents)
- `currency` (optional, default `usd`)
- `orderId` (required)

Response:

```json
{
  "success": true,
  "data": { "clientSecret": "pi_..._secret_...", "orderId": "ORDER-123" }
}
```

### Get Order

- `GET /api/payments/:orderId`

Response:

```json
{
  "success": true,
  "data": {
    "orderId": "ORDER-123",
    "status": "pending",
    "paymentIntentId": "pi_..."
  }
}
```

### Refund

- `POST /api/refunds`

Body:
- `paymentIntentId` (required)
- `amount` (optional, integer, smallest currency unit e.g. cents). If omitted, Stripe refunds the full amount.

Response:

```json
{
  "success": true,
  "data": {
    "refundId": "re_...",
    "paymentIntentId": "pi_...",
    "status": "refunded"
  }
}
```

### Stripe Webhook

- `POST /api/webhooks/stripe`

Notes:
- This endpoint uses the **raw request body** to verify the Stripe signature.
- Idempotency is implemented in-memory using Stripe `event.id`.

Handled events:
- `payment_intent.succeeded` → order status becomes `paid`
- `payment_intent.payment_failed` → order status becomes `failed`
- `charge.refunded` → order status becomes `refunded`

## Testing with Stripe (test mode)

### Test cards

Use Stripe test cards (in test mode):
- **Success**: `4242 4242 4242 4242`
- Any future expiration date, any CVC, any ZIP.

### Typical flow

1. Create a payment intent via `POST /api/payments/create`.
2. Confirm payment on the client using `clientSecret` (Stripe.js / mobile SDK).
3. Stripe will send webhook events to your webhook endpoint (if configured).
4. Query order status using `GET /api/payments/:orderId`.

### Webhooks locally (recommended)

Use the Stripe CLI to forward webhook events to your local server:

```bash
stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
```

The Stripe CLI prints a `whsec_...` value — set it as `STRIPE_WEBHOOK_SECRET` in your `.env`.

