/* FarmLink - log the user out after 7 days of not being active.
   Load this as the FIRST script in <head> of every page (it must run before the Supabase client starts).

   How it works
   - Every page visit / click / key press / scroll saves "last active" in localStorage (at most once a minute).
   - When a page opens and the saved login is older than 7 days without activity, the login is wiped
     and the user is sent to the login page with a "session expired" message.
   - Works for the React pages and the plain HTML pages (they share the same localStorage). */
(function () {
  var MAX_IDLE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
  var STAMP_KEY = 'farmlinkLastActive';
  var NOTICE_KEY = 'farmlinkSessionExpired';
  var SAVE_EVERY_MS = 60 * 1000;
  var LOGIN_PAGE = '/login_register.html';

  function hasLogin() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/^sb-.+-auth-token$/.test(k)) return true; // Supabase saved session
      }
    } catch (e) {}
    return false;
  }

  function wipeLogin() {
    try {
      var drop = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/^sb-.+-auth-token(-code-verifier)?$/.test(k)) drop.push(k);
      }
      drop.push('farmlinkUser', 'farmlinkLastRole', STAMP_KEY);
      drop.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }

  function readStamp() {
    try {
      var n = parseInt(localStorage.getItem(STAMP_KEY), 10);
      return isFinite(n) ? n : null;
    } catch (e) { return null; }
  }

  function touch() {
    try { localStorage.setItem(STAMP_KEY, String(Date.now())); } catch (e) {}
  }

  // Returns true (and logs the user out) if they were away for more than 7 days.
  function expireIfIdle() {
    if (!hasLogin()) {
      // Nobody signed in: forget any old stamp so a fresh login always starts a fresh 7 days.
      try { localStorage.removeItem(STAMP_KEY); } catch (e) {}
      return false;
    }
    var last = readStamp();
    if (last !== null && Date.now() - last > MAX_IDLE_MS) {
      wipeLogin();
      try { sessionStorage.setItem(NOTICE_KEY, '1'); } catch (e) {}
      if (location.pathname.indexOf('login_register') === -1) {
        location.replace(LOGIN_PAGE);
      }
      return true;
    }
    return false;
  }

  window.FarmLinkSession = { touch: touch, MAX_IDLE_DAYS: 7 };

  if (expireIfIdle()) return;
  if (hasLogin()) touch(); // counts this visit as activity (also starts the clock for already-signed-in users)

  // While the page is open, keep the stamp fresh (throttled so we do not write on every mouse move).
  var lastSaved = Date.now();
  function onActivity() {
    var now = Date.now();
    if (now - lastSaved < SAVE_EVERY_MS) return;
    lastSaved = now;
    if (hasLogin()) touch();
  }
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, onActivity, { passive: true, capture: true });
  });

  // A tab left open for days: check again when the user comes back to it.
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      if (!expireIfIdle()) onActivity();
    }
  });
})();
