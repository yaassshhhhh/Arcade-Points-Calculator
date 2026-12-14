# Google Cloud Arcade Points Calculator 2026

A multi-platform toolkit to calculate **Google Cloud Arcade 2026** points, Facilitator Milestones, Skill Badges, Live Monthly Games, Swag Tiers, Leaderboard Rankings, and AI Agent Build-a-thon bonuses.

Live Web App: **[arcade-points-calc.vercel.app](https://arcade-points-calc.vercel.app)**

---

## Tech Stack & Components

| Component | Language / Stack | Path |
| --- | --- | --- |
| **Web App & API** | JavaScript (Next.js 16, React, Tailwind CSS) | [`app/`](app), [`lib/`](lib), [`components/`](components) |
| **Chrome Extension** | JavaScript, HTML, CSS (Manifest V3) | [`chrome-extension/`](chrome-extension) |
| **Python CLI & Parser** | Python 3.9+ | [`python/`](python) |
| **Dart CLI Calculator** | Dart 3 | [`dart/`](dart) |

---

## Project Structure

- `app/` & `components/` & `lib/` — Next.js App Router dashboard, Live Leaderboard, Skill Badges Archive (102 active badges + legacy aliases), Auto-synced Monthly Resources (`api/arcade-games`), Swags Tier Viewer, and Scoring Engine (`lib/arcadePoints.js`).
- `chrome-extension/` — Chrome Manifest V3 popup dashboard (`arcade-points-calc.vercel.app/dashboard`) + Money Heist lab UI theme injected on Skills Boost / Google Skills pages.
- `python/` — Standard-library Python CLI (`python/arcade_calculator.py`) mirroring the exact 2026 rules & Facilitator window (`Jul 13 – Sep 14, 2026`) plus game text parser (`python/parse_points.py`).
- `dart/` — Zero-dependency Dart 3 CLI engine (`dart/lib/points_engine.dart`, `dart/bin/arcade_calculator.dart`) evaluating public profiles against `config/` and `public/data/`.
- `scripts/` — Node.js maintenance scripts for live game sync (`fetch-arcade-games.mjs`) and leaderboard recalculation (`recalculate-leaderboard.cjs`).

---

## Usage

### 1. Next.js Web App
```bash
npm install
npm run dev
```

### 2. Python CLI
```bash
python3 python/arcade_calculator.py --url "https://www.skills.google/public_profiles/<PROFILE_ID>" --agent-buildathon --agent-linkedin
```

### 3. Dart CLI
```bash
cd dart
dart run bin/arcade_calculator.dart --url "https://www.skills.google/public_profiles/<PROFILE_ID>" --agent-buildathon --agent-linkedin
```

### 4. Chrome Extension (Load Unpacked)
1. Open `chrome://extensions/` and enable **Developer mode**.
2. Click **Load unpacked** and select the [`chrome-extension/`](chrome-extension) directory.
