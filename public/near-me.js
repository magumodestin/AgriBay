/*
 * FarmLink "Near me" - shared by the guest page (browse-Product.html) and the React dashboard.
 * Plain script, no dependencies. Exposes window.FarmLinkNearMe.
 *
 * How it works
 *  1. The browser gives us latitude/longitude (only after the visitor allows it).
 *  2. We pick the closest town from the TOWNS table below. Every town belongs to a market "hub":
 *     Ga-Rankuwa, Mabopane, Soshanguve, Centurion, Mamelodi ... all belong to the Pretoria hub,
 *     so a visitor in Ga-Rankuwa sees the same products as someone in Pretoria.
 *  3. Each product's location text ("Pretoria, Gauteng", "Limpopo" ...) is matched to a hub/province.
 *  4. Products are shown by scope: my town (hub) -> my province -> everywhere.
 * Only the town name and scope are saved in localStorage. Coordinates are never stored or sent anywhere.
 */
(function () {
  var STORE_KEY = "farmlink_near_me";

  // [name, province, lat, lng, hub]  (hub omitted = the town is its own hub)
  var TOWNS = [
    // Gauteng - Pretoria / Tshwane hub
    ["Pretoria", "Gauteng", -25.7479, 28.2293, "pretoria"],
    ["Ga-Rankuwa", "Gauteng", -25.6186, 28.005, "pretoria"],
    ["Mabopane", "Gauteng", -25.4986, 28.1006, "pretoria"],
    ["Soshanguve", "Gauteng", -25.5167, 28.0958, "pretoria"],
    ["Hammanskraal", "Gauteng", -25.4, 28.2833, "pretoria"],
    ["Akasia", "Gauteng", -25.6667, 28.1167, "pretoria"],
    ["Rosslyn", "Gauteng", -25.6333, 28.0833, "pretoria"],
    ["Mamelodi", "Gauteng", -25.7, 28.35, "pretoria"],
    ["Atteridgeville", "Gauteng", -25.77, 28.09, "pretoria"],
    ["Centurion", "Gauteng", -25.8603, 28.1894, "pretoria"],
    ["Cullinan", "Gauteng", -25.6761, 28.5189, "pretoria"],
    ["Bronkhorstspruit", "Gauteng", -25.81, 28.74, "pretoria"],
    // Gauteng - Midrand and Johannesburg hubs
    ["Midrand", "Gauteng", -25.9992, 28.1263, "midrand"],
    ["Johannesburg", "Gauteng", -26.2041, 28.0473, "johannesburg"],
    ["Sandton", "Gauteng", -26.1076, 28.0567, "johannesburg"],
    ["Randburg", "Gauteng", -26.0936, 28.0064, "johannesburg"],
    ["Soweto", "Gauteng", -26.2678, 27.8585, "johannesburg"],
    ["Roodepoort", "Gauteng", -26.1625, 27.8725, "johannesburg"],
    ["Kempton Park", "Gauteng", -26.1, 28.2294],
    ["Germiston", "Gauteng", -26.2178, 28.1672],
    ["Benoni", "Gauteng", -26.1885, 28.3208],
    ["Boksburg", "Gauteng", -26.2125, 28.2625],
    ["Alberton", "Gauteng", -26.2672, 28.1219],
    ["Springs", "Gauteng", -26.25, 28.4],
    ["Vereeniging", "Gauteng", -26.6731, 27.9261],
    // Other provinces
    ["Polokwane", "Limpopo", -23.9045, 29.4689],
    ["Tzaneen", "Limpopo", -23.8332, 30.1635],
    ["Mokopane", "Limpopo", -24.1944, 29.0097],
    ["Thohoyandou", "Limpopo", -22.9456, 30.4848],
    ["Mbombela (Nelspruit)", "Mpumalanga", -25.4753, 30.9694],
    ["eMalahleni (Witbank)", "Mpumalanga", -25.8730, 29.2330],
    ["Middelburg", "Mpumalanga", -25.7751, 29.4648],
    ["Rustenburg", "North West", -25.6676, 27.242],
    ["Brits", "North West", -25.6345, 27.7804],
    ["Mahikeng", "North West", -25.856, 25.6403],
    ["Klerksdorp", "North West", -26.8521, 26.6667],
    ["Potchefstroom", "North West", -26.7145, 27.097],
    ["Bloemfontein", "Free State", -29.0852, 26.1596],
    ["Welkom", "Free State", -27.9774, 26.7351],
    ["Bethlehem", "Free State", -28.2308, 28.3078],
    ["Durban", "KwaZulu-Natal", -29.8587, 31.0218],
    ["Pietermaritzburg", "KwaZulu-Natal", -29.6006, 30.3794],
    ["Richards Bay", "KwaZulu-Natal", -28.783, 32.0377],
    ["Newcastle", "KwaZulu-Natal", -27.7578, 29.9318],
    ["Kimberley", "Northern Cape", -28.7282, 24.7499],
    ["Upington", "Northern Cape", -28.4478, 21.2561],
    ["Gqeberha (Port Elizabeth)", "Eastern Cape", -33.9608, 25.6022],
    ["East London", "Eastern Cape", -33.0153, 27.9116],
    ["Mthatha", "Eastern Cape", -31.5889, 28.7844],
    ["Cape Town", "Western Cape", -33.9249, 18.4241],
    ["Stellenbosch", "Western Cape", -33.9321, 18.8602],
    ["George", "Western Cape", -33.963, 22.4617],
    ["Sandveld (Lambert's Bay)", "Western Cape", -32.0922, 18.3358],
  ];

  var PROVINCES = [
    "Gauteng", "Limpopo", "Mpumalanga", "North West", "Free State",
    "KwaZulu-Natal", "Northern Cape", "Eastern Cape", "Western Cape",
  ];
  var HUB_LABEL = { pretoria: "Pretoria", midrand: "Midrand", johannesburg: "Johannesburg" };

  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  }
  function townRecord(t) {
    return { name: t[0], province: t[1], lat: t[2], lng: t[3], hub: t[4] || slug(t[0]) };
  }
  var TOWN_LIST = TOWNS.map(townRecord);

  function findTown(name) {
    for (var i = 0; i < TOWN_LIST.length; i++) if (TOWN_LIST[i].name === name) return TOWN_LIST[i];
    return null;
  }
  function hubLabel(town) {
    return HUB_LABEL[town.hub] || town.name;
  }

  function haversineKm(aLat, aLng, bLat, bLng) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (bLat - aLat) * rad, dLng = (bLng - aLng) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function nearestTown(lat, lng) {
    var best = null, bestKm = Infinity;
    TOWN_LIST.forEach(function (t) {
      var km = haversineKm(lat, lng, t.lat, t.lng);
      if (km < bestKm) { best = t; bestKm = km; }
    });
    return { town: best, km: Math.round(bestKm) };
  }

  // Ask the browser for the position. Resolves {lat,lng} or rejects with a short reason code.
  function locate() {
    return new Promise(function (resolve, reject) {
      if (!navigator.geolocation) return reject("unsupported");
      navigator.geolocation.getCurrentPosition(
        function (pos) { resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }); },
        function (err) { reject(err && err.code === 1 ? "denied" : "unavailable"); },
        { enableHighAccuracy: false, timeout: 12000, maximumAge: 10 * 60 * 1000 }
      );
    });
  }

  // Work out which hub / province a product's free-text location belongs to.
  function productPlace(location) {
    var s = String(location || "").toLowerCase();
    var hub = null, province = null;
    if (/pretoria|tshwane|centurion|soshanguve|rankuwa|mabopane|mamelodi|hammanskraal/.test(s)) hub = "pretoria";
    else if (/midrand/.test(s)) hub = "midrand";
    else if (/johannesburg|sandton|soweto|randburg|roodepoort/.test(s)) hub = "johannesburg";
    if (/gauteng/.test(s) || hub) province = "Gauteng";
    else if (/limpopo/.test(s)) province = "Limpopo";
    else if (/mpumalanga/.test(s)) province = "Mpumalanga";
    else if (/north west/.test(s)) province = "North West";
    else if (/free state/.test(s)) province = "Free State";
    else if (/kwazulu|natal/.test(s)) province = "KwaZulu-Natal";
    else if (/northern cape/.test(s)) province = "Northern Cape";
    else if (/eastern cape/.test(s)) province = "Eastern Cape";
    else if (/western cape|sandveld/.test(s)) province = "Western Cape";
    return { hub: hub, province: province };
  }

  // 0 = in my town's hub, 1 = same province (or listed "Anywhere"/"Local areas"), 2 = elsewhere
  function tierOf(product, town) {
    var place = productPlace(product.location);
    if (place.hub && place.hub === town.hub) return 0;
    if (place.province === town.province) return 1;
    if (!place.province) return 1;
    return 2;
  }

  /*
   * rank(products, town, scope, reorder)
   *   scope: "town" | "province" | "all"
   *   reorder: when true, nearest products come first (use false if the visitor chose a sort order)
   * Returns { list, scope (the scope actually used), widened (true when "town" had no products) }.
   */
  function rank(products, town, scope, reorder) {
    if (!town) return { list: products, scope: "all", widened: false };
    var scored = products.map(function (p, i) { return { p: p, t: tierOf(p, town), i: i }; });
    var used = scope || "town";
    var widened = false;
    var pool;
    function pick(max) { return scored.filter(function (x) { return x.t <= max; }); }
    if (used === "town") {
      pool = pick(0);
      if (!pool.length) { used = "province"; widened = true; pool = pick(1); }
    } else if (used === "province") pool = pick(1);
    else pool = scored;
    if (reorder !== false) pool = pool.slice().sort(function (a, b) { return a.t - b.t || a.i - b.i; });
    return { list: pool.map(function (x) { return x.p; }), scope: used, widened: widened };
  }

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (s && findTown(s.town)) return { town: s.town, scope: s.scope || "town", manual: !!s.manual };
    } catch (e) {}
    return { town: null, scope: "town", manual: false };
  }
  function save(state) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ town: state.town, scope: state.scope, manual: !!state.manual })); } catch (e) {}
  }

  // True when the browser already remembers an "allow" for this site (so we can locate without asking again).
  function alreadyAllowed() {
    if (!navigator.permissions || !navigator.permissions.query) return Promise.resolve(false);
    return navigator.permissions.query({ name: "geolocation" }).then(
      function (r) { return r.state === "granted"; },
      function () { return false; }
    );
  }

  var MESSAGES = {
    denied: "Location is blocked for this site. Pick your town below instead.",
    unavailable: "Couldn't find your location. Pick your town below instead.",
    unsupported: "This browser can't share location. Pick your town below instead.",
  };

  // -------- Plain-JS widget for the guest page (browse-Product.html) --------
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function townOptions(selected) {
    var html = '<option value="">Choose your town…</option>';
    PROVINCES.forEach(function (prov) {
      var inProv = TOWN_LIST.filter(function (t) { return t.province === prov; })
        .sort(function (a, b) { return a.name.localeCompare(b.name); });
      if (!inProv.length) return;
      html += '<optgroup label="' + esc(prov) + '">';
      inProv.forEach(function (t) {
        html += '<option value="' + esc(t.name) + '"' + (t.name === selected ? " selected" : "") + ">" + esc(t.name) + "</option>";
      });
      html += "</optgroup>";
    });
    return html;
  }

  var widget = null;

  function mount(el, onChange) {
    var state = load();
    var info = ""; // status / error line
    var busy = false;
    var lastRank = null;
    widget = { el: el };

    function townObj() { return state.town ? findTown(state.town) : null; }

    function draw() {
      var town = townObj();
      var status;
      if (busy) status = "Finding your location…";
      else if (info) status = info;
      else if (town) {
        var hub = hubLabel(town);
        status = "Showing products near <b>" + esc(town.name) + "</b>" +
          (hub !== town.name ? " (" + esc(hub) + " area)" : "") + ", " + esc(town.province);
        if (lastRank && lastRank.widened) status += '<br><span class="nm-note">No listings in ' + esc(hub) + " yet, so we're showing " + esc(town.province) + " instead.</span>";
      } else status = "See products close to you";
      var scopes = [["town", town ? hubLabel(town) : "My town"], ["province", town ? town.province : "My province"], ["all", "Everywhere"]];
      el.innerHTML =
        '<div class="nm-bar">' +
        '<div class="nm-row"><span class="nm-pin" aria-hidden="true">📍</span><span class="nm-status">' + status + "</span></div>" +
        '<div class="nm-row nm-controls">' +
        '<button type="button" class="nm-btn" data-nm="locate"' + (busy ? " disabled" : "") + ">" + (town ? "Update my location" : "Use my location") + "</button>" +
        '<select class="nm-select" data-nm="town" aria-label="Choose your town">' + townOptions(state.town) + "</select>" +
        "</div>" +
        (town
          ? '<div class="nm-row nm-scope">' + scopes.map(function (s) {
              return '<button type="button" class="nm-chip' + (state.scope === s[0] ? " active" : "") + '" data-nm="scope" data-scope="' + s[0] + '">' + esc(s[1]) + "</button>";
            }).join("") + "</div>"
          : "") +
        "</div>";
    }

    function changed() { save(state); draw(); if (onChange) onChange(); }

    function useCoords(c) {
      var n = nearestTown(c.lat, c.lng);
      state = { town: n.town.name, scope: "town", manual: false };
      info = "";
      busy = false;
      changed();
    }
    function doLocate() {
      busy = true; info = ""; draw();
      locate().then(useCoords, function (reason) { busy = false; info = MESSAGES[reason] || MESSAGES.unavailable; draw(); });
    }

    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-nm]");
      if (!b) return;
      if (b.dataset.nm === "locate") doLocate();
      if (b.dataset.nm === "scope") { state.scope = b.dataset.scope; changed(); }
    });
    el.addEventListener("change", function (e) {
      if (e.target.dataset && e.target.dataset.nm === "town" && e.target.value) {
        state = { town: e.target.value, scope: "town", manual: true };
        info = "";
        changed();
      }
    });

    widget.apply = function (products) {
      var r = rank(products, townObj(), state.scope, true);
      var wasWidened = lastRank && lastRank.widened;
      lastRank = r;
      if (!!wasWidened !== !!r.widened) setTimeout(draw, 0); // refresh the "no listings here" note
      return r.list;
    };

    draw();
    if (!state.town) alreadyAllowed().then(function (ok) { if (ok) doLocate(); });
    return widget;
  }

  window.FarmLinkNearMe = {
    TOWNS: TOWN_LIST,
    PROVINCES: PROVINCES,
    findTown: findTown,
    hubLabel: hubLabel,
    nearestTown: nearestTown,
    locate: locate,
    productPlace: productPlace,
    rank: rank,
    load: load,
    save: save,
    alreadyAllowed: alreadyAllowed,
    MESSAGES: MESSAGES,
    mount: mount,
    // Used by home.js on the guest page.
    isMounted: function () { return !!widget; },
    apply: function (products) { return widget && widget.apply ? widget.apply(products) : products; },
  };
})();
