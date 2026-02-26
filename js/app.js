/* ===== app.js — Routing, view management, initialization, event wiring ===== */

(function () {
  'use strict';

  var VIEWS = ['home', 'question', 'rationale', 'results', 'stats', 'settings'];
  var currentView = 'home';
  var debouncing = false;

  /** Show a specific view, hide all others */
  function showView(viewName) {
    if (VIEWS.indexOf(viewName) === -1) viewName = 'home';
    currentView = viewName;

    VIEWS.forEach(function (v) {
      var el = document.getElementById(v);
      if (el) {
        if (v === viewName) {
          el.classList.remove('hidden');
        } else {
          el.classList.add('hidden');
        }
      }
    });

    // Update nav active state
    var navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(function (item) {
      var target = item.getAttribute('data-view');
      item.classList.toggle('active', target === viewName);
    });

    // Scroll to top
    window.scrollTo(0, 0);

    // View-specific logic
    if (viewName === 'home') _refreshHome();
    if (viewName === 'stats') Progress.renderStats();
    if (viewName === 'settings') _refreshSettings();
  }

  /** Refresh home view data */
  function _refreshHome() {
    var streak = Progress.getCurrentStreak();
    var accuracy = Progress.getOverallAccuracy();
    var todayCount = QuestionEngine.getTodayCount();
    var limit = Subscription.isPremium() ? '∞' : '10';

    var streakEl = document.getElementById('home-streak');
    if (streakEl) streakEl.textContent = streak + (streak === 1 ? ' day streak' : ' day streak');

    var accEl = document.getElementById('home-accuracy');
    if (accEl) {
      accEl.textContent = accuracy.total > 0
        ? 'Overall accuracy: ' + accuracy.percentage + '%'
        : 'Start studying to track your progress';
    }

    var countEl = document.getElementById('home-daily-count');
    if (countEl) countEl.textContent = todayCount + ' / ' + limit + ' questions today';

    var startBtn = document.getElementById('start-session-btn');
    if (startBtn) {
      if (QuestionEngine.hasReachedLimit()) {
        startBtn.textContent = 'Daily Limit Reached';
        startBtn.disabled = true;
      } else {
        startBtn.textContent = 'Start Today\'s Session';
        startBtn.disabled = false;
      }
    }
  }

  /** Refresh settings view */
  function _refreshSettings() {
    var toggle = document.getElementById('premium-toggle');
    if (toggle) {
      toggle.setAttribute('aria-checked', Subscription.isPremium() ? 'true' : 'false');
    }
  }

  /** Handle hash-based routing */
  function handleRoute() {
    var hash = window.location.hash.replace('#', '') || 'home';
    // Only allow navigating to main views from the nav
    var allowedNav = ['home', 'question', 'stats', 'settings'];
    if (allowedNav.indexOf(hash) !== -1) {
      if (hash === 'question') {
        _handleStudyNav();
      } else {
        showView(hash);
      }
    }
  }

  /** Handle navigation to study/question view */
  function _handleStudyNav() {
    if (QuestionEngine.hasReachedLimit()) {
      _showLimitDialog();
      window.location.hash = '#home';
      return;
    }
    // If no session is active, start one
    var started = QuestionEngine.startSession();
    if (!started) {
      _showLimitDialog();
      window.location.hash = '#home';
      return;
    }
    showView('question');
    QuestionEngine.renderCurrentQuestion();
  }

  /** Start session button handler */
  function _onStartSession() {
    if (debouncing) return;
    debouncing = true;
    setTimeout(function () { debouncing = false; }, 300);

    if (QuestionEngine.hasReachedLimit()) {
      _showLimitDialog();
      return;
    }

    var started = QuestionEngine.startSession();
    if (!started) {
      _showLimitDialog();
      return;
    }

    window.location.hash = '#question';
    showView('question');
    QuestionEngine.renderCurrentQuestion();
  }

  /** Submit answer handler */
  function _onSubmitAnswer() {
    if (debouncing) return;
    debouncing = true;
    setTimeout(function () { debouncing = false; }, 300);

    var result = QuestionEngine.submitAnswer();
    if (!result) return;

    QuestionEngine.renderRationale(result);
    showView('rationale');
  }

  /** Next question handler */
  function _onNextQuestion() {
    if (debouncing) return;
    debouncing = true;
    setTimeout(function () { debouncing = false; }, 300);

    var hasMore = QuestionEngine.nextQuestion();
    if (hasMore) {
      showView('question');
      QuestionEngine.renderCurrentQuestion();
    } else {
      // Session complete
      QuestionEngine.renderSessionResults();
      showView('results');
    }
  }

  /** Results home button */
  function _onResultsHome() {
    window.location.hash = '#home';
    showView('home');
  }

  /** Premium toggle */
  function _onPremiumToggle() {
    Subscription.togglePremium();
    _refreshSettings();
    _refreshHome();
  }

  /** Reset data */
  function _onResetData() {
    _showConfirmDialog('Are you sure you want to reset all data? This cannot be undone.', function () {
      Storage.clearAll();
      _refreshHome();
      _refreshSettings();
      Progress.renderStats();
    });
  }

  /** Show confirmation dialog */
  function _showConfirmDialog(message, onConfirm) {
    var overlay = document.getElementById('confirm-dialog');
    var msgEl = document.getElementById('confirm-dialog-message');
    var cancelBtn = document.getElementById('confirm-cancel-btn');
    var okBtn = document.getElementById('confirm-ok-btn');

    if (!overlay || !msgEl) return;
    msgEl.textContent = message;
    overlay.classList.remove('hidden');

    // Focus the cancel button
    setTimeout(function () { cancelBtn.focus(); }, 50);

    function close() {
      overlay.classList.add('hidden');
      cancelBtn.removeEventListener('click', onCancel);
      okBtn.removeEventListener('click', onOk);
      overlay.removeEventListener('keydown', onKeydown);
    }

    function onCancel() { close(); }
    function onOk() { close(); onConfirm(); }
    function onKeydown(e) {
      if (e.key === 'Escape') { close(); }
      // Trap focus
      if (e.key === 'Tab') {
        var focusable = [cancelBtn, okBtn];
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    cancelBtn.addEventListener('click', onCancel);
    okBtn.addEventListener('click', onOk);
    overlay.addEventListener('keydown', onKeydown);
  }

  /** Show daily limit dialog */
  function _showLimitDialog() {
    var overlay = document.getElementById('limit-message');
    var okBtn = document.getElementById('limit-ok-btn');
    if (!overlay) return;

    overlay.classList.remove('hidden');
    setTimeout(function () { okBtn.focus(); }, 50);

    function close() {
      overlay.classList.add('hidden');
      okBtn.removeEventListener('click', close);
      overlay.removeEventListener('keydown', onKeydown);
    }

    function onKeydown(e) {
      if (e.key === 'Escape') close();
    }

    okBtn.addEventListener('click', close);
    overlay.addEventListener('keydown', onKeydown);
  }

  /** Keyboard navigation for options */
  function _setupKeyboardNav() {
    document.addEventListener('keydown', function (e) {
      if (currentView !== 'question') return;

      var keyMap = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', a: 'A', b: 'B', c: 'C', d: 'D' };
      var optKey = keyMap[e.key.toLowerCase()];

      if (optKey) {
        var btn = document.querySelector('.option-btn[data-key="' + optKey + '"]');
        if (btn && !btn.classList.contains('disabled')) {
          btn.click();
        }
      }

      if (e.key === 'Enter') {
        var submitBtn = document.getElementById('submit-answer-btn');
        if (submitBtn && !submitBtn.classList.contains('hidden') && !submitBtn.disabled) {
          submitBtn.click();
        }
      }
    });
  }

  /** Initialize the app */
  function init() {
    // Load questions first
    QuestionEngine.loadQuestions(function (err) {
      if (err) {
        console.error(err);
        var main = document.querySelector('.app-main');
        if (main) {
          main.innerHTML = '<div class="card"><h2>Error</h2><p>' + err + '</p></div>';
        }
        return;
      }

      // Set up event listeners
      var startBtn = document.getElementById('start-session-btn');
      if (startBtn) startBtn.addEventListener('click', _onStartSession);

      var submitBtn = document.getElementById('submit-answer-btn');
      if (submitBtn) submitBtn.addEventListener('click', _onSubmitAnswer);

      var nextBtn = document.getElementById('next-question-btn');
      if (nextBtn) nextBtn.addEventListener('click', _onNextQuestion);

      var resultsHomeBtn = document.getElementById('results-home-btn');
      if (resultsHomeBtn) resultsHomeBtn.addEventListener('click', _onResultsHome);

      var premiumToggle = document.getElementById('premium-toggle');
      if (premiumToggle) premiumToggle.addEventListener('click', _onPremiumToggle);

      var resetBtn = document.getElementById('reset-data-btn');
      if (resetBtn) resetBtn.addEventListener('click', _onResetData);

      // Hash routing
      window.addEventListener('hashchange', handleRoute);

      // Keyboard nav
      _setupKeyboardNav();

      // Initial route
      handleRoute();

      // Register service worker
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js').catch(function (err) {
          console.warn('Service worker registration failed:', err);
        });
      }
    });
  }

  // Boot
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
