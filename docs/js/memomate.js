/* =================================================================
   memomate.js – interactions for /ChatbotContraception
   Vanilla JavaScript. Each feature is a small init function that
   exits quietly when its part of the page is missing.
   ================================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 1. Navigation: sticky style, mobile menu, active section ------- */
  function initNav() {
    var nav = $("[data-nav]");
    if (!nav) return;
    var toggle = $("[data-nav-toggle]", nav);
    var links = $$("[data-nav-link]", nav);

    function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 8); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      $(".sr-only", toggle).textContent = open ? "Close menu" : "Open menu";
    }
    toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
    links.forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });

    if (!("IntersectionObserver" in window)) return;
    var sections = links.map(function (a) { return document.getElementById(a.hash.slice(1)); }).filter(Boolean);
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("is-active", a.hash === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* 2. Teaser chat: LINE-style sample conversation ----------------- */
  function nextPeriodLabel() {           // ตัวอย่าง: วันนี้ + 29 วัน (รอบเฉลี่ยของชุดข้อมูล)
    var d = new Date(); d.setDate(d.getDate() + 29);
    try { return d.toLocaleDateString("th-TH", { day: "numeric", month: "short" }); } catch (e) { return d.getDate() + "/" + (d.getMonth() + 1); }
  }
  var CHAT = [
    { from: "user", text: "ลืมกินยาคุม 1 วัน ต้องทำอย่างไร", time: "20:14" },
    { from: "bot", text: "สำหรับยาคุมชนิดฮอร์โมนรวม ให้กินเม็ดที่ลืมทันทีที่นึกได้ แล้วกินเม็ดถัดไปตามเวลาเดิม แม้จะต้องกิน 2 เม็ดในวันเดียวกันก็ได้ค่ะ",
      cite: ["อ้างอิง", "WHO Family Planning Handbook 2022"], time: "20:14" },
    { from: "user", text: "ประจำเดือนมาวันนี้ค่ะ", time: "20:16" },
    { from: "bot", text: "บันทึกวันเริ่มรอบใหม่แล้วค่ะ รอบถัดไปคาดว่าจะมาประมาณ " + nextPeriodLabel() + " (± 3 วัน)",
      cite: ["ความเชื่อมั่น", "ปานกลาง"], time: "20:16" }
  ];

  function initChat() {
    var body = $("[data-chat]");
    if (!body) return;
    var logo = ($(".chat__avatar") || {}).src || "";
    var timers = [];
    function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
    function avatar() { var i = el("img"); i.src = logo; i.alt = ""; return i; }
    function bubble(m) {
      var row = el("div", "msg msg--" + m.from);
      if (m.from === "bot") row.appendChild(avatar());
      var p = el("p", null, m.text);
      if (m.cite) {                      // ป้ายใต้ข้อความ: หัวข้อเล็ก + เนื้อหา
        var c = el("span", "cite");
        c.appendChild(el("b", null, m.cite[0]));
        c.appendChild(el("span", null, m.cite[1]));
        p.appendChild(c);
      }
      row.appendChild(p);
      row.appendChild(el("time", null, m.time));
      return row;
    }
    function typing() {
      var row = el("div", "msg msg--bot msg--typing");
      row.appendChild(avatar());
      var p = el("p"); p.setAttribute("aria-label", "Memomate is typing");
      for (var i = 0; i < 3; i++) p.appendChild(el("i"));
      row.appendChild(p);
      return row;
    }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      $$(".msg", body).forEach(function (n) { n.remove(); });
      if (reduceMotion) { CHAT.forEach(function (m) { body.appendChild(bubble(m)); }); return; }
      var t = 500;
      CHAT.forEach(function (m) {
        if (m.from === "bot") {
          var dots;
          timers.push(setTimeout(function () { dots = typing(); body.appendChild(dots); }, t));
          t += 1300;
          timers.push(setTimeout(function () { if (dots) dots.remove(); body.appendChild(bubble(m)); }, t));
          t += 1100;
        } else {
          timers.push(setTimeout(function () { body.appendChild(bubble(m)); }, t));
          t += 900;
        }
      });
    }
    play();
    var replay = $("[data-chat-replay]");
    if (replay) replay.addEventListener("click", play);
  }

  /* 3. Accessible tabs (abstract language + workflow figures) ------- */
  function initTabs(tabs) {
    if (!tabs.length) return;
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = null;
        if (k === "ArrowRight" || k === "ArrowDown") n = tabs[(i + 1) % tabs.length];
        else if (k === "ArrowLeft" || k === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (k === "Home") n = tabs[0];
        else if (k === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  }

  /* 3b. "How it works" steps: click a step to expand it, one at a time */
  function initSteps() {
    var steps = $$("[data-step]");
    if (!steps.length) return;
    function set(step, open) {
      step.classList.toggle("is-open", open);
      var btn = $("[data-step-toggle]", step), panel = $("[data-step-panel]", step);
      btn.setAttribute("aria-expanded", String(open));
      if (open) panel.removeAttribute("inert"); else panel.setAttribute("inert", "");
    }
    steps.forEach(function (s) {
      set(s, false);
      function toggle() {
        var willOpen = !s.classList.contains("is-open");
        steps.forEach(function (o) { set(o, false); });
        if (willOpen) set(s, true);
      }
      $("[data-step-toggle]", s).addEventListener("click", toggle);
      $(".how__num", s).addEventListener("click", toggle);
    });
  }

  /* 4. Lightbox for diagrams, poster and certificates -------------- */
  function initLightbox() {
    var box = $("[data-lightbox]");
    var triggers = $$("[data-zoom]");
    if (!box || !triggers.length) return;
    var body = $("[data-lightbox-body]", box);
    var cap = $("[data-lightbox-cap]", box);
    var closeBtn = $(".lightbox__close", box);
    var last = null;

    function open(trigger) {
      last = trigger;
      body.innerHTML = "";
      var src = trigger.getAttribute("data-zoom-src");
      if (src) {
        var img = document.createElement("img");
        img.src = src; img.alt = trigger.getAttribute("data-zoom-caption") || "";
        body.appendChild(img);
      } else {
        var svg = $("svg.dg", trigger);
        if (!svg) return;
        // clone and give the arrow marker a new id so it does not clash with the original
        var clone = svg.cloneNode(true);
        var marker = $("marker", clone);
        if (marker) {
          var oldId = marker.id, newId = oldId + "-zoom";
          marker.id = newId;
          $$("[marker-end],[marker-start]", clone).forEach(function (p) {
            ["marker-end", "marker-start"].forEach(function (a) {
              if (p.getAttribute(a)) p.setAttribute(a, "url(#" + newId + ")");
            });
          });
        }
        $$("[id]", clone).forEach(function (n) { if (n.tagName.toLowerCase() !== "marker") n.removeAttribute("id"); });
        clone.removeAttribute("aria-labelledby");
        clone.setAttribute("aria-label", trigger.getAttribute("aria-label") || "Diagram");
        body.appendChild(clone);
      }
      cap.textContent = trigger.getAttribute("data-zoom-caption") || "";
      box.hidden = false;
      document.body.classList.add("is-locked");
      closeBtn.focus();
    }
    function close() {
      box.hidden = true;
      body.innerHTML = "";
      document.body.classList.remove("is-locked");
      if (last) last.focus();
    }
    triggers.forEach(function (t) { t.addEventListener("click", function () { open(t); }); });
    $$("[data-lightbox-close]", box).forEach(function (b) { b.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") { e.preventDefault(); closeBtn.focus(); }   // only one control inside
    });
  }

  /* 5. Scroll reveal ---------------------------------------------- */
  function initReveal() {
    var els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    els.forEach(function (e) {
      var i = $$(":scope > .reveal", e.parentElement).indexOf(e);
      if (i > 0) e.style.setProperty("--d", Math.min(i, 5) * 0.07 + "s");
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* 7c. Link cards without a URL yet: click gives a short shake (no page change) */
  function initPending() {
    $$("[data-pending]").forEach(function (card) {
      var timer = null;
      card.addEventListener("click", function () {
        card.classList.remove("is-nudge"); void card.offsetWidth; card.classList.add("is-nudge");
        clearTimeout(timer);
        timer = setTimeout(function () { card.classList.remove("is-nudge"); }, 600);
      });
    });
  }

  /* 7b. Click animation: ripple on everything that can be clicked */
  var PRESSABLE = [".nav__menu a", ".nav__toggle", ".how__toggle", ".how__num", ".figs__tab",
                   ".fig__zoom", ".resource", "button.poster", "a.poster", ".lightbox__close", ".to-top", ".brand"].join(",");
  function initPress() {
    if (reduceMotion) return;
    $$(PRESSABLE).forEach(function (el) { el.classList.add("rip"); });
    function ripple(el, x, y) {
      var r = el.getBoundingClientRect();
      var size = Math.max(r.width, r.height) * 2.2;
      var s = document.createElement("span");
      s.className = "ripple";
      s.style.width = s.style.height = size + "px";
      s.style.left = (x - r.left - size / 2) + "px";
      s.style.top = (y - r.top - size / 2) + "px";
      el.appendChild(s);
      s.addEventListener("animationend", function () { s.remove(); });
    }
    document.addEventListener("pointerdown", function (e) {
      var el = e.target.closest(".rip");
      if (el) ripple(el, e.clientX, e.clientY);
    });
    document.addEventListener("click", function (e) {       // keyboard (Enter/Space): ripple from the centre
      if (e.detail !== 0) return;
      var el = e.target.closest(".rip");
      if (!el) return;
      var r = el.getBoundingClientRect();
      ripple(el, r.left + r.width / 2, r.top + r.height / 2);
    });
  }

  /* 6. Back to top ------------------------------------------------ */
  function initToTop() {
    var btn = $("[data-to-top]");
    if (!btn) return;
    btn.hidden = false;                       // shown/hidden with an animation (class is-shown)
    function onScroll() {
      var show = window.scrollY > 700;
      btn.classList.toggle("is-shown", show);
      btn.tabIndex = show ? 0 : -1;
      btn.setAttribute("aria-hidden", String(!show));
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      var brand = $(".brand"); if (brand) brand.focus({ preventScroll: true });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initChat();
    initTabs($$(".lang [role=tab]"));
    initTabs($$("[data-fig-tab]"));
    initSteps();
    initLightbox();
    initReveal();
    initToTop();
    initPress();
    initPending();
  });
})();
