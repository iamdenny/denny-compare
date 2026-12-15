import { getPreferences } from "./consent.js";
const TTL = 180 * 86400000;
export function analyticsChoice(raw, now = Date.now()) {
  try {
    const c = JSON.parse(raw);
    return ["granted", "denied"].includes(c?.choice) &&
      Number.isFinite(c.at) &&
      c.at <= now &&
      now - c.at < TTL
      ? c.choice
      : null;
  } catch {
    return null;
  }
}
export function safePage(raw) {
  const u = new URL(raw);
  return u.origin + u.pathname;
}
export function validMeasurement(id) {
  return /^G-[A-Z0-9]{6,15}$/.test(id || "");
}
// Which comparison was used, from preset ids only. A custom second value is
// reported as "custom" without the number the user typed.
export function comparisonParams(category, first, second, custom) {
  const id = (v) => (/^[a-z0-9][a-z0-9_-]{0,40}$/.test(v || "") ? v : null);
  const cat = id(category);
  if (!cat) return {};
  const a = id(first);
  const b = custom ? "custom" : id(second);
  return a && b
    ? { category: cat, comparison_id: `${cat}:${a}-vs-${b}` }
    : { category: cat };
}
if (typeof document !== "undefined") {
  const config = JSON.parse(document.querySelector("#ad-config").textContent),
    id = location.hostname === config.siteDomain ? config.measurementId : null,
    saved = getPreferences();
  let loaded = false,
    choice = saved?.analytics === true ? "granted" : saved?.analytics === false ? "denied" : null;
  function send() {
    window.dataLayer ||= [];
    window.dataLayer.push(arguments);
  }
  function apply() {
    if (!validMeasurement(id)) return;
    window["ga-disable-" + id] = choice !== "granted";
    if (choice !== "granted" || loaded) return;
    loaded = true;
    send("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    send("consent", "update", { analytics_storage: "granted" });
    send("js", new Date());
    send("config", id, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: safePage(location.href),
      page_referrer: document.referrer ? safePage(document.referrer) : "",
      cookie_domain: location.hostname,
    });
    send("event", "page_view", {
      page_location: safePage(location.href),
      page_title: document.title,
      page_referrer: document.referrer ? safePage(document.referrer) : "",
      language: document.documentElement.lang,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(script);
  }
  window.addEventListener("denny-consent-changed", (event) => {
    const wasGranted = choice === "granted";
    choice = event.detail.analytics ? "granted" : "denied";
    apply();
    if (loaded && wasGranted && choice !== "granted")
      send("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
  });
  document.addEventListener("click", (e) => {
    if (choice !== "granted" || !loaded) return;
    if (e.target.closest("[data-discovery-link]")) send("event", "select_discovery", { page_location: safePage(location.href), language: document.documentElement.lang });
    const b = e.target.closest("button");
    if (!b) return;
    const actions = {
      print: "print_activity",
      download: "download_svg",
      "download-png": "download_png",
      share: "share_result",
      next: "quiz_next",
    };
    const event =
      actions[b.id] ||
      (b.dataset.mode
        ? "select_activity"
        : b.dataset.category
          ? "select_comparison"
          : null);
    if (event) {
      const pressed = document.querySelector(
        "[data-category][aria-pressed='true']",
      );
      const params = comparisonParams(
        b.dataset.category || pressed?.dataset.category,
        document.querySelector("#first")?.value,
        document.querySelector("#second")?.value,
        Boolean(document.querySelector("#custom")?.value),
      );
      send("event", event, {
        page_location: safePage(location.href),
        language: document.documentElement.lang,
        ...(event === "quiz_next" ? {} : params),
      });
    }
  });
  document.addEventListener("submit", (e) => {
    if (
      choice === "granted" &&
      loaded &&
      ["maker", "compare-form"].includes(e.target.id)
    )
      send("event", "tool_used", {
        tool: e.target.id,
        page_location: safePage(location.href),
        language: document.documentElement.lang,
      });
  });
  apply();
}
