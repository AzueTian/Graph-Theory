/* ==========================================================================
   Graph Theory — E-Portfolio
   Vanilla JavaScript. No dependencies.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme ---------- */
  var THEME_KEY = "gt-theme";
  var themeColor = document.querySelector('meta[name="theme-color"]');

  function storedTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (error) {
      return null;
    }
  }

  function setTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (themeColor) themeColor.setAttribute("content", theme === "dark" ? "#0c0a12" : "#f5f2ea");

    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    });

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (error) {
        /* Storage can be unavailable in private mode. */
      }
    }

    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: theme } }));
  }

  setTheme(root.getAttribute("data-theme") || "light", false);

  document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });
  });

  var systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  if (systemTheme.addEventListener) {
    systemTheme.addEventListener("change", function (event) {
      if (!storedTheme()) setTheme(event.matches ? "dark" : "light", false);
    });
  }

  /* ---------- Accent color theme ---------- */
  var ACCENT_KEY = "gt-accent";
  var VALID_ACCENTS = ["violet", "blue", "emerald", "rose", "amber", "teal"];
  var accentPickers = Array.prototype.slice.call(document.querySelectorAll("[data-accent-picker]"));

  function setAccent(accent, persist) {
    var choice = VALID_ACCENTS.indexOf(accent) !== -1 ? accent : "violet";
    if (choice === "violet") root.removeAttribute("data-accent");
    else root.setAttribute("data-accent", choice);

    document.querySelectorAll("[data-accent-option]").forEach(function (swatch) {
      var active = swatch.getAttribute("data-accent-option") === choice;
      swatch.classList.toggle("is-active", active);
      swatch.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (persist) {
      try {
        localStorage.setItem(ACCENT_KEY, choice);
      } catch (error) {
        /* Storage can be unavailable in private mode. */
      }
    }

    document.dispatchEvent(new CustomEvent("themechange", { detail: { accent: choice } }));
  }

  function closeAllAccentPopovers(exceptPicker) {
    accentPickers.forEach(function (picker) {
      if (picker === exceptPicker) return;
      var btn = picker.querySelector("[data-accent-toggle]");
      var pop = picker.querySelector("[data-accent-popover]");
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (pop) {
        pop.classList.remove("is-open");
        pop.hidden = true;
      }
    });
  }

  setAccent(root.getAttribute("data-accent") || "violet", false);

  accentPickers.forEach(function (picker) {
    var toggle = picker.querySelector("[data-accent-toggle]");
    var popover = picker.querySelector("[data-accent-popover]");
    if (!toggle || !popover) return;

    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      var willOpen = popover.hidden;
      closeAllAccentPopovers(picker);
      if (willOpen) {
        popover.hidden = false;
        toggle.setAttribute("aria-expanded", "true");
        window.requestAnimationFrame(function () {
          popover.classList.add("is-open");
        });
      } else {
        popover.classList.remove("is-open");
        popover.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    popover.querySelectorAll("[data-accent-option]").forEach(function (swatch) {
      swatch.addEventListener("click", function () {
        setAccent(swatch.getAttribute("data-accent-option"), true);
        closeAllAccentPopovers();
      });
    });
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest("[data-accent-picker]")) {
      closeAllAccentPopovers();
    }
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeAllAccentPopovers();
  });

  /* ---------- Header, progress, scrollspy ---------- */
  var header = document.querySelector(".site-header");
  var progress = document.querySelector(".progress");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
    }
    ticking = false;
  }

  function requestScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }

  window.addEventListener("scroll", requestScroll, { passive: true });
  window.addEventListener("resize", requestScroll, { passive: true });
  onScroll();

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  if (navLinks.length && "IntersectionObserver" in window) {
    var linkFor = {};
    navLinks.forEach(function (link) {
      linkFor[link.getAttribute("href").slice(1)] = link;
    });

    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.remove("is-active");
          });
          var active = linkFor[entry.target.id];
          if (active) active.classList.add("is-active");
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );

    document.querySelectorAll("main section[id]").forEach(function (section) {
      if (linkFor[section.id]) spy.observe(section);
    });
  }

  /* ---------- Mobile menu ---------- */
  var menu = document.getElementById("mobile-menu");
  var openButton = document.querySelector("[data-menu-open]");
  var closeButton = document.querySelector("[data-menu-close]");
  var lastFocused = null;

  function openMenu() {
    if (!menu || !openButton) return;
    lastFocused = document.activeElement;
    menu.hidden = false;
    root.classList.add("menu-open");
    openButton.setAttribute("aria-expanded", "true");
    window.requestAnimationFrame(function () {
      menu.classList.add("is-open");
    });
    if (closeButton) closeButton.focus();
  }

  function closeMenu(returnFocus) {
    if (!menu || !openButton) return;
    menu.classList.remove("is-open");
    menu.hidden = true;
    root.classList.remove("menu-open");
    openButton.setAttribute("aria-expanded", "false");
    if (returnFocus && lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  if (openButton) {
    openButton.addEventListener("click", function () {
      if (menu.hidden) openMenu();
      else closeMenu(true);
    });
  }
  if (closeButton) {
    closeButton.addEventListener("click", function () {
      closeMenu(true);
    });
  }
  if (menu) {
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu && !menu.hidden) closeMenu(true);
  });
  window.matchMedia("(min-width: 1021px)").addEventListener("change", function (event) {
    if (event.matches && menu && !menu.hidden) closeMenu(false);
  });

  /* ---------- Reveal (on open + two-way on scroll up and down) ---------- */
  var revealItems = [];
  var revealSet = typeof Set === "function" ? new Set() : null;

  function addRevealItem(el) {
    if (!el) return;
    if (revealSet) {
      if (revealSet.has(el)) return;
      revealSet.add(el);
    } else if (revealItems.indexOf(el) !== -1) {
      return;
    }
    revealItems.push(el);
  }

  function markReveal(el, variant) {
    if (!el) return;
    if (!el.hasAttribute("data-reveal")) {
      el.setAttribute("data-reveal", variant || "");
    } else if (variant && !el.getAttribute("data-reveal")) {
      el.setAttribute("data-reveal", variant);
    }
    addRevealItem(el);
  }

  // Unwrap borderless group headings so each child animates cleanly on its own.
  [".section-head", ".block-head", ".members-head", ".topic-chips"].forEach(function (selector) {
    Array.prototype.slice.call(document.querySelectorAll(selector)).forEach(function (el) {
      el.removeAttribute("data-reveal");
    });
  });

  // Collect remaining explicit [data-reveal] containers.
  Array.prototype.slice.call(document.querySelectorAll("[data-reveal]")).forEach(function (el) {
    addRevealItem(el);
  });

  // Mark every visible content element across index.html and videos.html.
  [
    // Hero & page hero
    [".hero-copy > .hero-kicker", ""],
    [".hero-copy > h1", ""],
    [".hero-copy > .hero-lede", ""],
    [".hero-actions > *", "pop"],
    [".hero-stats > .hero-stat", ""],
    [".hero-visual", "pop"],
    [".hero-visual .figure-tag", "soft"],
    [".hero-visual .formula-chip", "pop"],
    [".hero-visual .graph-badge", "pop"],
    [".page-hero .hero-kicker", ""],
    [".page-hero .kicker", ""],
    [".page-hero h1", ""],
    [".page-hero .section-lede", ""],
    [".video-index-item", "soft"],

    // Section & block headers
    [".section-head > *", ""],
    [".block-head > *", ""],
    [".members-head > *", ""],
    [".type-lede", ""],

    // Grids, cards & lists
    ["[data-reveal-group] > *", "pop"],
    [".questions-panel > div:first-child > *", ""],
    [".question-list > li", "soft"],
    [".figure-canvas", "soft"],
    [".figure-canvas figcaption", "soft"],
    [".figure-side > div", "soft"],
    [".figure-side .chips > span", "pop"],
    [".degree-list > li", "soft"],
    [".figure-note", "soft"],
    [".cta-band > div > *", ""],
    [".cta-band > .btn", "pop"],
    [".quiz-top > *", ""],
    [".quiz-list > .quiz-card", "pop"],
    [".quiz-actions > *", "soft"],
    [".topic-chips > a", "pop"],
    [".dirac-card > div", ""],
    [".table-wrap tbody tr", "soft"],
    [".mistake-list > li", "soft"],
    [".steps > li", "soft"],
    [".path-card > ul > li", "soft"],
    [".reflection-side > *", ""],
    [".reflection-body > *", "soft"],
    [".reflection-body .chips > span", "pop"],

    // Videos page
    [".video-feature .video-frame", "pop"],
    [".video-copy > *", ""],
    [".video-points > li", "soft"],
    [".video-wide-head > *", ""],
    [".video-wide .video-frame", "pop"],
    [".video-meta > *", ""],
    [".meta-chips > .chip", "pop"],
    [".video-actions > *", "pop"],
    [".video-note", "soft"],

    // Footer
    [".footer-grid > div > *", ""],
    [".footer-nav > a", "soft"],
    [".footer-bottom > *", "soft"]
  ].forEach(function (pair) {
    Array.prototype.slice.call(document.querySelectorAll(pair[0])).forEach(function (el) {
      markReveal(el, pair[1]);
    });
  });

  // Measure inline SVG graph edges & stagger nodes/edges for draw-in animations.
  Array.prototype.slice.call(document.querySelectorAll(".graph-svg")).forEach(function (svg) {
    Array.prototype.slice.call(svg.querySelectorAll(".g-edge:not(.g-edge--dashed)")).forEach(function (edge, idx) {
      var len = typeof edge.getTotalLength === "function" ? Math.ceil(edge.getTotalLength()) : 260;
      edge.style.setProperty("--edge-len", String(len + 2));
      edge.style.setProperty("--svg-d", Math.min(idx * 55, 280) + "ms");
    });
    Array.prototype.slice.call(svg.querySelectorAll(".g-node")).forEach(function (node, idx) {
      node.style.setProperty("--svg-d", Math.min(120 + idx * 50, 420) + "ms");
    });
  });

  // Stagger direct children of grouped containers.
  [
    ["[data-reveal-group]", 55, 360],
    [".section-head", 65, 200],
    [".block-head", 70, 140],
    [".members-head", 70, 140],
    [".hero-actions", 75, 160],
    [".hero-stats", 70, 210],
    [".quiz-list", 60, 300],
    [".question-list", 60, 240],
    [".mistake-list", 55, 220],
    [".degree-list", 50, 200],
    [".chips", 45, 220],
    [".meta-chips", 50, 200],
    [".topic-chips", 60, 240],
    [".table-wrap tbody", 60, 240],
    [".steps", 50, 220],
    [".path-card > ul", 55, 200],
    [".reflection-side", 65, 200],
    [".reflection-body", 60, 280],
    [".video-index", 70, 200],
    [".video-copy", 65, 260],
    [".video-points", 55, 200],
    [".video-actions", 65, 160],
    [".footer-nav", 35, 320],
    [".footer-bottom", 60, 180]
  ].forEach(function (cfg) {
    var selector = cfg[0];
    var step = cfg[1];
    var cap = cfg[2];
    document.querySelectorAll(selector).forEach(function (group) {
      Array.prototype.slice.call(group.children).forEach(function (child, index) {
        if (child.hasAttribute("data-reveal")) {
          child.style.setProperty("--d", Math.min(index * step, cap) + "ms");
        }
      });
    });
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var viewportH = window.innerHeight || root.clientHeight;
    var initiallyVisible = [];
    var bootIndex = 0;

    revealItems.forEach(function (item) {
      var rect = item.getBoundingClientRect();
      if (rect.top < viewportH && rect.bottom > 0) {
        item.style.setProperty("--boot", Math.min(bootIndex * 45, 520) + "ms");
        bootIndex += 1;
        initiallyVisible.push(item);
      } else if (rect.bottom <= 0) {
        item.style.setProperty("--reveal-y", "-28px");
      } else {
        item.style.setProperty("--reveal-y", "28px");
      }
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var item = entry.target;
          if (entry.isIntersecting) {
            item.classList.add("is-visible");
            return;
          }
          // Remember which edge the element left through so it glides back from that side.
          var rect = entry.boundingClientRect;
          item.style.setProperty("--reveal-y", rect.bottom <= 0 ? "-28px" : "28px");
          item.classList.remove("is-visible");
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -2% 0px" }
    );

    // Paint the hidden state first, then cascade the initial viewport in and start observing.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        initiallyVisible.forEach(function (item) {
          item.classList.add("is-visible");
        });
        revealItems.forEach(function (item) {
          revealObserver.observe(item);
        });
      });
    });

    window.setTimeout(function () {
      initiallyVisible.forEach(function (item) {
        item.style.removeProperty("--boot");
      });
    }, 1800);
  }

  /* ---------- Quiz ---------- */
  var quiz = document.querySelector("[data-quiz]");
  if (quiz) {
    var cards = Array.prototype.slice.call(quiz.querySelectorAll("[data-question]"));
    var scoreOutput = quiz.querySelector("[data-score]");
    var progressOutput = quiz.querySelector("[data-progress]");
    var resetButton = quiz.querySelector("[data-reset]");

    function updateQuizStatus() {
      var correct = 0;
      var answered = 0;
      cards.forEach(function (card) {
        if (card.dataset.state === "correct") correct += 1;
        if (card.dataset.state) answered += 1;
      });
      if (scoreOutput) scoreOutput.textContent = String(correct);
      if (progressOutput) {
        progressOutput.textContent = answered + " of " + cards.length + " answered";
      }
    }

    cards.forEach(function (card) {
      var options = Array.prototype.slice.call(card.querySelectorAll(".option"));
      var feedback = card.querySelector(".feedback");

      options.forEach(function (option) {
        option.addEventListener("click", function () {
          if (card.dataset.state) return;

          var isCorrect = option.dataset.correct === "true";
          var correctOption = options.filter(function (item) {
            return item.dataset.correct === "true";
          })[0];
          var correctLetter = String.fromCharCode(65 + options.indexOf(correctOption));
          var correctText = correctOption.querySelector(".option-text")
            ? correctOption.querySelector(".option-text").textContent.trim()
            : correctOption.textContent.trim();
          var explanation = card.dataset.explanation || "";

          card.dataset.state = isCorrect ? "correct" : "wrong";
          card.classList.add("is-answered");

          options.forEach(function (item) {
            item.disabled = true;
            if (item.dataset.correct === "true") item.classList.add("is-correct");
          });
          if (!isCorrect) option.classList.add("is-wrong");

          if (feedback) {
            feedback.innerHTML = isCorrect
              ? "<strong>Correct.</strong> " + explanation
              : "<strong>Not quite.</strong> The answer is " + correctLetter + " — " + correctText + ". " + explanation;
          }

          updateQuizStatus();
        });
      });
    });

    if (resetButton) {
      resetButton.addEventListener("click", function () {
        cards.forEach(function (card) {
          delete card.dataset.state;
          card.classList.remove("is-answered");
          var feedback = card.querySelector(".feedback");
          if (feedback) feedback.textContent = "";
          card.querySelectorAll(".option").forEach(function (option) {
            option.disabled = false;
            option.classList.remove("is-correct", "is-wrong");
          });
        });
        updateQuizStatus();
      });
    }

    updateQuizStatus();
  }

  /* ---------- Video players (custom play overlay + single active playback) ---------- */
  var videoPlayers = Array.prototype.slice.call(document.querySelectorAll("[data-video-player]"));
  if (videoPlayers.length) {
    var allVideos = videoPlayers
      .map(function (wrap) { return wrap.querySelector("video"); })
      .filter(Boolean);

    function playVideoElement(video, overlay) {
      if (!video) return;
      if (overlay) overlay.classList.add("is-hidden");
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {});
      }
    }

    videoPlayers.forEach(function (wrap) {
      var video = wrap.querySelector("video");
      var overlay = wrap.querySelector("[data-video-play]");
      if (!video) return;

      if (overlay) {
        overlay.addEventListener("click", function () {
          playVideoElement(video, overlay);
        });
      }

      video.addEventListener("play", function () {
        if (overlay) overlay.classList.add("is-hidden");
        allVideos.forEach(function (other) {
          if (other !== video && !other.paused) other.pause();
        });
      });

      video.addEventListener("ended", function () {
        if (overlay) overlay.classList.remove("is-hidden");
      });
    });

    document.querySelectorAll("[data-trigger-video]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var targetId = btn.getAttribute("data-trigger-video");
        var container = targetId ? document.getElementById(targetId) : null;
        if (!container) return;
        var video = container.querySelector("video");
        var overlay = container.querySelector("[data-video-play]");
        playVideoElement(video, overlay);
      });
    });
  }

  /* ---------- Typewriter loop ---------- */
  var typeTargets = Array.prototype.slice.call(document.querySelectorAll("[data-type-loop]"));
  if (typeTargets.length && !reduceMotion) {
    typeTargets.forEach(function (el) {
      var fullText = el.getAttribute("data-type-loop") || el.textContent.trim();
      var index = fullText.length;
      var deleting = true;
      var timer = null;

      el.setAttribute("aria-label", fullText);
      el.classList.add("is-typing");

      function schedule(delay) {
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(tick, delay);
      }

      function tick() {
        if (document.hidden) {
          schedule(500);
          return;
        }

        if (deleting) {
          index -= 1;
          el.textContent = fullText.slice(0, index);
          if (index <= 0) {
            deleting = false;
            schedule(420);
          } else {
            schedule(55);
          }
        } else {
          index += 1;
          el.textContent = fullText.slice(0, index);
          if (index >= fullText.length) {
            deleting = true;
            schedule(2800);
          } else {
            schedule(105);
          }
        }
      }

      // Hold the full word for a few seconds after page load, then loop.
      schedule(2600);
    });
  }

  /* ---------- Year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  /* ---------- Hero network canvas ---------- */
  var canvas = document.getElementById("network");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var nodes = [];
    var width = 0;
    var height = 0;
    var dpr = 1;
    var frame = null;
    var colors = { accent: "#5b3df5", accent2: "#d94b6a", ink: "#17141c" };
    var pointer = { x: null, y: null };

    function readColors() {
      var styles = getComputedStyle(root);
      colors.accent = styles.getPropertyValue("--accent").trim() || colors.accent;
      colors.accent2 = styles.getPropertyValue("--accent-2").trim() || colors.accent2;
      colors.ink = styles.getPropertyValue("--ink").trim() || colors.ink;
    }

    function spawnNode() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.7 + 1.5,
        accent: Math.random() < 0.28
      };
    }

    function drawStatic() {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      var maxDistance = Math.min(150, Math.max(105, width * 0.19));

      for (var i = 0; i < nodes.length; i += 1) {
        var a = nodes[i];
        for (var j = i + 1; j < nodes.length; j += 1) {
          var b = nodes[j];
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < maxDistance) {
            ctx.globalAlpha = (1 - distance / maxDistance) * 0.22;
            ctx.strokeStyle = colors.ink;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (pointer.x !== null) {
          var pdx = a.x - pointer.x;
          var pdy = a.y - pointer.y;
          var pointerDistance = Math.sqrt(pdx * pdx + pdy * pdy);
          if (pointerDistance < 180) {
            ctx.globalAlpha = (1 - pointerDistance / 180) * 0.34;
            ctx.strokeStyle = colors.accent;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach(function (node) {
        if (node.accent) {
          ctx.globalAlpha = 0.14;
          ctx.fillStyle = colors.accent;
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.r * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = node.accent ? 1 : 0.55;
        ctx.fillStyle = node.accent ? colors.accent : colors.ink;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;
    }

    function step() {
      nodes.forEach(function (node) {
        node.x += node.vx;
        node.y += node.vy;

        if (node.x <= 0 || node.x >= width) node.vx *= -1;
        if (node.y <= 0 || node.y >= height) node.vy *= -1;

        node.x = Math.max(0, Math.min(width, node.x));
        node.y = Math.max(0, Math.min(height, node.y));
      });
    }

    function loop() {
      step();
      drawStatic();
      frame = window.requestAnimationFrame(loop);
    }

    function start() {
      if (reduceMotion) {
        drawStatic();
        return;
      }
      if (!frame) frame = window.requestAnimationFrame(loop);
    }

    function stop() {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
    }

    function resizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      width = rect.width;
      height = rect.height;

      var target = Math.max(16, Math.min(34, Math.round((width * height) / 11000)));
      if (nodes.length !== target) {
        nodes = [];
        for (var i = 0; i < target; i += 1) nodes.push(spawnNode());
      } else {
        nodes.forEach(function (node) {
          node.x = Math.min(node.x, width);
          node.y = Math.min(node.y, height);
        });
      }

      drawStatic();
    }

    readColors();
    resizeCanvas();
    start();

    if ("ResizeObserver" in window) {
      new ResizeObserver(resizeCanvas).observe(canvas);
    } else {
      window.addEventListener("resize", resizeCanvas, { passive: true });
    }

    canvas.addEventListener("pointermove", function (event) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (reduceMotion) drawStatic();
    });
    canvas.addEventListener("pointerleave", function () {
      pointer.x = null;
      pointer.y = null;
      if (reduceMotion) drawStatic();
    });

    document.addEventListener("themechange", function () {
      readColors();
      drawStatic();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });
  }

  /* =========================================================
     Activity photo zoom lightbox
     ========================================================= */
  var lightbox = document.querySelector("[data-lightbox]");
  var zoomButtons = Array.prototype.slice.call(document.querySelectorAll("[data-zoom-img]"));

  if (lightbox && zoomButtons.length) {
    var lbImg = lightbox.querySelector("[data-lightbox-img]");
    var lbCaption = lightbox.querySelector("[data-lightbox-caption]");
    var lbClose = lightbox.querySelector("[data-lightbox-close]");
    var lbPrev = lightbox.querySelector("[data-lightbox-prev]");
    var lbNext = lightbox.querySelector("[data-lightbox-next]");
    var currentIndex = 0;
    var lastTrigger = null;

    function showLightboxPhoto(index) {
      currentIndex = (index + zoomButtons.length) % zoomButtons.length;
      var img = zoomButtons[currentIndex].querySelector("img");
      if (!img) return;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "";
      lbCaption.textContent = (img.alt ? img.alt + " · " : "") + (currentIndex + 1) + " / " + zoomButtons.length;
    }

    function openLightbox(index, trigger) {
      lastTrigger = trigger || null;
      showLightboxPhoto(index);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      if (!lightbox.classList.contains("is-open")) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    zoomButtons.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        openLightbox(idx, btn);
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) {
      lbPrev.addEventListener("click", function () {
        showLightboxPhoto(currentIndex - 1);
      });
    }
    if (lbNext) {
      lbNext.addEventListener("click", function () {
        showLightboxPhoto(currentIndex + 1);
      });
    }

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (event) {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowLeft") showLightboxPhoto(currentIndex - 1);
      else if (event.key === "ArrowRight") showLightboxPhoto(currentIndex + 1);
    });
  }
})();
