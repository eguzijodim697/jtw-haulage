# JTW Haulage Ltd — Storefront

A static, Stripe-powered ecommerce site for JTW Haulage Ltd, built with plain HTML/CSS/JS and Netlify Functions. No frontend framework, no build step.

## What's included

- 11 pages: `index`, `products`, `product`, `about`, `contact`, `faq`, `success`, `cancel`, `privacy`, `terms`, `refund`
- 3 Netlify Functions that talk to Stripe: `get-products`, `get-product`, `create-checkout`
- Products are **never hardcoded** — they're pulled live from your Stripe Dashboard. Add, edit, or archive a product in Stripe and the site updates automatically.

## 1. Set your Stripe keys

There are two different keys — they go in two different places:

| Key | Where it goes | Notes |
|---|---|---|
| **Publishable key** (`pk_...`) | `assets/js/config.js` | Safe to expose publicly. Replace the placeholder in that file. |
| **Secret key** (`sk_...`) | Netlify → Site settings → Environment variables → `STRIPE_SECRET_KEY` | **Never** put this in any frontend file. The functions read it from `process.env.STRIPE_SECRET_KEY`. |

## 2. Add products in Stripe

In the Stripe Dashboard → Products:

- Create a product, give it a name, description, and an image (optional).
- Add a price (one-time for standard services; recurring if you want subscriptions).
- Optionally add metadata key `category` (e.g. `category = Pallet Freight`) — this powers the filter chips on the Services page.

That's it — no code changes, no redeploy needed. The site fetches products live via `get-products.js`.

## 3. Deploy to Netlify

1. Push this folder to a Git repository (GitHub/GitLab/Bitbucket), or drag-and-drop the folder into Netlify's "Deploys" tab.
2. In Netlify: **Site settings → Build & deploy** — build command and publish directory are already set in `netlify.toml`, so no changes needed.
3. In Netlify: **Site settings → Environment variables** — add `STRIPE_SECRET_KEY` with your secret key.
4. Deploy. Netlify will automatically detect and run the functions in `netlify/functions/`.

## 4. Contact form

The enquiry form on `contact.html` uses **Netlify Forms** (`data-netlify="true"`). Once deployed, submissions appear under **Site settings → Forms** in your Netlify dashboard, and you can connect email notifications there.

## 5. Local development (optional)

```bash
npm install
npx netlify dev
```

This runs the site and functions together locally (requires the [Netlify CLI](https://docs.netlify.com/cli/get-started/)). Set `STRIPE_SECRET_KEY` in a local `.env` file for local testing — never commit that file.

## File structure

```
your-store/
├── index.html / products.html / product.html
├── about.html / contact.html / faq.html
├── success.html / cancel.html
├── privacy.html / terms.html / refund.html
├── netlify.toml
├── package.json
├── assets/css/style.css
├── assets/js/config.js   ← put your publishable key here
├── assets/js/main.js
└── netlify/functions/
    ├── get-products.js
    ├── get-product.js
    └── create-checkout.js
```
