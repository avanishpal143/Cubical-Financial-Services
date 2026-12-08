(function () {
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  var toggle = document.querySelector(".menu-toggle");
  var dropdownButtons = document.querySelectorAll(".site-nav__toggle");

  function setExpanded(button, value) {
    button.setAttribute("aria-expanded", value ? "true" : "false");
  }

  function closeDropdowns(except) {
    dropdownButtons.forEach(function (button) {
      if (button !== except) {
        setExpanded(button, false);
      }
    });
  }

  var narrow = window.matchMedia("(max-width: 1119px)");
  var KEY = "cfNavOpen";

  function remember(open) {
    try {
      if (open) { sessionStorage.setItem(KEY, "1"); } else { sessionStorage.removeItem(KEY); }
    } catch (e) { /* storage blocked: the menu simply starts closed */ }
  }

  function openCurrentSection() {
    dropdownButtons.forEach(function (button) {
      var item = button.closest(".site-nav__item");
      if (item && item.querySelector("[aria-current]")) { setExpanded(button, true); }
    });
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      setExpanded(toggle, open);
      remember(open);
      if (open) { openCurrentSection(); }
    });

    var restored = false;
    try { restored = sessionStorage.getItem(KEY) === "1"; } catch (e) { restored = false; }
    if (narrow.matches && restored) {
      setExpanded(toggle, true);
      openCurrentSection();
    }

    document.querySelectorAll(".site-nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (narrow.matches) { remember(true); }
      });
    });
  }

  var hoverQuery = window.matchMedia("(hover: hover) and (min-width: 1120px)");
  var closeTimer = null;

  function cancelClose() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  }

  dropdownButtons.forEach(function (button) {
    var item = button.closest(".site-nav__item");

    button.addEventListener("click", function (event) {
      event.stopPropagation();
      cancelClose();
      var open = button.getAttribute("aria-expanded") === "true";
      closeDropdowns(button);
      setExpanded(button, !open);
    });

    if (item) {
      item.addEventListener("mouseenter", function () {
        if (hoverQuery.matches) {
          cancelClose();
          closeDropdowns(button);
          setExpanded(button, true);
        }
      });
      item.addEventListener("mouseleave", function () {
        if (hoverQuery.matches) {
          cancelClose();
          closeTimer = setTimeout(function () {
            setExpanded(button, false);
          }, 160);
        }
      });
    }
  });

  var pointerSynced = false;
  document.addEventListener("mousemove", function () {
    if (pointerSynced || !hoverQuery.matches) { return; }
    pointerSynced = true;
    dropdownButtons.forEach(function (button) {
      var item = button.closest(".site-nav__item");
      if (item && item.matches(":hover")) {
        closeDropdowns(button);
        setExpanded(button, true);
      }
    });
  }, { passive: true });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeDropdowns(null);
      if (toggle) {
        setExpanded(toggle, false);
      }
    }
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".site-nav")) {
      closeDropdowns(null);
    }
  });

  function openTarget(hash) {
    var id = hash.replace("#", "");
    var target = id ? document.getElementById(id) : null;
    if (target && target.tagName === "DETAILS") {
      target.open = true;
    }
  }

  document.querySelectorAll(".jump-list__link").forEach(function (link) {
    link.addEventListener("click", function () {
      openTarget(link.getAttribute("href"));
    });
  });

  window.addEventListener("hashchange", function () { openTarget(window.location.hash); });
  openTarget(window.location.hash);
})();

(function () {
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = document.querySelectorAll(".reveal");
  var counters = document.querySelectorAll("[data-count]");

  function run(el) {
    if (el.getAttribute("data-done")) {
      return;
    }
    el.setAttribute("data-done", "1");
    var end = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var start = null;
    function step(ts) {
      if (start === null) {
        start = ts;
      }
      var p = Math.min((ts - start) / 1400, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (item) { item.classList.add("is-visible"); });
    return;
  }

  counters.forEach(function (el) {
    el.textContent = "0" + (el.getAttribute("data-suffix") || "");
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        entry.target.querySelectorAll("[data-count]").forEach(run);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  items.forEach(function (item) { observer.observe(item); });
}());

(function () {
  var ids = {
    amount: ["emi-amount", "emi-amount-range"],
    rate: ["emi-rate", "emi-rate-range"],
    months: ["emi-months", "emi-months-range"]
  };
  var fields = {};
  Object.keys(ids).forEach(function (key) {
    fields[key] = { box: document.getElementById(ids[key][0]), range: document.getElementById(ids[key][1]) };
  });
  var out = {
    emi: document.getElementById("emi-value"),
    announce: document.getElementById("emi-announce"),
    principal: document.getElementById("emi-principal"),
    interest: document.getElementById("emi-interest"),
    total: document.getElementById("emi-total"),
    donut: document.getElementById("emi-donut"),
    share: document.getElementById("emi-share"),
    hint: document.getElementById("emi-tenure-hint"),
    words: document.getElementById("emi-words"),
    error: document.getElementById("emi-error"),
    schedule: document.getElementById("emi-schedule"),
    body: document.getElementById("emi-schedule-body")
  };

  if (!fields.amount.box || !fields.rate.box || !fields.months.box || !out.emi) {
    return;
  }

  var unit = "months";
  var shown = 8885;
  var frame = null;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var defaults = { amount: "1,00,000", rate: "12", months: "12" };

  function money(value) {
    return "₹" + Math.round(value).toLocaleString("en-IN");
  }

  function words(value) {
    if (!(value > 0)) { return ""; }
    function fmt(x, name) { return String(Math.round(x * 100) / 100) + " " + name; }
    if (value >= 1e7) { return fmt(value / 1e7, "Crore"); }
    if (value >= 1e5) { return fmt(value / 1e5, "Lakh"); }
    if (value >= 1e3) { return fmt(value / 1e3, "Thousand"); }
    return String(value);
  }

  function read(key) {
    var text = fields[key].box.value.replace(/,/g, "");
    if (key === "rate") { return parseFloat(text); }
    if (key === "months") { return unit === "years" ? Math.round(parseFloat(text) * 12) : parseInt(text, 10); }
    return parseInt(text, 10);
  }

  function clean(key) {
    var box = fields[key].box;
    if (key === "rate" || (key === "months" && unit === "years")) {
      var text = box.value.replace(/[^0-9.]/g, "");
      var dot = text.indexOf(".");
      box.value = dot === -1 ? text : text.slice(0, dot + 1) + text.slice(dot + 1).replace(/\./g, "");
    } else {
      var digits = box.value.replace(/\D/g, "");
      box.value = key === "amount" && digits ? parseInt(digits, 10).toLocaleString("en-IN") : digits;
    }
  }

  function tenureText(n) {
    if (unit === "years") { return n + (n === 1 ? " month" : " months"); }
    var years = Math.floor(n / 12);
    var rest = n % 12;
    var parts = [];
    if (years) { parts.push(years + (years === 1 ? " year" : " years")); }
    if (rest) { parts.push(rest + (rest === 1 ? " month" : " months")); }
    return parts.join(" ");
  }

  function paint(key) {
    var range = fields[key].range;
    var value = read(key);
    if (range && value >= 0) {
      range.value = key === "months" && unit === "years" ? value / 12 : value;
      var min = parseFloat(range.min);
      var max = parseFloat(range.max);
      var pct = Math.min(Math.max((parseFloat(range.value) - min) / (max - min), 0), 1) * 100;
      range.style.setProperty("--fill", pct + "%");
    }
    document.querySelectorAll('.calc__chip[data-group="' + key + '"]').forEach(function (chip) {
      chip.setAttribute("aria-pressed", String(parseFloat(chip.getAttribute("data-value")) === value));
    });
  }

  function tween(to) {
    if (frame) { cancelAnimationFrame(frame); }
    if (reduce) { shown = to; out.emi.textContent = money(to); out.announce.textContent = "Monthly EMI " + money(to); return; }
    var from = shown;
    var start = null;
    function step(ts) {
      if (start === null) { start = ts; }
      var p = Math.min((ts - start) / 350, 1);
      shown = from + (to - from) * (1 - Math.pow(1 - p, 3));
      out.emi.textContent = money(shown);
      if (p < 1) {
        frame = requestAnimationFrame(step);
      } else {
        out.announce.textContent = "Monthly EMI " + money(to);
      }
    }
    frame = requestAnimationFrame(step);
  }

  function buildSchedule(principal, r, emi, n) {
    var balance = principal;
    var rows = [];
    var year = 1;
    var paidP = 0;
    var paidI = 0;
    for (var m = 1; m <= n; m++) {
      var interest = balance * r;
      var part = emi - interest;
      balance = Math.max(balance - part, 0);
      paidP += part;
      paidI += interest;
      if (m % 12 === 0 || m === n) {
        rows.push("<tr><td>" + year + "</td><td>" + money(paidP) + "</td><td>" + money(paidI) + "</td><td>" + money(m === n ? 0 : balance) + "</td></tr>");
        year++;
        paidP = 0;
        paidI = 0;
      }
    }
    out.body.innerHTML = rows.join("");
  }

  function calculate() {
    var principal = read("amount");
    var yearly = read("rate");
    var n = read("months");
    var valid = principal > 0 && principal <= 1e10 && yearly >= 0 && yearly <= 100 && n > 0 && n <= 600;

    Object.keys(fields).forEach(paint);
    out.error.hidden = valid;
    out.words.textContent = words(principal);
    out.hint.textContent = n > 0 && n <= 600 ? tenureText(n) : "";
    out.schedule.hidden = !valid;

    if (!valid) {
      ["emi", "principal", "interest", "total"].forEach(function (k) { out[k].textContent = "-"; });
      out.share.textContent = "-";
      return;
    }

    var r = yearly / 12 / 100;
    var emi = r === 0 ? principal / n : principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    var total = emi * n;
    var share = Math.round((total - principal) / total * 1000) / 10;

    tween(emi);
    out.principal.textContent = money(principal);
    out.interest.textContent = money(total - principal);
    out.total.textContent = money(total);
    out.share.textContent = Math.round(share) + "%";
    out.donut.style.setProperty("--share", share + "%");
    out.donut.setAttribute("aria-label", "Interest is " + Math.round(share) + "% of the total payment");
    buildSchedule(principal, r, emi, n);
  }

  function setUnit(next) {
    var months = read("months");
    unit = next;
    var range = fields.months.range;
    range.min = "1";
    range.max = unit === "years" ? "10" : "120";
    range.step = "1";
    if (months > 0) {
      fields.months.box.value = unit === "years" ? String(Math.round(months / 12 * 100) / 100) : String(months);
    }
    document.querySelectorAll(".calc__seg-btn").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-unit") === unit));
    });
    calculate();
  }

  Object.keys(fields).forEach(function (key) {
    var f = fields[key];
    f.box.addEventListener("input", function () { clean(key); calculate(); });
    if (f.range) {
      f.range.addEventListener("input", function () {
        f.box.value = f.range.value;
        clean(key);
        calculate();
      });
    }
  });

  document.querySelectorAll(".calc__chips").forEach(function (wrap) {
    var key = wrap.closest(".calc__field").querySelector(".calc__input").id === "emi-amount" ? "amount" : "months";
    wrap.querySelectorAll(".calc__chip").forEach(function (chip) {
      chip.setAttribute("data-group", key);
      chip.addEventListener("click", function () {
        var value = parseFloat(chip.getAttribute("data-value"));
        fields[key].box.value = key === "months" && unit === "years" ? String(value / 12) : String(value);
        clean(key);
        calculate();
      });
    });
  });

  document.querySelectorAll(".calc__seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { setUnit(btn.getAttribute("data-unit")); });
  });

  var reset = document.getElementById("emi-reset");
  if (reset) {
    reset.addEventListener("click", function () {
      fields.amount.box.value = defaults.amount;
      fields.rate.box.value = defaults.rate;
      fields.months.box.value = defaults.months;
      unit = "months";
      fields.months.range.max = "120";
      document.querySelectorAll(".calc__seg-btn").forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-unit") === "months"));
      });
      calculate();
    });
  }

  calculate();
}());

(function () {
  var root = document.querySelector("[data-slider]");
  if (!root) { return; }
  var slides = root.querySelectorAll(".slider__slide");
  var dots = root.querySelectorAll(".slider__dot");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DELAY = 4000;
  var index = 0;
  var timer = null;
  var hovering = false;

  root.style.setProperty("--slide-time", (DELAY / 1000) + "s");

  function show(n) {
    index = (n + slides.length) % slides.length;
    slides.forEach(function (slide, i) {
      var on = i === index;
      slide.classList.toggle("is-active", on);
      slide.setAttribute("aria-hidden", on ? "false" : "true");
    });
    dots.forEach(function (dot, i) {
      dot.classList.toggle("is-active", i === index);
      dot.setAttribute("aria-current", i === index ? "true" : "false");
    });
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    root.classList.remove("is-playing");
    if (reduce || hovering || document.hidden) { return; }
    void root.offsetWidth;
    root.classList.add("is-playing");
    timer = setTimeout(function () { show(index + 1); }, DELAY);
  }

  function pause(value) {
    hovering = value;
    root.classList.toggle("is-paused", value);
    if (value) { clearTimeout(timer); } else { schedule(); }
  }

  root.querySelectorAll(".slider__arrow").forEach(function (button) {
    button.addEventListener("click", function () { show(index + parseInt(button.getAttribute("data-dir"), 10)); });
    button.addEventListener("mouseenter", function () { pause(true); });
    button.addEventListener("mouseleave", function () { pause(false); });
  });
  dots.forEach(function (dot, i) {
    dot.addEventListener("click", function () { show(i); });
  });
  var dotBar = root.querySelector(".hero-slider__dots, .slider__dots");
  if (dotBar) {
    dotBar.addEventListener("mouseenter", function () { pause(true); });
    dotBar.addEventListener("mouseleave", function () { pause(false); });
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) { clearTimeout(timer); } else { schedule(); } });

  var startX = null;
  root.addEventListener("touchstart", function (event) { startX = event.touches[0].clientX; }, { passive: true });
  root.addEventListener("touchend", function (event) {
    if (startX === null) { return; }
    var dx = event.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) { show(index + (dx < 0 ? 1 : -1)); }
  }, { passive: true });

  show(0);
})();

(function () {
  var notice = document.getElementById("public-notice");
  if (!notice || typeof notice.showModal !== "function") { return; }
  var button = notice.querySelector("[data-notice-close]");
  notice.addEventListener("cancel", function (event) { event.preventDefault(); });
  if (button) {
    button.addEventListener("click", function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) { notice.close(); return; }
      notice.classList.add("is-closing");
      setTimeout(function () { notice.close(); notice.classList.remove("is-closing"); }, 280);
    });
  }
  function checkRead() {
    if (notice.scrollTop + notice.clientHeight >= notice.scrollHeight - 12) {
      notice.classList.add("is-read");
    }
  }
  notice.addEventListener("scroll", checkRead, { passive: true });
  window.addEventListener("resize", checkRead);
  notice.showModal();
  checkRead();
  notice.scrollTop = 0;
  if (button) { button.focus({ preventScroll: true }); }
})();
