# Next.js checkout with rewards for sellers using Stripe

Let returning customers spend points without leaving your store. In this example, a customer can sign in or confirm their email, apply a $5 reward to a $35 brewing class, and see the new total before paying.

Cedar & Stone is a fictional coffee roaster. Its checkout runs in your **Next.js App Router** app. Flint Pay manages orders, rewards, and payment attempts. Stripe Elements collects payment details. The app uses a Flint sandbox key and doesn't connect to your existing Stripe account or import its customers.

![Illustration of a Cedar & Stone checkout where 250 beans take $5 off a $35 brewing class, leaving $30 before tax](docs/preview.svg)

[Sign up for Flint Pay](https://app.withflintpay.com/sign-up?ref=github-nextjs-headless-checkout) · [Checkout guide](https://developers.withflintpay.com/docs/guides/headless-checkout?ref=github-nextjs-headless-checkout) · [All Flint examples](https://github.com/flint-pay/examples)

## Quick start

Use Node.js 24 or later and npm. Run these commands from the root of the repository. The checks use local fixtures and need no credentials.

```sh
npm ci
npm run check
```

To open the store, use a **dedicated Flint sandbox** with card payments ready (`accept_card_payments`). Copy the [settings template](.env.example).

```sh
cp .env.example .env
```

In `.env`, set `FLINT_API_KEY` to the sandbox test key and `FLINT_SANDBOX_ID` to its matching sandbox ID. Keep both on the server. The app refuses live keys and mismatched sandboxes.

The key needs access to the catalog, customers, orders, checkout sessions, and resources in [setup](scripts/setup.ts). Include `commerce.orders.read` and `payments.payment_intents.read` to identify pending payments after a reload. For rewards, add the [loyalty permissions](#loyalty).

```sh
npm run setup
```

Review the preview before applying it. **Applying setup changes your sandbox's default delivery methods and enabled payment options.** It creates sample products, two monthly plans, a pickup location, the `WELCOME10` discount, and Bean Club when available. The first apply saves the previous checkout settings under `data/`.

```sh
npm run setup -- --apply
npm run dev
```

Open [the store](http://localhost:4300), add the **Online brewing class** to your cart, and choose **Check out**. Apply `WELCOME10` to see a $3.50 discount without needing a points balance. You can stop before payment.

## Loyalty

The sample Bean Club awards 250 beans for joining and one bean for every $1 spent on goods. Customers join on their first paid order. They can spend **250 beans for $5 off** or **450 beans for $10 off** a later order.

- A signed-in customer can see their balance, rewards, and activity at [Rewards](http://localhost:4300/rewards).
- A guest can confirm their email at checkout to use rewards. If a cart edit replaces the checkout session, the guest must confirm again and reapply the reward.
- Subscription signups don't accept rewards. They use a separate checkout with an optional 14-day trial.
- Setup leaves an existing store program in place. If the key lacks loyalty permissions, the rest of the storefront still works.

Use `commerce.loyalty.read` for the program and reward previews, `commerce.loyalty.write` for setup, `commerce.orders.write` to apply rewards, and `customers.sessions.write` for signed-in balances and activity. See [Loyalty points and rewards](https://developers.withflintpay.com/docs/guides/loyalty?ref=github-nextjs-headless-checkout).

## What to customize

| To change | Start with |
| --- | --- |
| Products, plans, delivery, and rewards | [Sandbox setup](scripts/setup.ts) and the [catalog filter](src/server/flint/catalog.ts). Setup reuses products it has already created. |
| Checkout layout and wording | [Checkout components](src/components/checkout), [store copy](src/shared/copy.ts), and [styles](src/app/globals.css) |
| Cart and sign-in forms | [Server actions](src/server/actions.ts) |
| How rewards appear | [Rewards at checkout](src/components/checkout/LoyaltySection.tsx) and [server-side reward previews](src/server/flint/loyalty.ts) |
| How payments resume | [Browser controller](src/components/checkout/controller.ts), [route handlers](src/server/checkout-routes.ts), and [payment engine](src/server/payments/engine.ts) |

The server creates a headless checkout session. Customers can choose delivery or pickup, redeem gift cards, and use saved cards when available. Some payment steps, such as Affirm, may redirect to a Flint-hosted page. The [return route](src/app/checkout/%5Bref%5D/return/route.ts) only reads the payment. If a response is lost, the server reuses the saved request key to avoid submitting a second payment.

## Build and connect other apps

`npm run check` checks TypeScript and runs the unit tests. `npm run build` builds the app and downloads Fraunces and Inter from Google Fonts. After configuring your sandbox, use `npm start` to serve the build locally on port 4300. The local tests don't verify a payment provider or a real sandbox.

- To add order tracking and subscription management, run the [customer account portal](https://github.com/flint-pay/customer-account-portal) on the same host and sandbox. Use the same absolute `IDENTITY_DATABASE_PATH` outside both repositories and the same `SESSION_COOKIE_NAME` in both apps. Keep their app databases separate. Set `ACCOUNT_APP_ORIGIN=http://localhost:4200` here and `STOREFRONT_ORIGIN=http://localhost:4300` in the portal.
- Checkout works without webhooks. Set `FLINT_WEBHOOK_SECRET` to enable [signature verification](src/app/webhooks/flint/route.ts) at `POST /webhooks/flint`. For a separate service, see the [Node.js webhook receiver](https://github.com/flint-pay/node-webhook-receiver).

## Limits

- Test mode only. The example pins the beta SDK `@flintpay/node@9.0.0-beta.2`. Its API can change. Use test details and an inbox you control. The sandbox can send verification codes and receipts.
- Run one long-lived Node.js process. The app uses local SQLite files for sessions, buyer data, and checkout credentials. Replace the sample sign-in and protect stored data before adapting it for real buyers.
- Payment requires JavaScript. Wallets need a registered HTTPS domain. ACH debit requires activation, Affirm requires eligibility, and automatic tax requires a connection.
- The optional `npm run setup -- --check` creates and then cancels a $2 sandbox ACH payment intent and creates and closes a service order when supported. It is separate from the local checks.
- The store redeems gift cards and can display Flint's verification frame after repeated failed codes. It doesn't sell gift cards.

[Secure your checkout](https://developers.withflintpay.com/docs/guides/headless-checkout-security?ref=github-nextjs-headless-checkout) · [Handle declines and retries](https://developers.withflintpay.com/docs/guides/declines-and-payment-attempts?ref=github-nextjs-headless-checkout) · [Explore the Node.js storefront and cart](https://github.com/flint-pay/headless-storefront)

Adapted from the [original Cedar & Stone Next.js storefront](https://github.com/flint-pay/examples/tree/dab75c4b55cbf2080845f6e4d3b5ac5b6a780e01/headless/storefront-next) in Flint Pay examples. The original code and product illustrations are included under the [Apache License 2.0](LICENSE).
