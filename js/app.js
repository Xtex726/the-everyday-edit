/* =========================================================
   The Everyday Edit — site behaviour
   - Builds every Amazon link from SITE_CONFIG (tag in one place)
   - Renders secondary partner slots only when enabled
   - Category filter + search on the guide index
   - Mobile navigation
   No dependencies. Vanilla JS.
   ========================================================= */

(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var PLACEHOLDER = /YOUR-TAG|YOURDOMAIN|YOUR-SITE|example\.com/i;

  function isConfigured(value) {
    return typeof value === "string" && value.trim() !== "" && !PLACEHOLDER.test(value);
  }

  function amazonBase() {
    return "https://" + (cfg.amazonDomain || "www.amazon.com");
  }

  function buildAmazonUrl(query, asin) {
    var url;
    if (asin) {
      url = amazonBase() + "/dp/" + encodeURIComponent(asin);
    } else {
      url = amazonBase() + "/s?k=" + encodeURIComponent(query || "");
    }
    if (isConfigured(cfg.associatesTag)) {
      url += (url.indexOf("?") === -1 ? "?" : "&") + "tag=" + encodeURIComponent(cfg.associatesTag.trim());
    }
    return url;
  }

  /* ---------- Amazon links ---------- */

  function initAmazonLinks() {
    var links = document.querySelectorAll("a[data-amazon], a[data-amazon-dp]");
    Array.prototype.forEach.call(links, function (link) {
      var query = link.getAttribute("data-amazon");
      var asin = link.getAttribute("data-amazon-dp");
      link.setAttribute("href", buildAmazonUrl(query, asin));
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "sponsored nofollow noopener");
      if (!isConfigured(cfg.associatesTag)) {
        link.setAttribute("data-tag-status", "pending");
        link.setAttribute("title", "Affiliate tag not configured yet — add it in js/config.js");
      }
    });
  }

  /* ---------- Config text (email, site name, year) ---------- */

  function initConfigText() {
    var emailTargets = document.querySelectorAll("[data-site-email]");
    Array.prototype.forEach.call(emailTargets, function (el) {
      var email = isConfigured(cfg.contactEmail) ? cfg.contactEmail.trim() : "";
      if (!email) return;
      if (el.tagName === "A") {
        el.setAttribute("href", "mailto:" + email);
        el.textContent = email;
      } else {
        el.textContent = email;
      }
    });

    var years = document.querySelectorAll("[data-year]");
    Array.prototype.forEach.call(years, function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------- Secondary partner slots ---------- */

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initPartners() {
    var hosts = document.querySelectorAll("[data-partner-slots]");
    if (!hosts.length) return;

    var partners = cfg.partners || {};
    var slots = Array.isArray(partners.slots) ? partners.slots.filter(function (s) {
      return s && s.name && s.url && !PLACEHOLDER.test(s.url);
    }) : [];

    if (!partners.enabled || !slots.length) {
      Array.prototype.forEach.call(hosts, function (host) {
        host.hidden = true;
      });
      return;
    }

    Array.prototype.forEach.call(hosts, function (host) {
      var html = '<div class="container">';
      if (partners.heading) {
        html += '<div class="section-head"><div><p class="section-kicker">Partner offers</p><h2>' + escapeHtml(partners.heading) + "</h2></div></div>";
      }
      html += '<div class="partner-grid">';
      slots.forEach(function (slot) {
        html += '<div class="partner-card">';
        html += "<div>";
        if (slot.image) {
          html += '<img src="' + escapeHtml(slot.image) + '" alt="' + escapeHtml(slot.name) + '" loading="lazy" style="max-height:60px;width:auto;margin-bottom:10px;">';
        }
        html += "<h3>" + escapeHtml(slot.name) + "</h3>";
        if (slot.tagline) html += "<p>" + escapeHtml(slot.tagline) + "</p>";
        html += "</div>";
        html += '<a class="btn btn-sm btn-ghost" href="' + escapeHtml(slot.url) + '" target="_blank" rel="sponsored nofollow noopener">' + escapeHtml(slot.label || "Visit " + slot.name) + "</a>";
        html += "</div>";
      });
      html += "</div>";
      if (partners.note) {
        html += '<p class="partner-note">' + escapeHtml(partners.note) + "</p>";
      }
      html += "</div>";
      host.innerHTML = html;
      host.hidden = false;
    });
  }

  /* ---------- Mobile navigation ---------- */

  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".main-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    });
  }

  /* ---------- Guide index: filter + search ---------- */

  function initGuideFilter() {
    var grid = document.getElementById("post-grid");
    if (!grid || !Array.isArray(window.POSTS)) return;

    var input = document.getElementById("search-input");
    var chips = document.querySelectorAll("[data-filter]");
    var count = document.getElementById("result-count");
    var empty = document.getElementById("empty-state");
    var prefix = grid.getAttribute("data-prefix") || "";

    var params = new URLSearchParams(window.location.search);
    var state = {
      category: (params.get("category") || params.get("cat") || "all").toLowerCase(),
      query: ""
    };

    var validCats = ["all", "everyday", "home", "driver", "tech"];
    if (validCats.indexOf(state.category) === -1) state.category = "all";

    function coverFor(post) {
      if (post && post.image) return prefix + post.image;
      return prefix + "assets/cover-" + (post ? post.category : "everyday") + ".svg";
    }

    function altFor(post) {
      return post && post.imageAlt ? escapeHtml(post.imageAlt) : "";
    }

    function cardHtml(post) {
      var href = prefix + "posts/" + post.slug + ".html";
      var haystack = [post.title, post.excerpt, post.categoryLabel, (post.keywords || []).join(" ")].join(" ").toLowerCase();
      return (
        '<article class="post-card cat-' + post.category + '" data-category="' + post.category + '" data-search="' + escapeHtml(haystack) + '">' +
          '<a class="post-thumb" href="' + href + '" aria-hidden="true" tabindex="-1">' +
            '<span class="cat-pill cat-' + post.category + ' post-cat">' + escapeHtml(post.categoryLabel) + "</span>" +
            '<img src="' + coverFor(post) + '" alt="' + altFor(post) + '" loading="lazy" width="1200" height="675">' +
          "</a>" +
          '<div class="post-body">' +
            "<h3><a href=\"" + href + "\">" + escapeHtml(post.title) + "</a></h3>" +
            '<p class="post-excerpt">' + escapeHtml(post.excerpt) + "</p>" +
            '<div class="post-meta">' +
              "<span>" + escapeHtml(post.dateLabel) + "</span>" +
              "<span>·</span>" +
              "<span>" + escapeHtml(post.readTime) + " min read</span>" +
              '<a class="post-more" href="' + href + '">Read guide →</a>' +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }

    function applyFilter() {
      var q = state.query.trim().toLowerCase();
      var visible = 0;
      grid.innerHTML = window.POSTS.map(cardHtml).join("");

      var cards = grid.querySelectorAll(".post-card");
      Array.prototype.forEach.call(cards, function (card) {
        var catOk = state.category === "all" || card.getAttribute("data-category") === state.category;
        var text = card.getAttribute("data-search") || "";
        var queryOk = !q || q.split(/\s+/).every(function (term) {
          return text.indexOf(term) !== -1;
        });
        var show = catOk && queryOk;
        card.classList.toggle("is-hidden", !show);
        if (show) visible += 1;
      });

      Array.prototype.forEach.call(chips, function (chip) {
        var active = chip.getAttribute("data-filter") === state.category;
        chip.classList.toggle("is-active", active);
        chip.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (count) {
        var total = window.POSTS.length;
        count.textContent = visible === total
          ? "Showing all " + total + " buying guides"
          : "Showing " + visible + " of " + total + " buying guides";
      }

      if (empty) {
        empty.classList.toggle("is-visible", visible === 0);
      }
    }

    Array.prototype.forEach.call(chips, function (chip) {
      chip.addEventListener("click", function () {
        state.category = chip.getAttribute("data-filter") || "all";
        var nextUrl = window.location.pathname + (state.category === "all" ? "" : "?category=" + state.category);
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", nextUrl);
        }
        applyFilter();
      });
    });

    if (input) {
      input.addEventListener("input", function () {
        state.query = input.value || "";
        applyFilter();
      });
    }

    applyFilter();
    grid.setAttribute("data-js-ready", "true");
  }

  function onReady(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  onReady(function () {
    initAmazonLinks();
    initConfigText();
    initPartners();
    initNav();
    initGuideFilter();
  });
})();
