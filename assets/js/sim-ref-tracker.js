/* Common ref propagation & PII-free CTA/conversion telemetry helper across all 30 tools + portal */
(function (w, d) {
  "use strict";

  var params = new URLSearchParams(w.location.search || "");
  var modeParam = (params.get("mode") || "").toLowerCase();
  var isDemo = w.APP_FORCE_DEMO === true || modeParam === "demo" || modeParam === "embed";
  if (isDemo) {
    w.SimTelemetry = {
      isDemo: true,
      getToolId: function () { return modeParam === "embed" ? "embed" : "demo"; },
      getRef: function () { return ""; },
      getQueue: function () { return []; },
      track: function () {},
      decorateUrl: function (href) { return href; },
      decorateLinks: function () {}
    };
    return;
  }

  var SAFE_TOKEN_RE = /^[a-zA-Z0-9_.-]{1,64}$/;
  var GA4_ID_RE = /^G-[A-Z0-9]{6,16}$/;
  var CF_TOKEN_RE = /^[a-f0-9]{32}$/i;

  function sanitizeToken(val) {
    if (typeof val !== "string") return "";
    var trimmed = val.trim();
    return SAFE_TOKEN_RE.test(trimmed) ? trimmed : "";
  }

  function detectToolId() {
    var p = w.location.pathname || "/";
    var m = p.match(/\/(tool\d+-[a-z0-9-]+)\//i);
    return m ? m[1].toLowerCase() : "portal";
  }

  var TOOL_ID = detectToolId();
  var IS_PORTAL = TOOL_ID === "portal";
  var CONFIG_URL = IS_PORTAL ? "./assets/js/analytics-config.json" : "../assets/js/analytics-config.json";

  var urlRef = sanitizeToken(params.get("ref") || params.get("utm_source") || "");
  var urlUtmMedium = sanitizeToken(params.get("utm_medium") || "");
  var urlUtmCampaign = sanitizeToken(params.get("utm_campaign") || "");

  if (urlRef) {
    try {
      w.sessionStorage.setItem("sim_entry_ref", urlRef);
    } catch (_) {}
  }

  function getRef() {
    if (urlRef) return urlRef;
    try {
      return sanitizeToken(w.sessionStorage.getItem("sim_entry_ref") || "");
    } catch (_) {
      return "";
    }
  }

  var ALLOWED_EXTERNAL_HOSTS = {
    "note.com": "note",
    "miraistudy.booth.pm": "booth",
    "booth.pm": "booth",
    "saunaoyado.com": "oyado",
    "www.saunaoyado.com": "oyado",
    "kazokuoyado.com": "oyado",
    "www.kazokuoyado.com": "oyado",
    "mirai-beta-859917997044.asia-northeast1.run.app": "mirai",
    "coconala.com": "coconala"
  };

  function isTargetLink(anchor) {
    var raw = anchor.getAttribute("href");
    if (!raw || raw.charAt(0) === "#" || raw.indexOf("javascript:") === 0 || raw.indexOf("mailto:") === 0 || raw.indexOf("tel:") === 0 || raw.indexOf("data:") === 0) {
      return false;
    }
    if (anchor.hasAttribute("download")) return false;
    try {
      var resolved = new URL(raw, w.location.href);
      var m = (resolved.searchParams.get("mode") || "").toLowerCase();
      if (m === "demo" || m === "embed") return false;
      if (resolved.pathname.indexOf("standalone-demo.html") !== -1) return false;
      if (resolved.origin === w.location.origin) {
        return true;
      }
      return Boolean(ALLOWED_EXTERNAL_HOSTS[resolved.hostname]);
    } catch (_) {
      return false;
    }
  }

  function decorateUrl(href) {
    if (!href) return href;
    try {
      var u = new URL(href, w.location.href);
      var m = (u.searchParams.get("mode") || "").toLowerCase();
      if (m === "demo" || m === "embed") return href;
      var ref = getRef();
      // 直接流入でも外部送客先（note等）にはツール由来の識別refを自動付与し経路を可視化
      if (!ref && u.origin !== w.location.origin && ALLOWED_EXTERNAL_HOSTS[u.hostname]) {
        ref = TOOL_ID + "-direct";
      }
      if (!ref) return href;
      if (!u.searchParams.has("ref")) {
        u.searchParams.set("ref", ref);
      }
      return u.toString();
    } catch (_) {
      return href;
    }
  }

  function decorateLinks(root) {
    var scope = root && root.querySelectorAll ? root : d;
    var anchors = scope.querySelectorAll("a[href]");
    for (var i = 0; i < anchors.length; i += 1) {
      var a = anchors[i];
      if (!isTargetLink(a)) continue;
      var rawHref = a.getAttribute("href");
      var updated = decorateUrl(rawHref);
      if (updated && updated !== a.href) {
        a.setAttribute("href", updated);
        try {
          var uRef = new URL(updated, w.location.href).searchParams.get("ref") || "";
          if (uRef) a.setAttribute("data-ref-propagated", uRef);
        } catch (_) {}
      } else if (a.href && a.href.indexOf("ref=") !== -1) {
        var existingRef = getRef() || (TOOL_ID + "-direct");
        a.setAttribute("data-ref-propagated", existingRef);
      }
    }
  }

  function parseCtaMeta(anchor, urlObj) {
    var host = urlObj.hostname;
    var path = urlObj.pathname || "/";
    var ctaType = ALLOWED_EXTERNAL_HOSTS[host] || "other";
    var meta = {
      cta_type: ctaType,
      cta_host: host,
      cta_path: path.slice(0, 80),
      cta_slot: sanitizeToken(anchor.getAttribute("data-testid") || anchor.id || "") || "cta"
    };

    if (ctaType === "note") {
      var nm = path.match(/^\/([a-zA-Z0-9_-]+)\/n\/(n[0-9a-f]{8,16})/);
      if (nm) {
        meta.note_creator = nm[1];
        meta.note_key = nm[2];
      }
    } else if (ctaType === "booth") {
      var bm = path.match(/\/items\/(\d+)/);
      if (bm) {
        meta.booth_item_id = bm[1];
      }
    } else if (ctaType === "coconala") {
      var cm = path.match(/\/services\/(\d+)/);
      if (cm) {
        meta.coconala_service_id = cm[1];
      }
    }
    return meta;
  }

  var eventQueue = [];
  var ga4Ready = false;
  var beaconEndpoint = "";

  function sendBeaconPayload(data) {
    if (!beaconEndpoint) return;
    try {
      var body = JSON.stringify(data);
      if (w.navigator && typeof w.navigator.sendBeacon === "function") {
        var blob = new Blob([body], { type: "application/json" });
        w.navigator.sendBeacon(beaconEndpoint, blob);
      }
    } catch (_) {}
  }

  function emitToDestinations(eventName, data) {
    if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push(data);
    }
    if (typeof w.gtag === "function") {
      w.gtag("event", eventName, data);
    }
    sendBeaconPayload(data);
  }

  function track(eventName, payload) {
    var data = Object.assign({
      event: eventName,
      tool_id: TOOL_ID,
      entry_ref: getRef() || "direct",
      page_path: w.location.pathname,
      viewport_type: w.innerWidth <= 768 ? "mobile" : "desktop"
    }, payload || {});

    if (urlUtmMedium && !data.utm_medium) data.utm_medium = urlUtmMedium;
    if (urlUtmCampaign && !data.utm_campaign) data.utm_campaign = urlUtmCampaign;

    eventQueue.push(data);
    if (eventQueue.length > 50) eventQueue.shift();
    emitToDestinations(eventName, data);
  }

  function bootstrapGa4(measurementId) {
    if (ga4Ready || !GA4_ID_RE.test(measurementId)) return;
    ga4Ready = true;
    w.dataLayer = w.dataLayer || [];
    if (typeof w.gtag !== "function") {
      w.gtag = function () { w.dataLayer.push(arguments); };
    }
    w.gtag("js", new Date());
    w.gtag("config", measurementId, {
      anonymize_ip: true,
      send_page_view: false
    });

    var script = d.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
    (d.head || d.documentElement).appendChild(script);

    // Flush queued events captured before GA4 script initialized
    for (var i = 0; i < eventQueue.length; i += 1) {
      w.gtag("event", eventQueue[i].event, eventQueue[i]);
    }
  }

  function loadAnalyticsConfig() {
    var inlineCfg = w.SIM_ANALYTICS_CONFIG;
    if (inlineCfg && typeof inlineCfg === "object") {
      applyConfig(inlineCfg);
      return;
    }
    if (typeof w.fetch !== "function") return;
    w.fetch(CONFIG_URL, { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cfg) { if (cfg) applyConfig(cfg); })
      .catch(function () {});
  }

  var cfBeaconLoaded = false;
  function bootstrapCloudflareBeacon(token) {
    if (cfBeaconLoaded || !CF_TOKEN_RE.test(token)) return;
    cfBeaconLoaded = true;
    var script = d.createElement("script");
    script.defer = true;
    script.src = "https://static.cloudflareinsights.com/beacon.min.js";
    script.setAttribute("data-cf-beacon", JSON.stringify({ token: token }));
    (d.head || d.documentElement).appendChild(script);
  }

  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    if (typeof cfg.cloudflareBeaconToken === "string" && CF_TOKEN_RE.test(cfg.cloudflareBeaconToken.trim())) {
      bootstrapCloudflareBeacon(cfg.cloudflareBeaconToken.trim());
    }
    if (typeof cfg.beaconEndpoint === "string" && cfg.beaconEndpoint.indexOf("https://") === 0) {
      beaconEndpoint = cfg.beaconEndpoint.trim();
    }
    if (typeof cfg.ga4MeasurementId === "string" && GA4_ID_RE.test(cfg.ga4MeasurementId.trim())) {
      bootstrapGa4(cfg.ga4MeasurementId.trim());
    }
  }

  var resultTracked = false;
  function checkResultVisible() {
    if (IS_PORTAL || resultTracked) return;
    var res = d.querySelector("#resultSection, #result-section, #resultArea, .result-section");
    if (!res || res.hidden || res.classList.contains("hidden")) return;
    try {
      var st = w.getComputedStyle(res);
      if (st.display === "none" || st.visibility === "hidden") return;
      var rect = res.getBoundingClientRect();
      if (rect.height < 120) return;
    } catch (_) {
      return;
    }
    resultTracked = true;
    var routeEl = res.querySelector("[data-route-id]");
    var routeId = routeEl ? sanitizeToken(routeEl.getAttribute("data-route-id") || "") : "";
    track("sim_result_view", {
      route_id: routeId || "default"
    });
  }

  function init() {
    loadAnalyticsConfig();
    decorateLinks(d);
    checkResultVisible();

    if (typeof MutationObserver === "function" && d.body) {
      var mo = new MutationObserver(function (mutations) {
        var shouldCheckResult = false;
        for (var i = 0; i < mutations.length; i += 1) {
          var m = mutations[i];
          if (m.type === "attributes") {
            if (m.attributeName === "href" && m.target && m.target.tagName === "A") {
              decorateLinks(m.target.parentElement || d);
            } else {
              shouldCheckResult = true;
            }
            continue;
          }
          var added = m.addedNodes;
          for (var j = 0; j < added.length; j += 1) {
            var node = added[j];
            if (node && node.nodeType === 1) {
              shouldCheckResult = true;
              if (node.tagName === "A") {
                decorateLinks(node.parentElement || d);
              } else if (node.querySelector && node.querySelector("a[href]")) {
                decorateLinks(node);
              }
            }
          }
        }
        if (shouldCheckResult) checkResultVisible();
      });
      mo.observe(d.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "style", "href"] });
    }

    d.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
      if (!a) return;
      try {
        var u = new URL(a.href, w.location.href);
        if (u.hostname === "ck.jp.ap.valuecommerce.com") {
          track("sim_cta_click", {
            cta_type: "vc_direct",
            cta_host: u.hostname,
            vc_sid: sanitizeToken(u.searchParams.get("sid") || ""),
            vc_pid: sanitizeToken(u.searchParams.get("pid") || ""),
            cta_slot: "vc_direct"
          });
          return;
        }
      } catch (_) {}
      if (!isTargetLink(a)) return;
      decorateLinks(a.parentElement || d);
      try {
        var u2 = new URL(a.href);
        if (u2.origin !== w.location.origin) {
          track("sim_cta_click", parseCtaMeta(a, u2));
        }
      } catch (_) {}
    });

    track("sim_page_view", { has_ref: Boolean(getRef()) });
  }

  w.SimTelemetry = {
    isDemo: false,
    getToolId: function () { return TOOL_ID; },
    getRef: getRef,
    getQueue: function () { return eventQueue.slice(); },
    track: track,
    decorateUrl: decorateUrl,
    decorateLinks: decorateLinks
  };

  if (d.readyState === "loading") {
    d.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
