# Headroom: build handoff for Claude Code

Read this first, then `Headroom-design.md` (the design system), then pull screens from Figma as you build them.

## 1. What you are building

A web demo of **Headroom**, a mobile cash-flow feasibility check for small residential renovation contractors. It is an extension of Relay Cash Insights, made for Relay's open call "Builders and Problem Solvers" (deadline 2026-12-20).

The demo has one job: let a reviewer open a link and use the phone app. So:

- It runs in a desktop browser inside a **phone frame** (393 × 852) and goes **full screen on a real phone**.
- It is a **static front end**. No backend, no accounts, no real Relay connection. All data is mock data in the repo.
- It must be fast to load, work offline after the first load if easy, and have no setup steps for the reviewer.
- It follows the Figma designs closely. The Figma file is the visual source of truth.

Only the mobile flow is in scope. The Cash and Payments tabs are visible in the tab bar but are **not built** (see section 12).

## 2. Stack

- **Vite + React 18 + TypeScript.**
- **Plain CSS** with CSS custom properties for tokens, one CSS file per component (CSS Modules are fine). No Tailwind, no UI library: the design is custom and every size is specified.
- **State:** React context + `useReducer`, persisted to `localStorage` so a refresh does not lose a saved assessment. No Redux, no Zustand.
- **Navigation:** a small hand-written stack navigator (screens push and pop, sheets open over the current screen). Do not use react-router for the in-app screens. A hash route per top-level tab is optional.
- **Chart:** hand-written SVG. Do not add a chart library; the chart is custom and must match Figma.
- **Fonts:** `@fontsource/titillium-web` (600) and `@fontsource/public-sans` (400, 500, 600, 700), self-hosted.
- **Calculation engine:** a pure TypeScript module with no React imports, tested with **Vitest**.
- **Motion:** CSS transitions only (sheets slide up, headline fades up, figures count up). Respect `prefers-reduced-motion`.
- **Deploy:** static build to Vercel or Netlify (or GitHub Pages). Add a QR code to the desktop view so a reviewer can open it on a phone.

## 3. Sources of truth, in order

1. **Figma file**, key `QltmqFh7jfhN7IQmND73YS`, page "Page 1". For each screen, call `get_design_context` and `get_screenshot` with the node id from section 6 (verify by name: ids can change). The design context is a reference to adapt, not code to paste.
2. **`Headroom-design.md`**: tokens, type, spacing, component rules, content rules. Where it and Figma disagree, Figma wins; tell Candace.
3. **This file**: behavior, data, state and the build plan.
4. **Dev notes in Figma**: yellow-labelled text under many screens ("Dev note · ..."). They describe behavior per screen. Read them.

Do not invent colors, fonts, sizes or components. If something is missing, ask Candace.

## 4. Project structure

```
src/
  app/            App shell, phone frame, navigator, store (context + reducer)
  engine/         forecast.ts, status.ts, scenarios.ts, format.ts + *.test.ts
  data/           fixtures.ts (baseline, jobs, projects), copy.ts
  screens/        Home, JobDetails, Costs, Payments, Result, Adjust, Projects, ...
  sheets/         EditCosts, EditPayments, WeeklyCalc, PaymentRules, About, Horizon, ...
  components/     Button, Card, Tag, Field, Select, Stepper, Sheet, TabBar, StatusDot, Chart, ...
  styles/         tokens.css, fonts.css, base.css
```

## 5. Tokens

Copy them from the front matter of `Headroom-design.md` into `tokens.css` as CSS variables. The ones you will use most:

| Token | Value |
|---|---|
| ink / text-strong | `#131416` |
| muted | `#6B7280` |
| prefilled | `#9CA3AF` |
| surface | `#F1F3F3` |
| divider | `#E5E7EB` |
| data line / money in | `#0B8A5F` |
| marker red (chart, dots, tags only) | `#EF4444` |
| error text (missing values only, Medium) | `#B91C1C` |
| status ok / caution / short surface | `#E1F4EC` / `#F9F4DC` / `#FEE2E2` |
| caution dot | `#B89C14` |
| screen background | teal gradient `#C8D8D8` to `#215959` (copy the fill from frame 01) |
| risk background (screen 03 only) | `#EBD7D1` to `#8C6B66` |
| caution background (screen 03c) | `#F8EBBE` to `#A98A3A` |

Type: Titillium Web SemiBold for figures (44) and the result headline (64); Public Sans for everything else. There is no 13px text. Cards are white, radius 16, padding 20, 24 between groups. Page margin 24 (cards 345 wide on a 393 screen).

Two details that are easy to miss:

- **Optical alignment of big figures:** the 44 px figures sit about 2 px (0.05em) to the left of their box so the "$" lines up with the labels. Use `margin-left: -0.05em` (2.3 px for the minus sign on the shortfall screen).
- **Paragraph line height is 150%** for all multi-line body text (sheet text, helper captions, footnotes). Single-line labels, values and titles keep their own.

## 6. Screen inventory

Names are Figma frame names. Build every one of them.

| Frame | Id | What it is |
|---|---|---|
| 01 · Cash insights | 67:3 | Home. Cash, status, reserve, 13-week chart, Projects pill, tab bar |
| 01b · Horizon menu open | 72:17 | Home with the "Next 13 weeks" selector sheet (4, 8, 13 weeks) |
| 01c · Cash insights (after Mark as active) | 187:2 | Home with a hold: 4 active jobs, $24,000, "Held in Relay" |
| 01d · Cash insights (Relay not connected) | 192:194 | Home when no account is connected |
| 02 · Job details (step 1 of 3) | 2:8 | Job name, contract value, start and end date, duration |
| 02-f · Job details (field focused) | 192:514 | Focus state: 1.5 px ink outline, caret |
| 02b · Costs (step 2 of 3) | 91:58 | Read-only cost list with Edit, total, margin |
| 02b-e · Costs (error) | 171:2 | "Missing" in `#B91C1C`, total shows "N/A" |
| 02b-x · Close confirmation | 182:247 | "Save your progress?" sheet |
| 02c · Payments (step 3 of 3) | 91:143 | Deposit, progress, final payments |
| 02c-i · Payment rules (sheet open) | 135:6 | State rules sheet |
| 02c-e · Payments (error) | 171:39 | "Date needed" |
| Edit costs / Edit payments | 103:2 / 103:87 | Edit sheets |
| Weekly calculations (sheet) | 111:2 | Week-by-week table |
| Weekly calculations · How this is calculated | 154:6 | Same sheet with the explainer open |
| 03 · Cash shortfall | 2:15 | "There's a cash gap." Red state |
| 03b · Within reserve | 106:4 | "You have headroom." |
| 03c · Below reserve | 182:81 | "It gets tight." |
| 03d · Saved assessment (View details) | 192:460 | Saved result reopened from Projects |
| 04 · Adjust and test | 20:2 | Change deposit, progress week, start date; comparison; late-payment test |
| 04-i · About this estimate | 162:52 | Sheet |
| 04b · Adjust and test (after Try) | 182:122 | Progress payment moved to week 2 |
| 05 · Projects (saved) | 166:2 | List, Oak row open |
| 05-i · Saved (sheet open) | 178:2 | "Saved to Projects" sheet |
| 05-ii · Mark as active (sheet open) | 182:297 | Relay hold choice |
| 05-iii · Projects (after Mark as active) | 182:386 | Active, "Held in Relay" |
| 05-iv · Projects (draft saved) | 189:14 | Draft row |
| 05-v · Release hold (sheet open) | 192:2 | Release sheet |
| 05-vi · Projects (after Release hold) | 192:108 | "Held in Relay: None", "Hold funds" |
| 05-vii · Projects (empty) | 192:284 | Empty state |
| 05-viii · Projects (below reserve job open) | 192:374 | Yellow row |
| Button states | 105:2 | Reference for button styles |

## 7. Flow

```
Home ──Add a new job──▶ 1 Job details ─▶ 2 Costs ─▶ 3 Payments ─▶ Result (03 / 03c / 03b)
  │                        (close X ─▶ close-confirmation sheet: Save and close / Discard)
  │                                                │
  │                                  Explore different terms ─▶ 04 Adjust (Try ─▶ 04b)
  │                                                │
  │                                Save to Projects ─▶ Projects (05) + "Saved to Projects" sheet
  │
  ├─Based on N active jobs pill ─▶ Projects
  ├─Horizon selector ─▶ sheet (4, 8, 13 weeks)
  └─tab bar: Home · Cash (not built) · Projects · Payments (not built)

Projects row (tap to expand, one open at a time)
  View details ─▶ 03d (saved result)
  Mark as active ─▶ sheet ─▶ "Mark active and hold funds" or "Mark active only" ─▶ row becomes Active
  Active + hold ─▶ Release hold ─▶ sheet ─▶ released ("Hold funds" to hold again)
```

Rules:

- **Home counts active jobs only.** Saving an assessment never changes Home. "Mark as active" does.
- Swipe from the left edge goes back. Steps 2 and 3 have no back arrow. Screen 04 keeps its back arrow.
- Result screens are reached only with complete data. If a cost has no amount (step 2) or a payment has no week (step 3), the button still works but scrolls to that row, shows the error state and no result is shown. Buttons are never disabled.
- The result type depends on the lowest closing balance over 13 weeks: below $0 is short on cash (03), below the reserve is below reserve (03c), otherwise within reserve (03b).
- Haptics are native-only. Do nothing on the web (no `navigator.vibrate`).

## 8. Calculation engine

Pure functions in `src/engine`, no UI imports.

```ts
type Week = { index: number; date: string; in: number; out: number; closing: number };

forecast(startCash, baselineFlows, jobFlows?, opts?) : Week[]   // 13 weeks, Mon Nov 30 2026 to Mon Feb 22 2027
summary(weeks, reserve): { lowest: Week; status: 'ok'|'caution'|'short';
                           weeksBelowReserve: number; weeksBelowZero: number }
scenario(job, terms, lateWeeks = 0): flows   // turns a job and its terms into weekly in/out
```

- `closing(w) = closing(w-1) + in(w) - out(w)`, with `closing(0) = startCash`.
- Job week *n* is the calendar week `startWeek + n - 1`. Costs are placed in their "from week" to "to week" range, split evenly. Customer payments: deposit at job week 1, progress payment at the chosen job week, final payment at the end of the job. In the Figma data the progress payment is 50% of the contract, the deposit is 10%, and the final payment is the remaining 40%.
- Late customer payments move the new job's inflows later by 1 or 2 weeks; costs do not move.
- Reserve is $10,000. Status uses strict comparisons: `lowest < 0` short, `lowest < reserve` caution, else ok. "Weeks below reserve" counts weeks with closing below the reserve.
- Deposit is whole numbers from 0 to 30 percent (state limit). Show "Enter 0–30%" above 30.
- Format money with a leading minus sign (`−$12,000`, using U+2212), thousands separators, no cents.
- **Do not let AI or an LLM compute any number.** The engine is deterministic.

## 9. Mock data and golden numbers

The numbers in Figma were set by hand. Build fixtures so the engine reproduces them. Treat these as **golden tests** in `engine/*.test.ts`.

**Account:** Relay Checking ••4417. Current cash $42,000. Reserve $10,000. Active jobs: Birch bathroom reno ($48,000), Cedar patio & fence ($22,000), Pine basement finish ($64,000). Dates: 13 weeks starting Nov 30, 2026.

**Home (01):** lowest balance on the baseline $20,000 on Dec 21 (week 4); within reserve; chart labels Nov 30, Dec 28, Jan 25, Feb 22.

**Oak deck build (03b, 03d, Weekly calculations, 05):** contract $38,000, assessed. With the job in, the forecast is exactly this (start cash $42,000):

| Wk | Date | In | Out | Closing |
|---|---|---|---|---|
| 1 | Nov 30 | +3,000 | −7,000 | 38,000 |
| 2 | Dec 7 | +2,000 | −9,000 | 31,000 |
| 3 | Dec 14 | +4,500 | −10,000 | 25,500 |
| 4 | Dec 21 | +3,000 | −12,000 | **16,500** |
| 5 | Dec 28 | +14,000 | −6,500 | 24,000 |
| 6 | Jan 4 | +9,000 | −3,500 | 29,500 |
| 7 | Jan 11 | +8,500 | −4,000 | 34,000 |
| 8 | Jan 18 | +6,000 | −3,500 | 36,500 |
| 9 | Jan 25 | +6,500 | −4,000 | 39,000 |
| 10 | Feb 1 | +9,000 | −4,000 | 44,000 |
| 11 | Feb 8 | +9,000 | −4,500 | 48,500 |
| 12 | Feb 15 | +6,500 | −4,000 | 51,000 |
| 13 | Feb 22 | +7,000 | −4,000 | 54,000 |

Result: lowest $16,500 on Dec 21, $6,500 above reserve, 0 of 13 weeks below reserve. Home after marking Oak active (01c): lowest $16,500 · Dec 21, 4 active jobs. Available cash $24,000 ($42,000 minus $18,000 held in Relay).

**Maple kitchen remodel (03 shortfall, 04, 04b):** contract $60,000, start Dec 7 2026, end Jan 18 2027 (6 weeks). Costs: Materials $18,000 in job week 1; Labor and subs $30,000 over job weeks 2–6 (about $6,000 a week); total $48,000, margin $12,000 (20%). Payments: deposit 10% ($6,000), progress payment (50%) in job week 4, final payment at the end.

| Case | Lowest | Status |
|---|---|---|
| As entered (03) | −$12,000 on Dec 21 | Short on cash; 2 of 13 weeks below reserve, 1 of 13 below zero; "$30,000 of costs go out before your first progress payment arrives on Dec 28" |
| Progress payment moved to job week 2 (04b) | $11,000 | Within reserve |
| Start moved to Jan 18 (04) | $12,000 on Feb 1 | Within reserve, +$24,000 vs original |
| Late-payment test on the Jan 18 start | on time $12,000 Feb 1 · 1 week late $11,000 Jan 25 · 2 weeks late $9,000 Jan 25 (below reserve) | |

**Below reserve (03c):** lowest $7,000 on Dec 21, $3,000 below the reserve, 2 of 13 weeks below reserve, 0 below zero. (Cedar patio & fence in 05-viii uses the same figures.)

**Known gap:** with the stated inputs, the Maple −$12,000 does not follow exactly from the baseline in Figma (deposit and costs imply a smaller dip). Resolve it in the fixtures, not the design: choose the baseline weekly flows and the deposit arrival week so every golden number above holds, keep the engine generic, and tell Candace what you chose. Where a custom input is entered, the engine runs for real; the preset flows are the only invented data.

**Projects fixtures (05):** Oak deck build (Assessed, $38,000, lowest $16,500 · Dec 21, above reserve $6,500, in Home: Not yet); Birch bathroom reno, Cedar patio & fence and Pine basement finish (Active). A draft "Maple kitchen remodel · Step 2 of 3" appears after "Save and close". Relay hold for Oak: $18,000 on Dec 7 for materials, then $6,000 a week for labor.

## 10. Components to build

Button (primary 48/16 and 36/14; secondary 32 gray, white-on-gray, outline 1.5 px ink; 48 secondary in sheets), Card, Tag (ok, caution, short), StatusDot (8 px: green, olive-gold, red), Field and Select (52 high in steps, 48 in sheets; prefilled `#9CA3AF`, focus outline), Stepper, Sheet (scrim black 35%, white, 28 top radius, 36 × 5 handle, anchored to the bottom, grows upward), SegmentedProgress, TabBar (glass, floating), Avatar, RowList (expandable), Chart (SVG: grid, axis, forecast line, reserve line and tag, low-point marker, optional "without it" dashed line), PhoneFrame, StatusBar (frame only), RelayIcon.

Notes:

- **Chart:** y ticks $0, $20k, $40k, $60k (negative values extend below $0 on the shortfall chart); x labels one per four weeks; the forecast line is green and turns red `#EF4444` below $0 with one hard color stop at the $0 line; the reserve is a 2 pt ink line with an ink tag; the low point is a ring with a soft halo and a label under it.
- **Relay icon:** use Relay's official SVG, supplied by Candace (the Figma file has a traced stand-in). Sizes 20 (Home account line) and 24 (hold panel). Do not recolor or distort it.
- **Tinted open row in Projects:** `#F1F3F3` within reserve, `#F9F4DC` below reserve, `#FEE2E2` short on cash; other rows are white.

## 11. Web adaptations

- **Phone frame on desktop** (viewport wider than 480): center a 393 × 852 device with 55 radius, the Dynamic Island (126 × 37, centered, 11 from the top) and a status bar ("9:41", signal, Wi-Fi, battery). No home indicator.
- **On a phone** (viewport 480 or narrower): drop the frame and status bar, fill the viewport with `100dvh`, keep a top inset of `env(safe-area-inset-top)` and a bottom inset of `env(safe-area-inset-bottom)`. Add `viewport-fit=cover`.
- Scroll content under the floating tab bar with about 90 px of bottom padding. Make tap targets at least 44 × 44 even where the visible control is smaller.
- Sheets close with the scrim, a swipe down on the handle, Escape, and their button. Trap focus inside an open sheet and restore it on close.
- Accessibility: status dots need text labels ("Within reserve", "Below reserve", "Short on cash"); do not rely on color alone; give the chart an `aria-label` and a text summary of the lowest point.
- Do not draw the iOS Home indicator.

## 12. Out of scope (do not build)

- The Cash and Payments tabs (show them in the tab bar; tapping does nothing, or a subtle "Not in this demo" is fine).
- The system keyboard, button pressed states, the red expanded Projects row, a connected Home with no active jobs, loading and offline states, Home after releasing a hold.
- Real Relay API calls, authentication, a backend, analytics. The Relay connection and the fund hold are a concept assumption, not a Relay feature; do not imply they exist.

## 13. Build plan

1. Scaffold, tokens, fonts, phone frame, navigator, store.
2. Engine with golden tests passing (section 9) before any screen.
3. Components, then Home with the chart.
4. The three steps with the error states, then the result screens.
5. Adjust, Try, comparison, late-payment test.
6. Projects, sheets, Mark as active, Relay hold and release, draft, empty and not-connected states.
7. Polish: motion, reduced motion, accessibility pass, phone-sized layout.
8. Compare every screen to its Figma screenshot at 393 × 852 and fix differences.

## 14. Demo script (acceptance check)

1. Open the link on a phone: Home shows $42,000, Within reserve, the chart with its low point on Dec 21.
2. Add a new job (Maple kitchen remodel, $60,000, Dec 7 to Jan 18), review costs, payments, see "There's a cash gap." with −$12,000.
3. Tap Try on "Move the progress payment to job week 2": the result becomes within reserve with $11,000.
4. Explore terms: change the start to Jan 18; compare; run the late-payment test.
5. Save to Projects: the "Saved to Projects" sheet; Home has not changed.
6. Mark the Oak assessment active with a Relay hold: Home now shows 4 active jobs, $24,000 and "Held in Relay $18,000"; Release hold reverses it.
7. Leave a step half done and close: "Save and close" adds a draft to Projects.
8. Remove the saved data (a small "Reset demo" link outside the phone frame) and verify the empty states.

## 15. Questions to ask Candace before you start

- Official Relay SVG logo and any brand rules (minimum size, clear space).
- Hosting preference and domain for the demo link.
- Whether "Reset demo" may appear outside the phone frame on desktop.
