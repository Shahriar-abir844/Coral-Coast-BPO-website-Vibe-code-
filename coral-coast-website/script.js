/* Coral Coast Property Care — interactions */
(function () {
  "use strict";

  // Current year in footer
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Transparent header -> solid on scroll
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Mobile nav toggle
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
    // Close menu when a link is tapped
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Scroll-reveal animations
  var revealEls = document.querySelectorAll(
    ".section-head, .about-copy, .about-stats, .card, .step, .quote, .faq-item, .contact-info, .contact-form"
  );
  revealEls.forEach(function (el) { el.classList.add("reveal"); });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ===========================================================================
     QUOTE FORM BACKEND — sends submissions to ccpc.main@gmail.com
     ---------------------------------------------------------------------------
     Pick ONE delivery method by filling in a value below:

     Option A (no server, works on any static host) — Web3Forms:
       1. Go to https://web3forms.com, enter ccpc.main@gmail.com, get a free access key.
       2. Paste it into WEB3FORMS_ACCESS_KEY below. Done.

     Option B (self-hosted) — your own backend (see the /server folder):
       Set QUOTE_ENDPOINT to your deployed URL, e.g. "https://api.coralcoastpc.com/api/quote".
       If set, it is used instead of Web3Forms.

     Until one is configured, the form falls back to opening the visitor's email app.
     =========================================================================== */
  var RECIPIENT = "ccpc.main@gmail.com";
  var WEB3FORMS_ACCESS_KEY = "YOUR_WEB3FORMS_ACCESS_KEY"; // <-- paste your free Web3Forms key
  var QUOTE_ENDPOINT = "";                                 // <-- or your self-hosted backend URL

  var form = document.getElementById("quoteForm");
  var note = document.getElementById("formNote");

  if (form) {
    var submitBtn = form.querySelector('button[type="submit"]');
    var get = function (id) {
      var el = document.getElementById(id);
      return el ? el.value.trim() : "";
    };
    var setNote = function (msg, kind) {
      if (!note) return;
      note.textContent = msg;
      note.className = "form-note" + (kind ? " " + kind : "");
    };
    var fields = function () {
      return {
        name: get("name"),
        email: get("email"),
        phone: get("phone"),
        property_address: get("address"),
        service_needed: get("service"),
        message: get("message")
      };
    };

    var mailtoFallback = function () {
      var f = fields();
      var subject = "Quote request — " + (f.service_needed || "Property service");
      var body =
        "Name: " + f.name + "\nEmail: " + f.email + "\nPhone: " + f.phone +
        "\nProperty address: " + f.property_address + "\nService needed: " + f.service_needed +
        "\n\nDetails:\n" + f.message + "\n";
      window.location.href = "mailto:" + RECIPIENT +
        "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      setNote("Opening your email app to send the request…", "ok");
    };

    var sending = false;
    var sendTo = function (url, payload) {
      sending = true;
      if (submitBtn) submitBtn.disabled = true;
      setNote("Sending…", "");
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json().catch(function () { return { success: r.ok }; }); })
        .then(function (data) {
          if (data && data.success) {
            setNote("Thanks — your request was sent. We'll reply shortly, usually the same business day.", "ok");
            form.reset();
          } else {
            throw new Error((data && data.message) || "Send failed");
          }
        })
        .catch(function () {
          setNote("Sorry, we couldn't send your request. Please call (813) 360-1928 or email " + RECIPIENT + ".", "err");
        })
        .finally(function () {
          sending = false;
          if (submitBtn) submitBtn.disabled = false;
        });
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sending) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }

      // Honeypot: bots fill hidden fields; real users never do.
      var hp = form.querySelector('input[name="botcheck"]');
      if (hp && (hp.checked || hp.value)) return;

      if (QUOTE_ENDPOINT) {
        sendTo(QUOTE_ENDPOINT, fields());
      } else if (WEB3FORMS_ACCESS_KEY && WEB3FORMS_ACCESS_KEY !== "YOUR_WEB3FORMS_ACCESS_KEY") {
        var f = fields();
        sendTo("https://api.web3forms.com/submit", {
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: "New quote request — " + (f.service_needed || "Property service"),
          from_name: "Coral Coast website",
          name: f.name,
          email: f.email,
          phone: f.phone,
          property_address: f.property_address,
          service_needed: f.service_needed,
          message: f.message
        });
      } else {
        mailtoFallback();
      }
    });
  }

  /* ---------- Services coverflow carousel (Swiper) ---------- */
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (window.Swiper && document.querySelector(".services-swiper")) {
    new Swiper(".services-swiper", {
      effect: "coverflow",
      grabCursor: true,
      centeredSlides: true,
      loop: true,
      slidesPerView: "auto",
      spaceBetween: 56,
      coverflowEffect: {
        rotate: 0,
        stretch: 0,
        depth: 90,
        modifier: 1.4,
        slideShadows: false
      },
      autoplay: reduceMotion ? false : {
        delay: 3500,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      pagination: { el: ".services-pagination", clickable: true },
      navigation: {
        nextEl: ".services-nav.swiper-button-next",
        prevEl: ".services-nav.swiper-button-prev"
      },
      keyboard: { enabled: true }
    });
  }

  /* ---------- Process flow: animate steps 1 -> 4 on scroll-in ---------- */
  var stepsWrap = document.querySelector(".steps-wrap");
  if (stepsWrap) {
    if (reduceMotion) {
      stepsWrap.classList.add("flow", "no-motion");
    } else {
      stepsWrap.classList.add("js-anim");
      if ("IntersectionObserver" in window) {
        var flowObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              stepsWrap.classList.add("flow");
              flowObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.2, rootMargin: "0px 0px -10% 0px" });
        flowObserver.observe(stepsWrap);
      } else {
        stepsWrap.classList.add("flow");
      }
    }
  }

  /* ---------- Coverage area: cascade chips + count-up on scroll-in ---------- */
  var areasRegions = document.querySelector(".areas-regions");
  if (areasRegions) {
    var chips = [].slice.call(areasRegions.querySelectorAll(".county-chips li"));
    var countEl = document.getElementById("countyCount");

    if (!reduceMotion) {
      areasRegions.classList.add("chips-reveal");
      chips.forEach(function (li, i) { li.style.setProperty("--d", 120 + i * 26 + "ms"); });
    }

    var runCount = function () {
      if (!countEl) return;
      if (reduceMotion) { countEl.textContent = "34"; return; }
      var target = 34, start = null, dur = 1300;
      var step = function (ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        countEl.textContent = Math.round(p * p * (3 - 2 * p) * target); // smoothstep
        if (p < 1) requestAnimationFrame(step); else countEl.textContent = target;
      };
      requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      var areasObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            areasRegions.classList.add("chips-in");
            runCount();
            areasObs.disconnect();
          }
        });
      }, { threshold: 0.18 });
      areasObs.observe(areasRegions);
    } else {
      areasRegions.classList.add("chips-in");
      runCount();
    }
  }

  /* ---------- Variable-font hover: random-letter weight ripple ---------- */
  if (!reduceMotion) {
    var VF_FROM = "'wght' 600";
    var VF_TO = "'wght' 800";
    var VF_STAGGER = 22; // ms per letter

    var shuffle = function (arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    };

    var headings = document.querySelectorAll(
      ".about-copy h2, .section-head h2, .faq-intro h2, .contact-info h2, .areas-intro h2, .onboarding-copy h2"
    );

    headings.forEach(function (el) {
      var text = el.textContent;
      el.setAttribute("aria-label", text);
      el.classList.add("vfont");
      el.textContent = "";

      var letters = [];
      for (var i = 0; i < text.length; i++) {
        var ch = text.charAt(i);
        var span = document.createElement("span");
        span.className = "vf-letter";
        span.setAttribute("aria-hidden", "true");
        span.textContent = ch;
        el.appendChild(span);
        letters.push(span);
      }

      // assign each letter a random position in the ripple sequence
      var order = shuffle(letters.map(function (_, i) { return i; }));
      var delayFor = [];
      order.forEach(function (letterIndex, pos) { delayFor[letterIndex] = pos * VF_STAGGER; });

      var apply = function (settings) {
        letters.forEach(function (s, i) {
          s.style.transitionDelay = delayFor[i] + "ms";
          s.style.fontVariationSettings = settings;
        });
      };

      el.addEventListener("mouseenter", function () { apply(VF_TO); });
      el.addEventListener("mouseleave", function () { apply(VF_FROM); });
    });
  }

  /* ---------- Live weather (Open-Meteo, no API key) ---------- */
  var wx = {
    icon: document.getElementById("wxIcon"),
    temp: document.getElementById("wxTemp"),
    cond: document.getElementById("wxCond"),
    loc: document.getElementById("wxLoc")
  };

  // Fallback location if the visitor declines/blocks geolocation
  var DEFAULT_LOC = { lat: 27.7676, lon: -82.6403, label: "St. Petersburg, FL" };

  if (wx.temp) {
    // WMO weather code -> { label, icon-key }
    var WX_CODES = {
      0: ["Clear sky", "sun"],
      1: ["Mostly clear", "sun"],
      2: ["Partly cloudy", "cloudsun"],
      3: ["Overcast", "cloud"],
      45: ["Fog", "fog"], 48: ["Rime fog", "fog"],
      51: ["Light drizzle", "rain"], 53: ["Drizzle", "rain"], 55: ["Heavy drizzle", "rain"],
      56: ["Freezing drizzle", "rain"], 57: ["Freezing drizzle", "rain"],
      61: ["Light rain", "rain"], 63: ["Rain", "rain"], 65: ["Heavy rain", "rain"],
      66: ["Freezing rain", "rain"], 67: ["Freezing rain", "rain"],
      71: ["Light snow", "snow"], 73: ["Snow", "snow"], 75: ["Heavy snow", "snow"], 77: ["Snow grains", "snow"],
      80: ["Rain showers", "rain"], 81: ["Rain showers", "rain"], 82: ["Heavy showers", "rain"],
      85: ["Snow showers", "snow"], 86: ["Snow showers", "snow"],
      95: ["Thunderstorm", "storm"], 96: ["Thunderstorm", "storm"], 99: ["Thunderstorm", "storm"]
    };

    var ICONS = {
      sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></svg>',
      cloudsun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="8" r="3" fill="currentColor" stroke="none"/><path d="M8 1.5V3M2 8h1.5M3.8 3.8l1 1M12.2 3.8l-1 1"/><path d="M9 18h8a3.5 3.5 0 0 0 .2-7A5 5 0 0 0 8 12.3 3.3 3.3 0 0 0 9 18Z" fill="#cfeceb" stroke="var(--ocean)"/></svg>',
      cloud: '<svg viewBox="0 0 24 24" fill="#cfeceb" stroke="var(--ocean)" stroke-width="2"><path d="M7 18h10a3.5 3.5 0 0 0 .2-7A5.2 5.2 0 0 0 7 12 3.5 3.5 0 0 0 7 18Z"/></svg>',
      rain: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--ocean)" stroke-width="2" stroke-linecap="round"><path d="M7 15h10a3.5 3.5 0 0 0 .2-7A5.2 5.2 0 0 0 7 9 3.5 3.5 0 0 0 7 15Z" fill="#cfeceb"/><path d="M8 19l-1 2M12 19l-1 2M16 19l-1 2" stroke="var(--teal)"/></svg>',
      storm: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--ocean)" stroke-width="2" stroke-linecap="round"><path d="M7 14h10a3.5 3.5 0 0 0 .2-7A5.2 5.2 0 0 0 7 8 3.5 3.5 0 0 0 7 14Z" fill="#cfeceb"/><path d="M12 14l-2 4h3l-2 4" stroke="var(--sun)" fill="none"/></svg>',
      snow: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--ocean)" stroke-width="2" stroke-linecap="round"><path d="M7 14h10a3.5 3.5 0 0 0 .2-7A5.2 5.2 0 0 0 7 8 3.5 3.5 0 0 0 7 14Z" fill="#cfeceb"/><path d="M9 18h.01M12 20h.01M15 18h.01" stroke="var(--teal)"/></svg>',
      fog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 10h18M5 14h14M4 18h16"/></svg>'
    };

    function renderWeather(tempF, code) {
      var info = WX_CODES[code] || ["—", "cloud"];
      wx.temp.textContent = Math.round(tempF) + "°F";
      wx.cond.textContent = info[0];
      if (wx.icon) wx.icon.innerHTML = ICONS[info[1]] || ICONS.cloud;
    }

    function fetchWeather(lat, lon, label) {
      if (label) wx.loc.textContent = label;
      var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat +
        "&longitude=" + lon + "&current=temperature_2m,weather_code&temperature_unit=fahrenheit";
      fetch(url)
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.current) renderWeather(d.current.temperature_2m, d.current.weather_code);
          else throw new Error("no data");
        })
        .catch(function () {
          wx.cond.textContent = "Weather unavailable";
          wx.temp.textContent = "—°";
        });
    }

    function reverseGeocode(lat, lon) {
      fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" + lat +
        "&longitude=" + lon + "&localityLanguage=en")
        .then(function (r) { return r.json(); })
        .then(function (g) {
          var city = g.city || g.locality || g.principalSubdivision;
          var region = g.principalSubdivisionCode ? g.principalSubdivisionCode.split("-").pop() : "";
          if (city) wx.loc.textContent = region ? city + ", " + region : city;
        })
        .catch(function () { /* keep default label */ });
    }

    function useDefault() {
      fetchWeather(DEFAULT_LOC.lat, DEFAULT_LOC.lon, DEFAULT_LOC.label);
    }

    function useGeolocation() {
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          var lat = pos.coords.latitude, lon = pos.coords.longitude;
          wx.loc.textContent = "Your location";
          fetchWeather(lat, lon);
          reverseGeocode(lat, lon);
        },
        useDefault,
        { timeout: 8000, maximumAge: 600000 }
      );
    }

    // Show Jacksonville weather by default (Coral Coast's home base).
    // Only auto-use the visitor's location if they've already granted permission —
    // never trigger an intrusive prompt on page load.
    if (navigator.geolocation && navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: "geolocation" })
        .then(function (status) {
          if (status.state === "granted") useGeolocation();
          else useDefault();
        })
        .catch(useDefault);
    } else {
      useDefault();
    }
  }
})();
