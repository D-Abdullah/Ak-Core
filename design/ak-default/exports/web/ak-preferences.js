/* AK Default — the visitor's preferences: text size, less motion, more contrast.
   Load it in <head> without defer or async, so that it runs before the first paint: <script src="/assets/ak-preferences.js"></script>
   It reads localStorage["ak-preferences"] and sets data-ak-pref-* on <html>; the CSS of the system does the rest. It can only ask for more than the
   system setting. It holds no text: a settings form brings its own labels and status messages (see the Preferences card).
   It sends nothing anywhere. Without it, or with storage blocked, the page works and the system settings apply. */
(function () {
  'use strict';
  var KEY = 'ak-preferences';
  var VALUES = { text: ['large', 'larger'], motion: ['reduce'], contrast: ['more'] };
  var QUERY = { motion: '(prefers-reduced-motion: reduce)', contrast: '(prefers-contrast: more)' };
  var root = document.documentElement;

  /* Anything but a known value is dropped, so a damaged or old entry cannot break the page. */
  function clean(stored) {
    var out = {};
    Object.keys(VALUES).forEach(function (name) {
      if (stored && VALUES[name].indexOf(stored[name]) >= 0) out[name] = stored[name];
    });
    return out;
  }
  /* Storage throws when the browser blocks it (private windows, strict settings). */
  function read() {
    try { return clean(JSON.parse(window.localStorage.getItem(KEY))); } catch (e) { return {}; }
  }
  function save(choice) {
    try { window.localStorage.setItem(KEY, JSON.stringify(choice)); return true; } catch (e) { return false; }
  }
  function apply(choice) {
    Object.keys(VALUES).forEach(function (name) {
      if (choice[name]) root.setAttribute('data-ak-pref-' + name, choice[name]);
      else root.removeAttribute('data-ak-pref-' + name);
    });
  }

  var choice = read();
  apply(choice);

  /* Shows the choice in every form and switches the controls on: they ship disabled, because without this script they would do nothing. */
  function sync() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ak-preferences] fieldset[disabled]'), function (f) { f.disabled = false; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ak-preferences] [data-ak-pref]'), function (input) {
      var value = choice[input.getAttribute('data-ak-pref')];
      input.checked = input.type === 'radio' ? input.value === (value || 'default') : Boolean(value);
    });
  }

  document.addEventListener('change', function (event) {
    var input = event.target;
    var form = input.closest && input.closest('[data-ak-preferences]');
    var name = form && input.getAttribute('data-ak-pref');
    if (!name || !VALUES[name]) return;
    var on = input.type === 'radio' || input.checked;
    choice[name] = on ? input.value : undefined;
    choice = clean(choice);
    apply(choice);
    var saved = save(choice);
    sync();

    var status = form.querySelector('[data-ak-pref-status]');
    if (!status) return;
    var device = !on && QUERY[name] && window.matchMedia(QUERY[name]).matches;
    var message = input.getAttribute(on ? 'data-ak-msg-on' : device ? 'data-ak-msg-device' : 'data-ak-msg-off') || '';
    if (!saved) message += ' ' + (form.getAttribute('data-ak-msg-unsaved') || '');
    status.textContent = message.trim();
  });
  /* a choice made in another tab */
  window.addEventListener('storage', function (event) {
    if (event.key !== KEY && event.key !== null) return;
    choice = read();
    apply(choice);
    sync();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
  /* for a form that a framework adds later: call window.akPreferences.sync() */
  window.akPreferences = { sync: sync };
})();
