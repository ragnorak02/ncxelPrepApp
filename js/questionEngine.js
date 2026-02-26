/* ===== questionEngine.js — Load, render, evaluate, limit, session ===== */

var QuestionEngine = (function () {
  var questions = [];
  var sessionQuestions = [];
  var currentIndex = 0;
  var selectedKey = null;
  var sessionResults = [];
  var isAnswered = false;
  var isLoading = false;

  var DAILY_LIMIT = 10;

  /** Load questions from JSON */
  function loadQuestions(callback) {
    if (isLoading) return;
    isLoading = true;

    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'data/questions.json', true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      isLoading = false;

      if (xhr.status === 200 || xhr.status === 0) {
        try {
          var parsed = JSON.parse(xhr.responseText);
          questions = _validateQuestions(parsed);
          if (callback) callback(null, questions);
        } catch (e) {
          console.error('Failed to parse questions JSON:', e);
          if (callback) callback('Failed to load questions. Please try again.');
        }
      } else {
        console.error('Failed to fetch questions:', xhr.status);
        if (callback) callback('Failed to load questions. Please try again.');
      }
    };
    xhr.onerror = function () {
      isLoading = false;
      if (callback) callback('Failed to load questions. Please check your connection.');
    };
    xhr.send();
  }

  /** Validate question objects, filter out invalid ones */
  function _validateQuestions(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (q) {
      return q &&
        typeof q.id === 'string' &&
        typeof q.stem === 'string' &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        typeof q.correctKey === 'string' &&
        q.rationales &&
        typeof q.rationales.correct === 'string' &&
        q.rationales.wrongByKey &&
        typeof q.category === 'string';
    });
  }

  /** Get remaining questions for today */
  function getRemainingToday() {
    var todayCount = Storage.getTodayAttempts().length;
    if (Subscription.isPremium()) return Infinity;
    return Math.max(0, DAILY_LIMIT - todayCount);
  }

  /** Has the user reached today's limit? */
  function hasReachedLimit() {
    if (Subscription.isPremium()) return false;
    return Storage.getTodayAttempts().length >= DAILY_LIMIT;
  }

  /** Get count of questions answered today */
  function getTodayCount() {
    return Storage.getTodayAttempts().length;
  }

  /** Start a new session of questions */
  function startSession() {
    var remaining = getRemainingToday();
    if (remaining <= 0) return false;

    // Shuffle all questions and pick up to remaining count
    var shuffled = _shuffle(questions.slice());

    // Exclude questions already answered today
    var todayIds = {};
    Storage.getTodayAttempts().forEach(function (a) {
      todayIds[a.questionId] = true;
    });

    var available = shuffled.filter(function (q) { return !todayIds[q.id]; });

    var count = Math.min(available.length, remaining === Infinity ? available.length : remaining);
    sessionQuestions = available.slice(0, count);
    currentIndex = 0;
    selectedKey = null;
    sessionResults = [];
    isAnswered = false;

    if (sessionQuestions.length === 0) return false;
    return true;
  }

  /** Get current question */
  function getCurrentQuestion() {
    return sessionQuestions[currentIndex] || null;
  }

  /** Get session progress info */
  function getProgress() {
    return {
      current: currentIndex + 1,
      total: sessionQuestions.length,
    };
  }

  /** Render the current question into the DOM */
  function renderCurrentQuestion() {
    var q = getCurrentQuestion();
    if (!q) return;

    selectedKey = null;
    isAnswered = false;

    // Counter
    var counterEl = document.getElementById('question-counter');
    if (counterEl) {
      counterEl.textContent = 'Question ' + (currentIndex + 1) + ' of ' + sessionQuestions.length;
    }

    // Category
    var catEl = document.getElementById('question-category');
    if (catEl) catEl.textContent = q.category;

    // Stem
    var stemEl = document.getElementById('question-stem');
    if (stemEl) stemEl.textContent = q.stem;

    // Options
    var container = document.getElementById('options-container');
    if (!container) return;

    container.innerHTML = '';
    q.options.forEach(function (opt) {
      var btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.setAttribute('data-key', opt.key);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', 'false');
      btn.setAttribute('aria-label', 'Option ' + opt.key + ': ' + opt.text);

      btn.innerHTML =
        '<span class="option-key">' + _escapeHtml(opt.key) + '</span>' +
        '<span class="option-text">' + _escapeHtml(opt.text) + '</span>';

      btn.addEventListener('click', function () {
        if (isAnswered) return;
        _selectOption(opt.key);
      });

      container.appendChild(btn);
    });

    // Submit button
    var submitBtn = document.getElementById('submit-answer-btn');
    if (submitBtn) {
      submitBtn.classList.remove('hidden');
      submitBtn.disabled = true;
    }
  }

  /** Handle option selection */
  function _selectOption(key) {
    if (isAnswered) return;
    selectedKey = key;

    // Update visual state
    var buttons = document.querySelectorAll('#options-container .option-btn');
    buttons.forEach(function (btn) {
      var k = btn.getAttribute('data-key');
      btn.classList.toggle('selected', k === key);
      btn.setAttribute('aria-checked', k === key ? 'true' : 'false');
    });

    // Enable submit
    var submitBtn = document.getElementById('submit-answer-btn');
    if (submitBtn) submitBtn.disabled = false;
  }

  /** Evaluate the submitted answer, returns { correct, correctKey, selectedKey } */
  function submitAnswer() {
    if (!selectedKey || isAnswered) return null;
    isAnswered = true;

    var q = getCurrentQuestion();
    var correct = selectedKey === q.correctKey;

    // Save attempt
    Storage.saveAttempt({
      questionId: q.id,
      selectedKey: selectedKey,
      correct: correct,
      timestamp: new Date().toISOString(),
      category: q.category,
    });

    // Update streak
    Progress.updateStreak();

    // Track in session
    sessionResults.push({
      questionId: q.id,
      correct: correct,
      stem: q.stem,
    });

    // Visual feedback on options
    var buttons = document.querySelectorAll('#options-container .option-btn');
    buttons.forEach(function (btn) {
      var k = btn.getAttribute('data-key');
      btn.classList.add('disabled');
      if (k === q.correctKey) {
        btn.classList.add('correct');
        btn.classList.remove('selected');
      } else if (k === selectedKey && !correct) {
        btn.classList.add('incorrect');
      } else {
        btn.classList.remove('selected');
      }
    });

    // Hide submit button
    var submitBtn = document.getElementById('submit-answer-btn');
    if (submitBtn) submitBtn.classList.add('hidden');

    return {
      correct: correct,
      correctKey: q.correctKey,
      selectedKey: selectedKey,
    };
  }

  /** Render rationale for the current question */
  function renderRationale(result) {
    var q = getCurrentQuestion();
    if (!q) return;

    // Banner
    var banner = document.getElementById('result-banner');
    if (banner) {
      banner.className = 'result-banner ' + (result.correct ? 'correct' : 'incorrect');
      banner.textContent = result.correct ? 'Correct!' : 'Incorrect';
    }

    // Correct rationale
    var correctRatEl = document.getElementById('correct-rationale');
    if (correctRatEl) {
      correctRatEl.textContent = q.rationales.correct;
    }

    // Wrong rationales
    var wrongContainer = document.getElementById('wrong-rationales-container');
    if (wrongContainer) {
      wrongContainer.innerHTML = '';
      q.options.forEach(function (opt) {
        if (opt.key === q.correctKey) return;
        var wrongText = q.rationales.wrongByKey[opt.key];
        if (!wrongText) return;

        var card = document.createElement('div');
        card.className = 'wrong-rationale-card';
        card.innerHTML =
          '<h4>Option ' + _escapeHtml(opt.key) + ': ' + _escapeHtml(opt.text) + '</h4>' +
          '<p>' + _escapeHtml(wrongText) + '</p>';
        wrongContainer.appendChild(card);
      });
    }

    // Update next button text
    var nextBtn = document.getElementById('next-question-btn');
    if (nextBtn) {
      var isLast = currentIndex >= sessionQuestions.length - 1;
      nextBtn.textContent = isLast ? 'View Results' : 'Next Question';
    }
  }

  /** Advance to next question. Returns false if session is complete. */
  function nextQuestion() {
    currentIndex++;
    if (currentIndex >= sessionQuestions.length) {
      return false; // session done
    }
    return true;
  }

  /** Get session results summary */
  function getSessionResults() {
    var correct = sessionResults.filter(function (r) { return r.correct; }).length;
    return {
      results: sessionResults,
      correct: correct,
      total: sessionResults.length,
      percentage: sessionResults.length > 0 ? Math.round((correct / sessionResults.length) * 100) : 0,
    };
  }

  /** Render session results into #results view */
  function renderSessionResults() {
    var summary = getSessionResults();

    var scoreEl = document.getElementById('session-score');
    if (scoreEl) {
      scoreEl.textContent = summary.correct + ' / ' + summary.total + ' (' + summary.percentage + '%)';
    }

    var breakdownEl = document.getElementById('session-breakdown');
    if (breakdownEl) {
      var html = '';
      summary.results.forEach(function (r, i) {
        var icon = r.correct ? '✅' : '❌';
        var stemPreview = r.stem.length > 60 ? r.stem.substring(0, 60) + '...' : r.stem;
        html += '<div class="session-item">' +
          '<span class="session-item-icon">' + icon + '</span>' +
          '<span>Q' + (i + 1) + ': ' + _escapeHtml(stemPreview) + '</span>' +
        '</div>';
      });
      breakdownEl.innerHTML = html;
    }
  }

  function _shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function _escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return {
    loadQuestions: loadQuestions,
    getRemainingToday: getRemainingToday,
    hasReachedLimit: hasReachedLimit,
    getTodayCount: getTodayCount,
    startSession: startSession,
    getCurrentQuestion: getCurrentQuestion,
    getProgress: getProgress,
    renderCurrentQuestion: renderCurrentQuestion,
    submitAnswer: submitAnswer,
    renderRationale: renderRationale,
    nextQuestion: nextQuestion,
    getSessionResults: getSessionResults,
    renderSessionResults: renderSessionResults,
  };
})();
