# Hybrid Athlete – PPL Tracker

A mobile-first, dark-mode, local-first training tracker for a six-week hybrid PPL programme.

## Features
- Six-week PPL schedule: Sunday Push A, Monday Pull A, Tuesday Legs A, Wednesday Push B, Thursday Pull B, Friday Legs B, Saturday gym rest.
- Gym logs: exercise, weight (kg), reps, RPE and notes.
- Pull-up tracking through regular exercise logs.
- Running and swimming logs: duration, distance, average HR, effort and notes.
- Recovery check-ins: body weight, sleep, recovery, soreness and energy.
- Daily and weekly ChatGPT prompt generation.
- CSV export and JSON backup/restore.
- PWA manifest and service worker for Home Screen installation and basic offline caching.

## Publish with GitHub Pages
1. Upload the contents of this folder to the root of your repository (the `index.html` file must be at repository root).
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose branch **main** and folder **/(root)**, then Save.
5. Wait for GitHub Pages to publish. Your site should appear at:
   `https://lakhu1390.github.io/hybrid-ppl-tracker/`
6. Open the published URL in Safari on iPhone → Share → Add to Home Screen.

## Data and privacy
- Workout data is stored in this browser's localStorage on this device.
- It is not automatically synced to GitHub or another device.
- Use **AI Coach → Download JSON backup** or **CSV** regularly.
- To analyse in ChatGPT, generate a prompt in the AI Coach tab, copy it, and paste it into ChatGPT.
- This version does not call the OpenAI API and does not include API keys.
- Do not store sensitive medical information in free-text notes.

## Notes
- GitHub Pages hosting is free for public repositories.
- The app is a personal tracker, not a medical device or substitute for clinical advice.
- The service worker requires HTTPS (GitHub Pages provides HTTPS).
