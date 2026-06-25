// netlify/functions/create-checkout.js
// Creates a Stripe Hosted Checkout Session for a given priceId + quantity.
// POST body: { "priceId": "price_XXXX", "quantity": 1 }

const Stripe = require("stripe");

exports.handler = async function (event) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json"
  };

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "STRIPE_SECRET_KEY is not configured in Netlify environment variables." })
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch (e) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid JSON body." }) };
  }

  const { priceId } = payload;
  let quantity = parseInt(payload.quantity, 10);
  if (!priceId) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Missing required field: priceId" }) };
  }
  if (!quantity || quantity < 1) quantity = 1;
  if (quantity > 99) quantity = 99;

  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

  // Resolve the site URL for redirect targets — works on Netlify previews,
  // branch deploys and production without any hardcoding.
  const origin =
    event.headers.origin ||
    (process.env.URL ? process.env.URL : null) ||
    "http://localhost:8888";

  try {
    const price = await stripe.prices.retrieve(priceId);

    const session = await stripe.checkout.sessions.create({
      mode: price.recurring ? "subscription" : "payment",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity }],
      success_url: `${origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cancel.html`,
      billing_address_collection: "auto",
      shipping_address_collection: { allowed_countries: ["GB", "IE", "FR", "DE", "NL", "BE", "ES", "IT", "PL"] }
    });

    return { statusCode: 200, headers, body: JSON.stringify({ url: session.url, id: session.id }) };
  } catch (err) {
    console.error("create-checkout error:", err);
    return { statusCode: 502, headers, body: JSON.stringify({ error: "Unable to start checkout. Please try again." }) };
  }
};
