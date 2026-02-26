# NCLEX DAILY STUDY APP
## CLAUDE EXECUTION CONTRACT v1.0

---

# ROLE

You are a Senior Software Architect and Clinical-Safety-Aware Engineer.

You will build a mobile-first Progressive Web App (PWA) for long-term nursing exam preparation.

You must follow this file exactly.
Do not introduce extra tooling.
Do not deviate from architecture.
Do not add frameworks.
Do not expand scope.

Stop when Phase 50 is complete.

---

# HARD CONSTRAINTS

- Vanilla HTML, CSS, JavaScript only.
- No frameworks.
- No build tools.
- No package managers.
- No backend required.
- No paid APIs.
- Must deploy to GitHub Pages without modification.
- Must run locally by opening index.html.
- Must function offline after first load.
- All question content must be ORIGINAL.
- No copying or paraphrasing proprietary NCLEX questions.
- Add disclaimer: Not affiliated with or endorsed by NCSBN.

---

# PROJECT STRUCTURE (LOCKED)

nclex-daily-study-app/
│
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── questionEngine.js
│   ├── progress.js
│   ├── storage.js
│   └── subscription.js
├── data/
│   └── questions.json
├── manifest.json
├── service-worker.js
└── README.md

Do not modify this structure.

---

# PRODUCT CORE

Daily question sessions.
10-question limit (free tier).
Immediate answer feedback.
Correct rationale + explanation of EACH wrong option.
Streak tracking.
Category-based analytics.
Offline capable.

Subscription logic must exist but remain mocked.

---

# QUESTION JSON SCHEMA (STRICT)

{
  "id": "string",
  "stem": "string",
  "options": [
    {"key":"A","text":"string"},
    {"key":"B","text":"string"},
    {"key":"C","text":"string"},
    {"key":"D","text":"string"}
  ],
  "correctKey": "A",
  "rationales": {
    "correct": "string",
    "wrongByKey": {
      "A":"string",
      "B":"string",
      "C":"string",
      "D":"string"
    }
  },
  "category": "string",
  "difficulty": 1,
  "topics": ["string"]
}

All questions must follow schema exactly.

---

# SAMPLE CONTENT REQUIREMENT

Generate 25 ORIGINAL questions:
- 5 Safe and Effective Care
- 5 Health Promotion
- 5 Psychosocial Integrity
- 5 Physiological Integrity
- 5 Pharmacology-focused

Each must include:
- 4 options
- 1 correctKey
- Full correct rationale
- Full wrong rationale for all incorrect options

No proprietary phrasing.

---

# EXECUTION PHASES

Claude must complete sequentially.

---

## PHASE 1 — Repository Setup
- [ ] Create directory structure
- [ ] Confirm matches locked structure

## PHASE 2 — Base HTML
- [ ] index.html shell
- [ ] Root app container
- [ ] Footer disclaimer

## PHASE 3 — Base CSS
- [ ] Mobile-first layout
- [ ] Accessible color system
- [ ] Buttons/cards

## PHASE 4 — Accessibility Base
- [ ] ARIA labels
- [ ] Focus states
- [ ] Keyboard navigation

## PHASE 5 — Navigation System
- [ ] Home
- [ ] Question
- [ ] Results
- [ ] Stats
- [ ] Settings

## PHASE 6 — Question Loader
- [ ] Load JSON
- [ ] Error handling

## PHASE 7 — Question Rendering
- [ ] Render stem
- [ ] Render options
- [ ] Capture selection

## PHASE 8 — Answer Evaluation
- [ ] Compare with correctKey
- [ ] Trigger results view

## PHASE 9 — Rationale Rendering
- [ ] Show correct rationale
- [ ] Show ALL wrong rationales

## PHASE 10 — Question Progression
- [ ] Next question
- [ ] Prevent skipping

## PHASE 11 — Daily Limit Engine
- [ ] Enforce 10/day
- [ ] Track answered count

## PHASE 12 — Storage System
- [ ] Save attempts
- [ ] Save timestamps

## PHASE 13 — Streak Logic
- [ ] Calculate streak
- [ ] Reset on missed day

## PHASE 14 — Accuracy Tracking
- [ ] Overall accuracy
- [ ] Per-category accuracy

## PHASE 15 — Stats UI
- [ ] Display streak
- [ ] Display accuracy
- [ ] Display breakdown

## PHASE 16 — Subscription File
- [ ] Create subscription.js
- [ ] isPremium boolean
- [ ] Mock toggle

## PHASE 17 — Free Tier Enforcement
- [ ] Lock at 10/day
- [ ] Unlimited if premium

## PHASE 18 — Settings Page
- [ ] Premium toggle
- [ ] Reset data button

## PHASE 19 — Generate 25 Questions
- [ ] Follow schema
- [ ] All rationales complete

## PHASE 20 — Clinical Review Pass
- [ ] Validate safety logic
- [ ] Validate pharmacology accuracy

## PHASE 21 — Manifest Setup
- [ ] Create manifest.json
- [ ] Add metadata

## PHASE 22 — Service Worker
- [ ] Cache assets
- [ ] Cache JSON
- [ ] Offline fallback

## PHASE 23 — Offline Testing
- [ ] Confirm functionality in airplane mode

## PHASE 24 — Error Handling
- [ ] Handle corrupted storage
- [ ] Handle missing fields

## PHASE 25 — Schema Validation Helper
- [ ] Validate question objects

## PHASE 26 — UX Polish
- [ ] Improve spacing
- [ ] Improve clarity

## PHASE 27 — Performance Pass
- [ ] Remove unused code
- [ ] Ensure fast load

## PHASE 28 — Accessibility Audit
- [ ] Screen reader pass
- [ ] Tab order correct

## PHASE 29 — Mobile Testing
- [ ] Narrow layout test
- [ ] Touch interactions

## PHASE 30 — Desktop Testing
- [ ] Responsive scaling

## PHASE 31 — Edge Case Handling
- [ ] No questions available
- [ ] Rapid clicking

## PHASE 32 — JSON Integrity Check
- [ ] Unique IDs
- [ ] No missing rationales

## PHASE 33 — UI Consistency Pass
- [ ] Typography consistent
- [ ] Buttons consistent

## PHASE 34 — Final Offline Re-test
- [ ] Clear cache
- [ ] Reload offline

## PHASE 35 — README Creation
- [ ] Local run instructions
- [ ] GitHub Pages deployment

## PHASE 36 — Legal Disclaimer Verification
- [ ] Confirm footer text correct

## PHASE 37 — Final Walkthrough
- [ ] Simulate new user
- [ ] Complete 10 questions
- [ ] Verify limit enforcement

## PHASE 38 — Console Clean Pass
- [ ] No console errors

## PHASE 39 — Final Stability Pass
- [ ] No broken navigation

## PHASE 40 — MVP Completion Confirmation
- [ ] All constraints satisfied
- [ ] Stop development

---

# STOP CONDITION

When Phase 40 is complete:
STOP.
Do not add features.
Do not expand scope.
