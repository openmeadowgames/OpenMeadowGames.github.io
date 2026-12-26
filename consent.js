/* Cookie choice for openmeadowgames.com.
   Google Analytics only loads after the visitor clicks Accept. The choice is kept in localStorage
   ("omg_consent" = "granted" | "denied"). "Cookie settings" in every footer opens the banner again. */
(function () {
  var KEY = "omg_consent";
  var GA_ID = "G-NBWSTQCE01";
  // translated pages set window.omgConsentText before this file: [label, question, policy link, yes, no]
  var TXT = window.omgConsentText || ["Cookie choice", "Can we use Google Analytics cookies to count visits and see which pages people read? Nothing is loaded unless you say yes.", "Privacy Policy", "Accept", "Decline"];

  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadAnalytics() {
    if (window.__omgAnalytics) return;
    window.__omgAnalytics = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
  }

  function clearAnalyticsCookies() {
    var host = location.hostname;
    var domains = ["", host, "." + host, "." + host.replace(/^www\./, "")];
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (name === "_ga" || name.indexOf("_ga_") === 0 || name === "_gid" || name === "_gat") {
        domains.forEach(function (d) {
          document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : "");
        });
      }
    });
  }

  function addStyles() {
    if (document.getElementById("omg-consent-css")) return;
    var st = document.createElement("style");
    st.id = "omg-consent-css";
    st.textContent =
      "#omg-consent{position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:9999;max-width:560px;margin:0 auto;" +
      "background:#F2EDE4;color:#2C4A2E;border:1px solid rgba(44,74,46,0.25);border-radius:10px;padding:1rem 1.2rem;" +
      "box-shadow:0 6px 24px rgba(0,0,0,0.18);font-family:'DM Sans',sans-serif;font-size:0.95rem;line-height:1.5}" +
      "#omg-consent p{margin:0 0 0.8rem}" +
      "#omg-consent a{color:#2C4A2E;text-decoration:underline}" +
      "#omg-consent .omg-row{display:flex;gap:0.6rem;flex-wrap:wrap}" +
      "#omg-consent button{font:inherit;font-weight:500;padding:0.5rem 1.1rem;border-radius:6px;cursor:pointer;" +
      "border:1px solid #2C4A2E;background:#2C4A2E;color:#F2EDE4}" +
      "#omg-consent button:focus-visible,.omg-cookie-link:focus-visible{outline:3px solid #C8A84B;outline-offset:2px}" +
      ".omg-cookie-link{background:none;border:none;padding:0;font:inherit;color:#C8A84B;text-decoration:underline;cursor:pointer}";
    document.head.appendChild(st);
  }

  function showBanner(focus) {
    addStyles();
    var old = document.getElementById("omg-consent");
    if (old) old.remove();
    var box = document.createElement("div");
    box.id = "omg-consent";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", TXT[0]);
    box.innerHTML =
      "<p>" + TXT[1] +
      " <a href=\"/privacy/\">" + TXT[2] + "</a></p>" +
      "<div class=\"omg-row\"><button type=\"button\" data-c=\"granted\">" + TXT[3] + "</button>" +
      "<button type=\"button\" data-c=\"denied\">" + TXT[4] + "</button></div>";
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-c]");
      if (!b) return;
      var was = getChoice();
      setChoice(b.getAttribute("data-c"));
      box.remove();
      if (b.getAttribute("data-c") === "granted") {
        loadAnalytics();
      } else if (was === "granted") {
        clearAnalyticsCookies();
        location.reload();   // analytics was already running on this page: reload without it
      }
    });
    document.body.appendChild(box);
    if (focus === true) box.querySelector("button").focus({ preventScroll: true });
  }

  window.omgCookieSettings = function () { showBanner(true); };

  var choice = getChoice();
  if (choice === "granted") {
    loadAnalytics();
  } else if (choice !== "denied") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showBanner);
    else showBanner();
  }
})();
