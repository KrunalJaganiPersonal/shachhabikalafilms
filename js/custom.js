(function ($) {
  "use strict";

  /* Gallery filter — sliding pill + smooth grid switch */
  function useCompactFilters() {
    return window.innerWidth < 576;
  }

  function moveFilterSlider($active) {
    var $wrap = $active.closest(".filter-pills");
    var $slider = $wrap.find(".filter-slider");
    if (!$slider.length) return;

    if (useCompactFilters()) {
      $slider.css({ opacity: 0 });
      $wrap.addClass("filter-pills--compact");
      if ($active[0] && $active[0].scrollIntoView) {
        $active[0].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
      return;
    }

    $wrap.removeClass("filter-pills--compact");
    var left = $active.position().left;
    var width = $active.outerWidth();
    $slider.css({ left: left, width: width, opacity: 1 });
  }

  function initFilterSlider() {
    var $active = $(".portfolio-filter ul li.active").first();
    if ($active.length) moveFilterSlider($active);
  }

  function switchGalleryFilter(filter) {
    var $items = $(".gallery-grid .filtr-item");
    var $show =
      filter === "all" || filter === undefined
        ? $items
        : $items.filter('[data-category="' + filter + '"]');

    $items.addClass("gallery-filter-out").removeClass("gallery-filter-in");
    setTimeout(function () {
      $items.hide().removeClass("gallery-filter-out gallery-filter-in");
      $show
        .show()
        .each(function (i, el) {
          var $el = $(el);
          $el.removeClass("gallery-filter-in");
          setTimeout(function () {
            $el.addClass("gallery-filter-in");
          }, i * 40);
        });
    }, 220);
  }

  $(".portfolio-filter ul li").on("click", function () {
    var $btn = $(this);
    if ($btn.hasClass("active")) return;

    var filter = $btn.data("filter");
    $(".portfolio-filter ul li").removeClass("active");
    $btn.addClass("active");
    moveFilterSlider($btn);
    switchGalleryFilter(filter);
  });

  initFilterSlider();
  $(window).on("resize", function () {
    initFilterSlider();
  });

  /* Header shrink on scroll */
  $(window).on("scroll", function () {
    var y = $(this).scrollTop();
    $(".main_menu").toggleClass("scrolled", y > 20);
    $(".back-to-top").toggleClass("visible", y > 400);
  });

  /* Close mobile menu after nav click */
  $(".main-menu-item .nav-link, .btn-nav-cta").on("click", function () {
    var $collapse = $("#navbarSupportedContent");
    if ($collapse.hasClass("show")) {
      $collapse.collapse("hide");
    }
  });

  /* Back to top */
  $(".back-to-top").on("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* Scroll reveal */
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );
    document.querySelectorAll(".reveal").forEach(function (el) {
      observer.observe(el);
    });

    /* Animated stat counters */
    var counterObs = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = parseInt(el.getAttribute("data-count"), 10);
          if (isNaN(target)) return;
          var duration = 1800;
          var start = 0;
          var startTime = null;

          function step(ts) {
            if (!startTime) startTime = ts;
            var progress = Math.min((ts - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(start + (target - start) * eased);
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = target;
            }
          }

          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            requestAnimationFrame(step);
          } else {
            el.textContent = target;
          }
          obs.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll(".stat_num").forEach(function (el) {
      counterObs.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("revealed");
    });
    document.querySelectorAll(".stat_num").forEach(function (el) {
      el.textContent = el.getAttribute("data-count");
    });
  }

  /* Subtle hero parallax (respect reduced motion) */
  if (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    $(".hero-banner").length
  ) {
    var $hero = $(".hero-banner");
    var ticking = false;
    $(window).on("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var offset = $(window).scrollTop() * 0.25;
        $hero.css("background-position", "center " + (50 + offset * 0.05) + "%");
        ticking = false;
      });
    });
  }
})(jQuery);
