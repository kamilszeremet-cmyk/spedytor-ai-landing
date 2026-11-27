(function () {
  "use strict";
  var C = window.SPEDYTOR_CONFIG || {};
  var E2E = /[?&]e2e=1\b/.test(location.search);
  var ph = null, queue = [];
  function track(ev, props) { if (ph) ph.capture(ev, props || {}); else queue.push([ev, props || {}]); }
  window.spedytorTrack = track;
  // PostHog EU: no session recording, no autocapture, no cookies/localStorage (memory persistence).
  if (C.POSTHOG_KEY) {
    var host = C.POSTHOG_HOST || "https://eu.i.posthog.com";
    var s = document.createElement("script");
    s.async = true;
    s.src = host.replace(".i.posthog.com", "-assets.i.posthog.com") + "/static/array.js";
    s.onload = function () {
      window.posthog.init(C.POSTHOG_KEY, {
        api_host: host, disable_session_recording: true, autocapture: false, capture_pageview: true,
        persistence: "memory", person_profiles: "identified_only", disable_surveys: true, request_batching: false,
        opt_out_useragent_filter: E2E,
        loaded: function (p) { if (E2E) p.register({ e2e_test: true }); ph = p; queue.splice(0).forEach(function (q) { p.capture(q[0], q[1]); }); },
      });
    };
    document.head.appendChild(s);
  }

  var MSG = {
    pl: { email: "Podaj poprawny e-mail.", consent: "Zaznacz zgodę, aby się zapisać.", ok: "Dziękujemy! Jesteś na liście oczekujących.", net: "Nie udało się zapisać. Spróbuj ponownie za chwilę.", cfg: "Zapis chwilowo niedostępny." },
    en: { email: "Enter a valid email.", consent: "Tick the consent box to join.", ok: "Thank you! You are on the waitlist.", net: "Could not save. Please try again shortly.", cfg: "Sign-up temporarily unavailable." },
  };
  Array.prototype.forEach.call(document.querySelectorAll(".wl-form"), function (f) {
    var lang = f.getAttribute("data-lang") === "en" ? "en" : "pl";
    var out = f.querySelector(".wl-out");
    var show = function (cls, text) { out.innerHTML = ""; var d = document.createElement("div"); d.className = cls; d.textContent = text; out.appendChild(d); };
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = f.email.value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/.test(email) || email.length > 254) return show("err", MSG[lang].email);
      if (!f.consent.checked) return show("err", MSG[lang].consent);
      if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return show("err", MSG[lang].cfg);
      var btn = f.querySelector("button");
      btn.disabled = true;
      fetch(C.SUPABASE_URL + "/rest/v1/waitlist", {
        method: "POST",
        headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: "Bearer " + C.SUPABASE_ANON_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ email: email, lang: lang, consent: true, source: "landing-" + lang }),
      }).then(function (r) {
        // 409 = already on the list: same friendly message, no information leak.
        if (r.status === 201 || r.status === 409) { show("ok", MSG[lang].ok); f.reset(); if (r.status === 201) track("waitlist_signup", { lang: lang }); }
        else show("err", MSG[lang].net);
      }).catch(function () { show("err", MSG[lang].net); }).finally(function () { btn.disabled = false; });
    });
  });
})();
