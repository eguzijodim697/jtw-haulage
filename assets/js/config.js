/* ==========================================================================
   JTW HAULAGE LTD — Site configuration
   --------------------------------------------------------------------------
   STRIPE_PUBLISHABLE_KEY: safe to expose in frontend code (it is public by
   design). Replace the placeholder below with your real key from
   https://dashboard.stripe.com/apikeys — starts with "pk_test_" or
   "pk_live_".

   Your SECRET key (sk_...) must NEVER go in this file or any frontend file.
   It belongs only in your Netlify site's Environment Variables as
   STRIPE_SECRET_KEY, where the functions in netlify/functions/ read it from
   process.env.STRIPE_SECRET_KEY.
   ========================================================================== */

window.SITE_CONFIG = {
  STRIPE_PUBLISHABLE_KEY: "pk_test_REPLACE_WITH_YOUR_STRIPE_PUBLISHABLE_KEY",
  API_BASE: "/.netlify/functions",
  COMPANY: {
    name: "JTW Haulage Ltd",
    email: "info@jtwhaulage.online",
    emailAlt: "jtwhaulage@outlook.com",
    phone: "+44 7853 156995",
    phoneAlt: "+44 7449 702289",
    address: "14 Kesteven Court, Habrough, Immingham, DN40 3AN, United Kingdom"
  }
};
