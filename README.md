# NCLEX Daily Study App

A mobile-first Progressive Web App for daily NCLEX nursing exam preparation.

**Not affiliated with or endorsed by NCSBN.**

## Features

- 10 daily practice questions (free tier)
- Immediate feedback with detailed rationales for correct and incorrect answers
- Streak tracking for consecutive study days
- Category-based accuracy analytics
- Offline capable (works without internet after first load)
- Premium mode toggle for unlimited daily questions

## Categories Covered

- Safe and Effective Care Environment
- Health Promotion and Maintenance
- Psychosocial Integrity
- Physiological Integrity
- Pharmacology

## Run Locally

1. Clone or download this repository
2. Open `index.html` in any modern web browser
3. No build tools, servers, or dependencies required

> **Note:** Service worker features (offline caching) require serving from a web server or `localhost`. When opening `index.html` directly via `file://`, all features work except the service worker.

## Deploy to GitHub Pages

1. Push the repository to GitHub
2. Go to **Settings** > **Pages**
3. Under **Source**, select **Deploy from a branch**
4. Choose the **main** branch and **/ (root)** folder
5. Click **Save**
6. Your app will be live at `https://<username>.github.io/<repo-name>/`

## Tech Stack

- Vanilla HTML5, CSS3, JavaScript
- No frameworks or build tools
- localStorage for data persistence
- Service Worker for offline support

## App Version

v1.0 — MVP
