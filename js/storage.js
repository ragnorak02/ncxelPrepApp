/* ===== storage.js — localStorage wrapper ===== */

var Storage = (function () {
  var KEYS = {
    ATTEMPTS: 'nclex_attempts',
    STREAK: 'nclex_streak',
    LAST_ACTIVE: 'nclex_last_active',
    PREMIUM: 'nclex_premium',
  };

  function _read(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('Storage read error for key ' + key, e);
      return null;
    }
  }

  function _write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Storage write error for key ' + key, e);
    }
  }

  /** Save a single attempt record */
  function saveAttempt(record) {
    // record: { questionId, selectedKey, correct, timestamp, category }
    var attempts = getAttempts();
    attempts.push(record);
    _write(KEYS.ATTEMPTS, attempts);
  }

  /** Return all stored attempts */
  function getAttempts() {
    var data = _read(KEYS.ATTEMPTS);
    if (!Array.isArray(data)) return [];
    return data;
  }

  /** Return attempts from today only */
  function getTodayAttempts() {
    var today = _todayDateStr();
    return getAttempts().filter(function (a) {
      return a.timestamp && a.timestamp.slice(0, 10) === today;
    });
  }

  /** Get streak data { currentStreak, lastActiveDate } */
  function getStreakData() {
    var streak = _read(KEYS.STREAK);
    var lastActive = _read(KEYS.LAST_ACTIVE);
    return {
      currentStreak: typeof streak === 'number' ? streak : 0,
      lastActiveDate: typeof lastActive === 'string' ? lastActive : null,
    };
  }

  /** Update streak data */
  function setStreakData(currentStreak, lastActiveDate) {
    _write(KEYS.STREAK, currentStreak);
    _write(KEYS.LAST_ACTIVE, lastActiveDate);
  }

  /** Get premium status */
  function getPremium() {
    return _read(KEYS.PREMIUM) === true;
  }

  /** Set premium status */
  function setPremium(val) {
    _write(KEYS.PREMIUM, !!val);
  }

  /** Clear all app data */
  function clearAll() {
    Object.keys(KEYS).forEach(function (k) {
      localStorage.removeItem(KEYS[k]);
    });
  }

  /** Today's date as YYYY-MM-DD */
  function _todayDateStr() {
    return new Date().toISOString().slice(0, 10);
  }

  return {
    saveAttempt: saveAttempt,
    getAttempts: getAttempts,
    getTodayAttempts: getTodayAttempts,
    getStreakData: getStreakData,
    setStreakData: setStreakData,
    getPremium: getPremium,
    setPremium: setPremium,
    clearAll: clearAll,
  };
})();
