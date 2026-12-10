# Headroom demo

An interactive web demo of **Headroom**, a mobile cash-flow check for small residential renovation contractors.
Headroom is a concept extension of Relay Cash Insights, made for Relay's open call "Builders and Problem Solvers".

**Live demo:** https://pineappleinjuly.github.io/headroom-demo/

On a desktop browser the app runs inside a 393 × 852 phone frame. A QR code beside it opens the same link on a phone,
where it fills the screen. There is no backend, no account, and no setup.

> Data and screens are illustrative. The contractor and their numbers are fictional. The Relay connection and fund
> holds are a concept assumption, not something Relay offers. The Relay icon is a stand-in traced in Figma, not
> Relay's official asset.

## Run it locally

```sh
npm install
npm run dev     # http://localhost:5173/headroom-demo/
npm test        # golden tests for the calculation engine
npm run build   # static site in dist/
```

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`: install, test, build, then publish `dist/` to GitHub Pages.
One-time setup: in the repo settings, set **Pages → Source** to **GitHub Actions**.

## How the numbers work

All figures come from a small deterministic engine in `src/engine` (no AI, no randomness):

```
closing(week) = closing(previous week) + money in − money out      (week 0 = $42,000 cash today)
```

- **Saved assessments** in Projects at the start: Oak (within reserve), Aspen (below reserve, yellow row) and
  Willow (short on cash, red row). Their results are computed, not stored.
- **Existing business** (`src/data/fixtures.ts`): weekly money in and out from the three active jobs and overhead,
  for the 13 weeks from Mon Nov 30, 2026 to Mon Feb 22, 2027. This is the only invented data.
- **A new job** is turned into weekly flows: each cost is split evenly across its weeks; each customer payment
  arrives in its job week (job week 1 is the start week). Payments with no week are never assumed to arrive.
- **Status** uses the lowest closing balance over 13 weeks: below $0 is *Short on cash*, below the $10,000 reserve
  is *Below reserve*, otherwise *Within reserve*.
- **Suggestions** ("What would help") each change one term and are kept only if cash then stays above the reserve:
  the latest earlier progress week, the smallest deposit up to 30%, and the earliest later start.
- **Late-payment test** moves the new job's customer payments 1 or 2 weeks later; costs do not move.

The golden numbers below are checked in `src/engine/forecast.test.ts`.

| Case | Lowest balance | Status |
|---|---|---|
| Home (3 active jobs) | $20,000 · Dec 21 | Within reserve |
| Maple kitchen remodel as entered ($60k, Dec 7 – Jan 18, 10/40/50 at weeks 1/4/6) | −$4,000 · Dec 21 | Short on cash (2 weeks below reserve, 1 below $0) |
| … progress payment moved to job week 2 | $18,000 · Dec 28 | Within reserve |
| … then 1 / 2 weeks late | $8,000 · Dec 14 / −$4,000 · Dec 21 | Below reserve / Short on cash |
| … start moved to Jan 4 | $12,000 · Jan 18 | Within reserve |
| … then 1 / 2 weeks late | $9,000 · Jan 25 / $8,000 · Feb 1 | Below reserve |
| Oak deck build ($38k, Jan 4 – Feb 1) | $13,800 · Jan 11 ($3,800 above reserve) | Within reserve |
| Aspen window replacement ($32k, Dec 14 – Jan 11) | $4,200 · Dec 21 ($5,800 below reserve) | Below reserve |
| Willow home addition ($96k, Dec 7 – Feb 1) | −$6,400 · Dec 28 | Short on cash |

## Project structure

```
src/
  app/          App shell, phone frame, navigator, store (context + reducer, saved to localStorage)
  engine/       dates.ts, forecast.ts, status.ts, scenarios.ts, format.ts + forecast.test.ts
  data/         fixtures.ts (account, existing business, active jobs, Oak deck build)
  screens/      Home, JobDetails, Costs, Payments, Result, Adjust, Projects
  sheets/       Edit costs, Edit payments, Weekly calculations, and the small bottom sheets
  components/   Button, Card, Tag, StatusDot, Field, Select, Stepper, Sheet, TabBar, Chart, …
  styles/       tokens.css, base.css
docs/           Design handoff, design system and case study
```

Stack: Vite, React, TypeScript, plain CSS Modules, hand-written SVG chart, Vitest. Fonts are self-hosted
(Titillium Web 600, Public Sans 400–700).

## Demo controls

On desktop, the panel beside the phone has **Reset demo**, **Show Relay not connected** and **Show empty Projects**.
On a phone, tap the **US** avatar for Reset demo and the Relay connection toggle.
