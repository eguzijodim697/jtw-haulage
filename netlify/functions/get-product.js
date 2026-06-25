// netlify/functions/get-product.js
// Returns a single Stripe Product (with default price + all active prices)
// for the product detail page. Usage: /.netlify/functions/get-product?id=prod_XXXX

const Stripe = require("stripe");

exports.handler = async function (event) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json"
  };

  if (event.httpMethod !== "GET") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const id = (event.queryStringParameters || {}).id;
  if (!id) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Missing required query parameter: id" }) };
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "STRIPE_SECRET_KEY is not configured in Netlify environment variables." })
    };
  }

  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

  try {
    const product = await stripe.products.retrieve(id, { expand: ["default_price"] });

    if (!product.active) {
      return { statusCode: 404, headers, body: JSON.stringify({ error: "This service is no longer available." }) };
    }

    const pricesList = await stripe.prices.list({ product: id, active: true, limit: 20 });

    const price = product.default_price && typeof product.default_price === "object"
      ? {
          id: product.default_price.id,
          unit_amount: product.default_price.unit_amount,
          currency: product.default_price.currency,
          recurring: product.default_price.recurring || null
        }
      : null;

    const prices = pricesList.data.map((p) => ({
      id: p.id,
      unit_amount: p.unit_amount,
      currency: p.currency,
      recurring: p.recurring || null,
      nickname: p.nickname
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        product: {
          id: product.id,
          name: product.name,
          description: product.description,
          images: product.images || [],
          metadata: product.metadata || {},
          price,
          prices
        }
      })
    };
  } catch (err) {
    console.error("get-product error:", err);
    if (err.statusCode === 404 || (err.raw && err.raw.statusCode === 404)) {
      return { statusCode: 404, headers, body: JSON.stringify({ error: "Service not found." }) };
    }
    return { statusCode: 502, headers, body: JSON.stringify({ error: "Unable to load this service from Stripe." }) };
  }
};
