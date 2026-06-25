// netlify/functions/get-products.js
// Returns all active Stripe Products with their default Price attached.
// Add/edit products in the Stripe Dashboard — no code changes needed here.

const Stripe = require("stripe");

exports.handler = async function (event) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json"
  };

  if (event.httpMethod !== "GET") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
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
    const params = new URLSearchParams(event.queryStringParameters || {});
    const category = params.get("category");

    const products = [];
    let hasMore = true;
    let startingAfter;

    while (hasMore) {
      const page = await stripe.products.list({
        active: true,
        limit: 100,
        starting_after: startingAfter,
        expand: ["data.default_price"]
      });
      products.push(...page.data);
      hasMore = page.has_more;
      if (hasMore) startingAfter = page.data[page.data.length - 1].id;
    }

    let mapped = products.map(mapProduct);

    if (category) {
      mapped = mapped.filter(
        (p) => (p.metadata.category || "").toLowerCase() === category.toLowerCase()
      );
    }

    // Newest first
    mapped.sort((a, b) => b.created - a.created);

    return { statusCode: 200, headers, body: JSON.stringify({ products: mapped }) };
  } catch (err) {
    console.error("get-products error:", err);
    return { statusCode: 502, headers, body: JSON.stringify({ error: "Unable to load services from Stripe." }) };
  }
};

function mapProduct(product) {
  const price = product.default_price && typeof product.default_price === "object"
    ? {
        id: product.default_price.id,
        unit_amount: product.default_price.unit_amount,
        currency: product.default_price.currency,
        recurring: product.default_price.recurring || null
      }
    : null;

  return {
    id: product.id,
    name: product.name,
    description: product.description,
    images: product.images || [],
    metadata: product.metadata || {},
    created: product.created,
    price
  };
}
