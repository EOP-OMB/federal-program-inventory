(function () {
  var nav = document.getElementById("about-nav");
  if (!nav) {
    return;
  }

  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-about-panel]"));
  var tabs = Array.prototype.slice.call(nav.querySelectorAll("[data-about-tab]"));
  var tabHashes = {
    overview: true,
    timeline: true,
    "terms-concepts": true,
    terms: true,
    "fpi-taxonomy": true,
  };

  function panelKeyFromHash(hash) {
    var id = (hash || "").replace(/^#/, "");
    if (!id || id === "overview") {
      return "overview";
    }
    var target = document.getElementById(id);
    if (!target) {
      return "overview";
    }
    var panel = target.closest("[data-about-panel]");
    return panel ? panel.getAttribute("data-about-panel") : "overview";
  }

  function activate(hash, scrollMode) {
    var id = (hash || "").replace(/^#/, "");
    var key = panelKeyFromHash(hash);

    panels.forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-about-panel") !== key;
    });

    tabs.forEach(function (tab) {
      if (tab.getAttribute("data-about-tab") === key) {
        tab.setAttribute("aria-current", "page");
      } else {
        tab.removeAttribute("aria-current");
      }
    });

    if (scrollMode === "nav") {
      nav.scrollIntoView({ block: "start" });
    } else if (scrollMode === "deep" && id && !tabHashes[id]) {
      var target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ block: "start" });
      }
    }

    document.dispatchEvent(new CustomEvent("about-panel-change"));
  }

  activate(window.location.hash, "deep");

  window.addEventListener("hashchange", function () {
    var id = (window.location.hash || "").replace(/^#/, "");
    activate(window.location.hash, !id || tabHashes[id] ? "nav" : "deep");
  });

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function (event) {
      var href = tab.getAttribute("href") || "";
      if (href === window.location.hash) {
        event.preventDefault();
        activate(href, "nav");
      }
    });
  });
})();
