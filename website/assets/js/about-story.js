(function () {
  if (!("IntersectionObserver" in window)) {
    return;
  }

  document.querySelectorAll("[data-fpi-story]").forEach(function (root) {
    var scenes = Array.prototype.slice.call(root.querySelectorAll("[data-story-scene]"));
    var figures = Array.prototype.slice.call(root.querySelectorAll(".fpi-story__scene-art"));
    var dots = Array.prototype.slice.call(root.querySelectorAll("[data-story-dot]"));
    var caption = root.querySelector("[data-story-caption]");
    var current = null;

    function show(scene) {
      var id = scene.getAttribute("data-story-scene");
      if (!id || id === current) {
        return;
      }
      current = id;
      var figureId = scene.getAttribute("data-story-figure") || id;
      figures.forEach(function (figure) {
        figure.classList.toggle("is-active", figure.getAttribute("data-story-figure") === figureId);
      });
      dots.forEach(function (dot) {
        dot.classList.toggle("is-active", dot.getAttribute("data-story-dot") === id);
      });
      var heading = scene.querySelector("h2, .fpi-story__marker");
      if (caption && heading) {
        caption.textContent = heading.textContent;
      }
    }

    var visible = new Map();
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible.set(entry.target, entry.isIntersecting ? entry.intersectionRect.height : 0);
        });
        var best = null;
        var bestHeight = 0;
        scenes.forEach(function (scene) {
          var height = visible.get(scene) || 0;
          if (height > bestHeight) {
            bestHeight = height;
            best = scene;
          }
        });
        if (best) {
          show(best);
        }
      },
      { rootMargin: "-30% 0px -40% 0px", threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] }
    );

    function syncToVisibleScene() {
      if (root.closest("[hidden]")) {
        return;
      }
      current = null;
      var best = null;
      var bestHeight = 0;
      scenes.forEach(function (scene) {
        var rect = scene.getBoundingClientRect();
        var height = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
        if (height > bestHeight) {
          bestHeight = height;
          best = scene;
        }
      });
      if (best || scenes[0]) {
        show(best || scenes[0]);
      }
    }

    scenes.forEach(function (scene) {
      observer.observe(scene);
    });

    document.addEventListener("about-panel-change", syncToVisibleScene);
    syncToVisibleScene();
  });
})();
