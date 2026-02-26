/* ===== progress.js — Streaks, accuracy, stats rendering ===== */

var Progress = (function () {
  /** Calculate and update streak based on today's activity */
  function updateStreak() {
    var data = Storage.getStreakData();
    var today = _todayStr();
    var yesterday = _yesterdayStr();

    if (data.lastActiveDate === today) {
      // Already active today, nothing to change
      return data.currentStreak;
    }

    if (data.lastActiveDate === yesterday) {
      // Consecutive day — increment
      var newStreak = data.currentStreak + 1;
      Storage.setStreakData(newStreak, today);
      return newStreak;
    }

    // Missed a day (or first ever) — reset to 1
    Storage.setStreakData(1, today);
    return 1;
  }

  /** Get current streak without modifying it */
  function getCurrentStreak() {
    var data = Storage.getStreakData();
    var today = _todayStr();
    var yesterday = _yesterdayStr();

    // If last active was today or yesterday, streak is still alive
    if (data.lastActiveDate === today || data.lastActiveDate === yesterday) {
      return data.currentStreak;
    }

    // Streak has expired
    return 0;
  }

  /** Overall accuracy: { correct, total, percentage } */
  function getOverallAccuracy() {
    var attempts = Storage.getAttempts();
    var total = attempts.length;
    if (total === 0) return { correct: 0, total: 0, percentage: 0 };
    var correct = attempts.filter(function (a) { return a.correct; }).length;
    return {
      correct: correct,
      total: total,
      percentage: Math.round((correct / total) * 100),
    };
  }

  /** Per-category accuracy: { [category]: { correct, total, percentage } } */
  function getCategoryAccuracy() {
    var attempts = Storage.getAttempts();
    var cats = {};

    attempts.forEach(function (a) {
      var cat = a.category || 'Unknown';
      if (!cats[cat]) cats[cat] = { correct: 0, total: 0 };
      cats[cat].total++;
      if (a.correct) cats[cat].correct++;
    });

    Object.keys(cats).forEach(function (cat) {
      var c = cats[cat];
      c.percentage = Math.round((c.correct / c.total) * 100);
    });

    return cats;
  }

  /** Render stats into the #stats view */
  function renderStats() {
    var streak = getCurrentStreak();
    var accuracy = getOverallAccuracy();
    var catAccuracy = getCategoryAccuracy();

    // Streak
    var streakEl = document.getElementById('stats-streak');
    if (streakEl) streakEl.textContent = streak + (streak === 1 ? ' day' : ' days');

    // Overall accuracy
    var accEl = document.getElementById('stats-accuracy');
    if (accEl) accEl.textContent = accuracy.percentage + '%';

    var totalEl = document.getElementById('stats-total-questions');
    if (totalEl) totalEl.textContent = accuracy.total + ' questions answered';

    // Category breakdown
    var container = document.getElementById('category-breakdown');
    if (!container) return;

    var catKeys = Object.keys(catAccuracy);
    if (catKeys.length === 0) {
      container.innerHTML = '<p class="empty-state">No data yet. Start studying!</p>';
      return;
    }

    var html = '';
    catKeys.forEach(function (cat) {
      var c = catAccuracy[cat];
      html += '<div class="category-bar">' +
        '<div class="category-bar-header">' +
          '<span class="category-bar-name">' + _escapeHtml(cat) + '</span>' +
          '<span class="category-bar-value">' + c.percentage + '% (' + c.correct + '/' + c.total + ')</span>' +
        '</div>' +
        '<div class="category-bar-track">' +
          '<div class="category-bar-fill" style="width:' + c.percentage + '%"></div>' +
        '</div>' +
      '</div>';
    });
    container.innerHTML = html;
  }

  function _todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function _yesterdayStr() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  }

  function _escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return {
    updateStreak: updateStreak,
    getCurrentStreak: getCurrentStreak,
    getOverallAccuracy: getOverallAccuracy,
    getCategoryAccuracy: getCategoryAccuracy,
    renderStats: renderStats,
  };
})();
