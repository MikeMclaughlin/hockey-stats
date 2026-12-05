(function (root) {
  "use strict";

  // Collapsible panels (<details>) remember open/closed per page in
  // localStorage. Only a user toggle (summary click or keyboard) is saved,
  // so renders and Expand all / Collapse all do not write per-panel keys.
  var PREFIX = "hs-panel:";
  var page = (document.body && document.body.getAttribute("data-page")) || location.pathname.replace(/[^a-z0-9]+/gi, "") || "home";

  function keyOf(det) {
    if (!det || det.tagName !== "DETAILS") return null;
    var k = det.getAttribute("data-panel") || det.id;
    if (!k) {
      var sum = det.querySelector("summary");
      k = sum ? String(sum.getAttribute("data-panel-label") || sum.textContent || "").trim().split("\n")[0].trim().slice(0, 60) : "";
    }
    return k ? PREFIX + page + ":" + k : null;
  }

  function read(key) {
    try {
      var v = localStorage.getItem(key);
      return v === "1" ? true : v === "0" ? false : null;
    } catch (e) { return null; }
  }

  function write(key, open) {
    try { localStorage.setItem(key, open ? "1" : "0"); } catch (e) {}
  }

  function stored(det) {
    var key = keyOf(det);
    return key ? read(key) : null;
  }

  function restore(scope) {
    var list = [];
    if (scope && scope.tagName === "DETAILS") list.push(scope);
    if (scope && scope.querySelectorAll) list = list.concat(Array.prototype.slice.call(scope.querySelectorAll("details")));
    list.forEach(function (det) {
      if (det.hasAttribute("data-panel-skip")) return;
      var v = stored(det);
      if (v != null && det.open !== v) det.open = v;
    });
  }

  // Remove every saved key for this page that starts with the given panel key prefix.
  function clear(panelPrefix) {
    var want = PREFIX + page + ":" + (panelPrefix || "");
    try {
      var drop = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(want) === 0) drop.push(k);
      }
      drop.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }

  document.addEventListener("click", function (e) {
    var sum = e.target && e.target.closest ? e.target.closest("summary") : null;
    if (!sum) return;
    var det = sum.parentElement;
    if (!det || det.tagName !== "DETAILS" || det.hasAttribute("data-panel-skip")) return;
    var key = keyOf(det);
    if (!key) return;
    // The click runs before the browser toggles the panel.
    write(key, !det.open);
  }, true);

  function boot() {
    restore(document.body);
    if (!root.MutationObserver) return;
    new MutationObserver(function (records) {
      records.forEach(function (r) {
        Array.prototype.forEach.call(r.addedNodes || [], function (n) {
          if (n.nodeType === 1) restore(n);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  function storedKey(panelKey) {
    return read(PREFIX + page + ":" + panelKey);
  }

  root.HockeyPanels = { stored: stored, storedKey: storedKey, restore: restore, clear: clear, keyOf: keyOf };
})(typeof window !== "undefined" ? window : this);
