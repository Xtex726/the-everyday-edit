/* =========================================================
   THE EVERYDAY EDIT — SITE CONFIG
   ---------------------------------------------------------
   Change your affiliate details HERE and nowhere else.
   After approval, replace "YOUR-TAG-20" with your real
   Amazon Associates tracking ID (for example: "mysite-20").
   Every Amazon link on the site reads this value.
   ========================================================= */

window.SITE_CONFIG = {
  brandName: "The Everyday Edit",
  siteUrl: "https://xtex726.github.io/the-everyday-edit/", // live GitHub Pages URL
  contactEmail: "contact@YOURDOMAIN.com", // update to a real inbox before applying

  /* ---- Amazon Associates ---- */
  associatesTag: "YOUR-TAG-20",
  amazonDomain: "www.amazon.com",

  /* ---- Secondary affiliate partners (Impact: Walmart, Target, etc.) ----
     Disabled by default. Apply through Impact.com, get approved, then set
     enabled: true and paste your Impact tracking links / banner image URLs.
     Until then, the partner strip stays hidden on every page. */
  partners: {
    enabled: false,
    heading: "More places we shop",
    note: "Partner links are clearly labeled. We may earn a commission at no extra cost to you.",
    slots: [
      {
        name: "Walmart",
        tagline: "Rollbacks and everyday essentials",
        url: "https://www.walmart.com/",
        label: "Shop Walmart",
        image: "" // optional Impact banner image URL (https://...)
      },
      {
        name: "Target",
        tagline: "Seasonal deals and home basics",
        url: "https://www.target.com/",
        label: "Shop Target",
        image: ""
      }
    ]
  }
};
