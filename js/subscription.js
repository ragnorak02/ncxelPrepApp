/* ===== subscription.js — Mock subscription logic ===== */

var Subscription = (function () {
  /** Check whether the user has premium */
  function isPremium() {
    return Storage.getPremium();
  }

  /** Toggle premium on/off (mock) */
  function togglePremium() {
    var current = isPremium();
    Storage.setPremium(!current);
    return !current;
  }

  return {
    isPremium: isPremium,
    togglePremium: togglePremium,
  };
})();
