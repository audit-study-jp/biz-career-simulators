/* Common ref parameter propagation & lightweight telemetry helper (no external dependency) */
(function (w, d) {
  "use strict";

  var params = new URLSearchParams(w.location.search || "");
  var isDemo = w.APP_FORCE_DEMO === true || params.get("mode") === "demo";
  if (isDemo) {
    w.SimTelemetry = {
      isDemo: true,
      getRef: function () { return ""; },
      track: function () {},
      decorateUrl: function (href) { return href; }
    };
    return;
  }

  var SAFE_REF_RE = /^[a-zA-Z0-9_.-]{1,64}$/;
  function sanitizeRef(val) {
    if (typeof val !== "string") return "";
    var trimmed = val.trim();
    return SAFE_REF_RE.test(trimmed) ? trimmed : "";
  }

  var urlRef = sanitizeRef(params.get("ref") || params.get("utm_source") || "");
  if (urlRef) {
    try {
      w.sessionStorage.setItem("sim_entry_ref", urlRef);
    } catch (_) {}
  }

  function getRef() {
    if (urlRef) return urlRef;
    try {
      return sanitizeRef(w.sessionStorage.getItem("sim_entry_ref") || "");
    } catch (_) {
      return "";
    }
  }

  var ALLOWED_EXTERNAL_HOSTS = {
    "note.com": true,
    "miraistudy.booth.pm": true,
    "booth.pm": true,
    "saunaoyado.com": true,
    "www.saunaoyado.com": true,
    "kazokuoyado.com": true,
    "www.kazokuoyado.com": true,
    "mirai-beta-859917997044.asia-northeast1.run.app": true,
    "coconala.com": true
  };

  function isTargetLink(anchor) {
    var raw = anchor.getAttribute("href");
    if (!raw || raw.charAt(0) === "#" || raw.indexOf("javascript:") === 0 || raw.indexOf("mailto:") === 0 || raw.indexOf("tel:") === 0 || raw.indexOf("data:") === 0) {
      return false;
    }
    if (anchor.hasAttribute("download")) return false;
    try {
      var resolved = new URL(raw, w.location.href);
      if (resolved.searchParams.get("mode") === "demo") return false;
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
    var ref = getRef();
    if (!ref || !href) return href;
    try {
      var u = new URL(href, w.location.href);
      if (u.searchParams.get("mode") === "demo") return href;
      if (!u.searchParams.has("ref")) {
        u.searchParams.set("ref", ref);
      }
      return u.toString();
    } catch (_) {
      return href;
    }
  }

  function decorateLinks(root) {
    var ref = getRef();
    if (!ref) return;
    var scope = root && root.querySelectorAll ? root : d;
    var anchors = scope.querySelectorAll("a[href]");
    for (var i = 0; i < anchors.length; i += 1) {
      var a = anchors[i];
      if (!isTargetLink(a)) continue;
      var updated = decorateUrl(a.getAttribute("href"));
      if (updated && updated !== a.href) {
        a.setAttribute("href", updated);
        a.setAttribute("data-ref-propagated", ref);
      } else if (a.href && a.href.indexOf("ref=") !== -1) {
        a.setAttribute("data-ref-propagated", ref);
      }
    }
  }

  function track(eventName, payload) {
    var data = Object.assign({
      event: eventName,
      entry_ref: getRef() || "direct",
      page_path: w.location.pathname
    }, payload || {});
    if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push(data);
    }
    if (typeof w.gtag === "function") {
      w.gtag("event", eventName, data);
    }
  }

  function init() {
    decorateLinks(d);
    if (typeof MutationObserver === "function" && d.body) {
      var mo = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i += 1) {
          var added = mutations[i].addedNodes;
          for (var j = 0; j < added.length; j += 1) {
            var node = added[j];
            if (node && node.nodeType === 1) {
              if (node.tagName === "A") {
                decorateLinks(node.parentElement || d);
              } else if (node.querySelector && node.querySelector("a[href]")) {
                decorateLinks(node);
              }
            }
          }
        }
      });
      mo.observe(d.body, { childList: true, subtree: true });
    }

    d.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
      if (!a || !isTargetLink(a)) return;
      decorateLinks(a.parentElement || d);
      try {
        var u = new URL(a.href);
        if (u.origin !== w.location.origin) {
          track("sim_cta_click", {
            cta_host: u.hostname,
            cta_path: u.pathname.slice(0, 80)
          });
        }
      } catch (_) {}
    });

    track("sim_page_ready", { has_ref: Boolean(getRef()) });
  }

  w.SimTelemetry = {
    isDemo: false,
    getRef: getRef,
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
