(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var eur = function (n) { return (Math.round(n * 100) / 100).toLocaleString("pl-PL", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " €"; };
  var DEC = { TAKE: "BIERZ", NEGOCJUJ: "NEGOCJUJ", SKIP: "ODPUŚĆ" };
  var track = function (e, p) { if (window.spedytorTrack) window.spedytorTrack(e, p); };
  function renderMatch(d) {
    var r = d.route;
    var h = '<p class="meta"><strong>' + esc(r.origin.name) + (r.destination ? " → " + esc(r.destination.name) : "") + "</strong>, " + esc(r.availableLabel) + " · " + esc(d.profile.label) +
      " · sprawdzono " + d.stats.checked + " ofert przykładowych, pasuje " + d.stats.matched + "</p>";
    if (!d.results.length) h += '<div class="err">Brak pasujących ładunków w danych przykładowych. Zmień termin albo cel.</div>';
    d.results.forEach(function (m) {
      var q = m.quote;
      h += '<article class="load" data-id="' + esc(m.id) + '"><h4>' + esc(m.from.name) + " → " + esc(m.to.name) + ' <span class="dec ' + q.decision + '">' + DEC[q.decision] + "</span></h4>" +
        '<div class="meta">' + esc(m.id) + " · PRZYKŁAD · " + esc(m.cargo) + " · " + m.pallets + " pal. / " + m.weightKg + " kg · załadunek " + esc(m.pickupDate) + (m.express ? " · ekspres" : "") + "</div>" +
        '<div class="kv"><span>Fracht</span><span><strong>' + eur(m.freightEur) + "</strong></span>" +
        "<span>Km: dojazd / z ładunkiem / pusty do celu (szac.)</span><span>" + m.pickupKm + " / " + m.loadedKm + " / " + m.emptyKm + "</span>" +
        "<span>Paliwo + zużycie + kierowca (" + q.days + " d.)</span><span>" + eur(q.fuelEur + q.wearEur + q.driverEur) + "</span>" +
        "<span>Opłaty drogowe (" + esc(m.tolls.countries.join("-")) + ")</span><span>" + eur(q.tollsEur) + "</span>" +
        "<span>Minimum (z buforem) / cel</span><span>" + eur(q.minimumEur) + " / " + eur(q.goalEur) + "</span>" +
        "<span>Zysk ponad minimum</span><span>" + eur(q.profitEur) + "</span>" +
        "<span>€/km z ładunkiem / całość</span><span>" + q.eurPerLoadedKm + " / " + q.eurPerTotalKm + "</span></div></article>";
    });
    h += '<p class="small">' + d.assumptions.map(esc).join("<br>") + "<br>" + esc(d.notice) + "</p>";
    return h;
  }
  $("match-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = $("match-btn");
    btn.disabled = true;
    var profile = document.querySelector('input[name="profile"]:checked').value;
    try {
      var d = window.SpedytorCore.matchLoads({ text: $("route").value, profileId: profile });
      $("match-out").innerHTML = renderMatch(d);
      track("match_run", { profile: profile, matched: d.stats.matched, origin_cc: d.route.origin.cc, dest_cc: d.route.destination && d.route.destination.cc });
    } catch (err) {
      $("match-out").innerHTML = '<div class="err">' + esc(err && err.message ? err.message : "Błąd") + "</div>";
    }
    btn.disabled = false;
  });

})();
