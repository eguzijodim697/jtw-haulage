/* ==========================================================================
   JTW HAULAGE LTD — main.js
   Shared vanilla-JS behaviour used across all pages.
   ========================================================================== */

(function () {
  "use strict";

  var CFG = window.SITE_CONFIG || {};
  var API_BASE = CFG.API_BASE || "/.netlify/functions";

  /* ---------------- Mobile nav ---------------- */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var links = document.querySelector(".nav-links");
    if (!toggle || !links) return;
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "✕" : "☰";
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰";
      });
    });
  }

  /* ---------------- Footer year ---------------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ---------------- FAQ accordion ---------------- */
  function initFaq() {
    document.querySelectorAll(".faq-item").forEach(function (item) {
      var q = item.querySelector(".faq-q");
      if (!q) return;
      q.addEventListener("click", function () {
        var wasOpen = item.classList.contains("is-open");
        item.closest(".faq-list").querySelectorAll(".faq-item").forEach(function (i) {
          i.classList.remove("is-open");
          var btn = i.querySelector(".faq-q");
          if (btn) btn.setAttribute("aria-expanded", "false");
        });
        if (!wasOpen) {
          item.classList.add("is-open");
          q.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* ---------------- Money formatting ---------------- */
  function formatPrice(amount, currency) {
    if (amount == null) return "Quote on request";
    var value = amount / 100;
    try {
      return new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: (currency || "gbp").toUpperCase(),
        minimumFractionDigits: value % 1 === 0 ? 0 : 2
      }).format(value);
    } catch (e) {
      return "£" + value.toFixed(2);
    }
  }
  window.formatPrice = formatPrice;

  /* ---------------- API helpers ---------------- */
  function getProducts() {
    return fetch(API_BASE + "/get-products")
      .then(function (res) {
        if (!res.ok) throw new Error("Request failed (" + res.status + ")");
        return res.json();
      });
  }

  function getProduct(id) {
    return fetch(API_BASE + "/get-product?id=" + encodeURIComponent(id))
      .then(function (res) {
        if (!res.ok) throw new Error("Request failed (" + res.status + ")");
        return res.json();
      });
  }

  function createCheckout(priceId, quantity) {
    return fetch(API_BASE + "/create-checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceId: priceId, quantity: quantity || 1 })
    }).then(function (res) {
      if (!res.ok) throw new Error("Checkout could not be created (" + res.status + ")");
      return res.json();
    });
  }

  window.JTW_API = { getProducts: getProducts, getProduct: getProduct, createCheckout: createCheckout };

  /* ---------------- Skeleton rendering ---------------- */
  function renderSkeletons(container, count) {
    if (!container) return;
    var html = "";
    for (var i = 0; i < count; i++) {
      html +=
        '<div class="ticket product-card">' +
        '<div class="skeleton skeleton-card" style="height:150px;margin-bottom:1rem;"></div>' +
        '<div class="skeleton skeleton-line" style="width:70%"></div>' +
        '<div class="skeleton skeleton-line" style="width:40%"></div>' +
        '<div class="skeleton skeleton-line" style="width:90%"></div>' +
        "</div>";
    }
    container.innerHTML = html;
  }
  window.renderSkeletons = renderSkeletons;

  /* ---------------- Product card markup ---------------- */
  function productCardHTML(p) {
    var price = p.price ? formatPrice(p.price.unit_amount, p.price.currency) : "Quote on request";
    var category = (p.metadata && p.metadata.category) || "General freight";
    var img = p.images && p.images.length
      ? '<img src="' + p.images[0] + '" alt="' + escapeHtml(p.name) + '">'
      : '<span class="ph-icon">🚚</span>';
    var desc = p.description ? escapeHtml(p.description) : "Door-to-door freight service tailored to your route and load.";
    return (
      '<article class="ticket product-card" data-category="' + escapeHtml(category) + '">' +
        '<div class="ticket-img">' + img + "</div>" +
        '<div class="route-line"><span class="dot"></span><span class="bar"></span><span class="truck">🚚</span><span class="bar"></span><span class="dot dot--end"></span></div>' +
        '<span class="ticket-badge">' + escapeHtml(category) + "</span>" +
        '<h3 style="margin-top:0.6rem;">' + escapeHtml(p.name) + "</h3>" +
        "<p>" + truncate(desc, 92) + "</p>" +
        '<div class="ticket-foot">' +
          '<span class="ticket-price">' + price + (p.price ? '<span>per consignment</span>' : '') + "</span>" +
          '<a class="btn btn-primary btn-sm" href="product.html?id=' + encodeURIComponent(p.id) + '">View</a>' +
        "</div>" +
      "</article>"
    );
  }
  window.productCardHTML = productCardHTML;

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function truncate(str, n) {
    return str.length > n ? str.slice(0, n - 1).trim() + "…" : str;
  }
  window.JTW_UTIL = { escapeHtml: escapeHtml, truncate: truncate };

  /* ---------------- Contact form (Netlify Forms, JS-enhanced) ---------------- */
  function initContactForm() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = document.getElementById("contact-status");
      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }
      var data = new FormData(form);
      fetch("/", { method: "POST", body: data })
        .then(function () {
          if (status) {
            status.className = "form-success";
            status.textContent = "Thanks — your enquiry has been sent. We reply to most quote requests within one working day.";
          }
          form.reset();
        })
        .catch(function () {
          if (status) {
            status.className = "form-error";
            status.textContent = "Something went wrong sending your message. Please email " + (CFG.COMPANY ? CFG.COMPANY.email : "us") + " directly.";
          }
        })
        .finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Send enquiry"; }
        });
    });
  }

  /* ---------------- Init ---------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initYear();
    initFaq();
    initContactForm();
  });
})();
