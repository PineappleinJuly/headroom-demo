# Figma updates after the build

The demo computes every figure from `src/engine`. Where a hand-set Figma number could not follow from the stated
inputs, the demo shows the computed number. These are the frames to update so Figma matches the demo.

## Why the numbers changed

- **Maple −$12,000 was not reachable.** Home dips to $20,000 on Dec 21. By then Maple has paid out $30,000 of costs
  (materials $18,000 plus two weeks of labor) and received the $6,000 deposit, a net −$24,000. That gives
  **−$4,000**, not −$12,000. The cause sentence ("$30,000 of costs go out before your first progress payment arrives
  on Dec 28"), "2 of 13 weeks below reserve" and "1 of 13 below zero" all still hold.
- **Oak's weekly table could not contain the Oak job.** Its Dec 7 week shows $9,000 out, less than the $18,000
  materials in the hold text, and no week has enough money in for a 40% or 50% payment of $38,000. Oak now starts
  **Jan 4** (4 weeks to Feb 1), keeping $18,000 materials, $6,000 a week of labor and 10/40/50 payments.
- **Payment split:** Figma's 10 / 40 / 50 (deposit, progress, completion) is used. The handoff said 50% progress.
- **Suggestions are computed.** "Start Jan 18" became **"Start Jan 4 instead of Dec 7"**: it is the earliest start
  that keeps cash above the reserve.

## Frame by frame

| Frame | Was | Now |
|---|---|---|
| 03 · Cash shortfall | −$12,000 · Dec 21 | **−$4,000 · Dec 21** (figure, chart label) |
| 03 · What would help | Week 2 → $11,000; Start Jan 18 → $12,000 | **Week 2 → $18,000**; **Start Jan 4 → $12,000** |
| 03 · Chart | hand-drawn | Weekly closing: 38k, 20k, 8k, −4k, 18k, 18k, 46k, 48k, 51k, 56k, 60k, 62k, 66k |
| 04 · Adjust (Start) | Jan 18; $2,000 above · Feb 1; lowest $12,000 · Feb 1; +$24,000 | **Jan 4**; **$2,000 above · Jan 18**; lowest **$12,000 · Jan 18**; **+$16,000** |
| 04 · Start hint | "The start moves six weeks." | "The start moves four weeks later." |
| 04 · Late payment test | $12,000 · Feb 1 / $11,000 · Jan 25 / $9,000 · Jan 25 (below) | **$12,000 · Jan 18** ok / **$9,000 · Jan 25** below / **$8,000 · Feb 1** below |
| 04b · Adjust (week 2) | — | **$8,000 above · Dec 28**; lowest **$18,000 · Dec 28**; **+$22,000**; late: $18,000 ok / **$8,000 · Dec 14 below** / **−$4,000 · Dec 21 short** |
| 03b, 03d · Oak | $6,500 above; $16,500 · Dec 21 | **$3,800 above; $13,800 · Jan 11** |
| Weekly calculations (Oak) | table ending $54,000 | wk 6–9 change: 15,800 · 13,800 (low) · 25,000 · 47,000; ends **$62,000** |
| 05, 05-ii … 05-vi · Oak row | $16,500 · Dec 21; above $6,500; held $18,000 · Dec 7 | **$13,800 · Jan 11**; above **$3,800**; held **$18,000 · Jan 4** |
| 05-ii · Hold text | "…sets aside $18,000 on Dec 7 for materials…" | "Relay sets aside $18,000 for materials **due Jan 4**, then $6,000 each week for labor." The hold starts when the job is marked active, which is why Home's available cash drops right away. |
| 05-v · Release text | "Held since Dec 7 for materials and labor." | "Held for materials due Jan 4." |
| 01c · Home with hold | low $16,500 · Dec 21 | **low $13,800 · Jan 11** (chart has a second dip in January) |
| 03c · Below reserve | Oak, $3,000 below, $7,000 · Dec 21 | Example from the demo: Maple with the progress payment in job week 3: **$2,000 below; $8,000 · Dec 14; 1 of 13** |
| 05-viii · Yellow row | Cedar (assessed) | Any saved assessment that is below reserve (e.g. the Maple example above) |

## Small spec choices

- Scrim: Figma's ink at 35% (`#13141659`), not pure black.
- Outline buttons: 1.5 px ink stroke (design.md and dev notes), Figma export showed 1 px.
- Suggestions are shown only when cash ends up strictly above the reserve (a $0 margin is not suggested).
- Active jobs that were never checked in Headroom (Birch, Cedar, Pine) show the whole-business forecast in
  "View details", and "Hold funds" sets aside their next cost (fixture data).

## Pickers and dates (after review)

- Every dropdown (From, To, payment Date, month, year) opens a **bottom sheet with a scroll wheel** instead of a
  native dropdown list, so long lists stay readable in the phone frame and on a phone. The field keeps the 10 × 5
  chevron so it reads as a choice, not a text field. The sheet title names the row ("Labor and subs · From") and
  has a "Done" button; the value follows the wheel as it scrolls.
- Job weeks are shown as **dates**: field labels are "From" / "To" (costs) and "Date" (payments); fields and wheel
  rows show "Dec 14", with "Week 2" as secondary text on the wheel. Step 2 reads "Dec 14 – Jan 11 · about $6,000
  a week", step 3 "Dec 28 · 40% of contract", the missing state "50% of contract · no date set", the adjust
  stepper "Week 2 · Dec 14", and the suggestion "Move the progress payment to Dec 14 (job week 2)".
  Dates follow the start date, so moving the start moves them too.

## Result headline spacing

- Headline to job name is **16px** on every result screen (03, 03b, 03c, 03d), up from 12. "cash gap." has
  descenders (g, p) that made 12 look tight; one value keeps the result screens consistent.

## Liquid glass (after review)

Shared component `src/components/LiquidGlass.tsx` (avatar, close/back buttons, tab bar, selected-tab capsule);
material in `src/styles/base.css`. Clear, curved glass rather than frosted plastic:

- **Fill:** layered light/dark gradient (160°): white 24% → 5% → teal-ink 8% → white 16%.
- **Thickness:** inset shadows top (white 45%), bottom (white 25%) and sides (white 8%); ambient shadow
  (0, 6, blur 18, 16%).
- **Rim:** directional 1.5px specular edge (155°): white 75% at the top-left, clear through the middle, white 42% at
  the bottom-right. On the 36px round buttons the same rim is drawn with inset shadows.
- **Backdrop:** blur 8, saturation 140%. In Chromium the tab bar also bends what is behind its edges through an
  SVG displacement filter; Safari and Firefox keep the plain blur.
- **Selected tab:** an independent glass capsule (white 32% → 8% → 16%, inner top light, inner bottom shade).
  It springs to the new tab with a slight overshoot and stretches while it travels.
- **Press:** elastic squash (scale 0.92 × 0.90) released with a spring. All motion is off with Reduce Motion.

## Yellow and red rows in Projects (after review)

Projects starts with two more saved assessments so every row colour is visible:

- **Aspen window replacement**, $32,000, Dec 14 – Jan 11: windows and trim $16,000 (Dec 14), labor $9,000 over
  three weeks, payments 10/40/50. Lowest **$4,200 · Dec 21**, $5,800 below the reserve: yellow dot, #F9F4DC row.
- **Willow home addition**, $96,000, Dec 7 – Feb 1: foundation and framing $24,000 over two weeks, then labor
  $8,000 a week, payments 10/40/50. Lowest **−$6,400 · Dec 28**: red dot, #FEE2E2 row. Its details show the
  cash-gap screen ("$40,000 of costs go out before your first progress payment arrives on Jan 4").

Both are profitable jobs (22% and 25% margin) whose costs land before their payments.

## Date fields and comparison table (after review)

- **All dates use one date field** that opens a bottom sheet with an iOS-style three-column wheel (month, day,
  year) and "Done". This replaces the day input + month/year dropdowns on step 1 and the start-date field on the
  adjust screen. Impossible dates (Feb 30) cannot be picked; "End date must be after start date" still applies.
- **Original vs your terms:** the two value columns are equal width with an 8px gap; "Your terms" is highlighted
  by its gray background only (no extra padding), so values in both columns share the same center.
- Kept as designed: the compact result bar that sticks to the top while scrolling the adjust screen (so the result
  stays visible while changing terms), and the progress-payment stepper range of week 1 to the job's last week.

## Comparison table spacing (after review)

To give the status tags room inside the "Your terms" column without changing their wording or 12px type:
label column 60 (was 74; "Progress" is 59 wide), 6px gap between columns, value columns 117 each, and tags
in this table only use 8px side padding (10 elsewhere). "Within reserve" now has about 8px on each side.

## Sticky result bar and saved details (after review)

- **Compact result bar (04):** shows only while the "Change the terms" card is on screen, i.e. after the result
  card has scrolled away and before the comparison and late-payment cards, which show the result themselves.
- **03d · View details:** it is a drill-down inside the Projects tab, so it now has the back arrow (‹) instead of
  the close X and keeps the tab bar (Projects selected), as in iOS hierarchical navigation. The new-job flow stays
  a modal task: close X and no tab bar. Opening "Explore different terms" from 03d enters that task (no tab bar).

## Original vs your terms as a change list (after review)

The three-column table became a list: one row per term, "label · original → yours" on one shared grid, so every
arrow and value lines up. Changed values are bold ink; unchanged ones stay muted. The status row shows both tags
with an arrow. The gray "Your terms" column is gone, which removes the crowding.

## Background lighting (after review)

Each screen background keeps its base gradient (teal, risk, caution) and adds one lighting model
(`--bg-teal` etc. in `src/styles/tokens.css`):

- **Key light:** soft daylight from above the top-left corner (white 62%, 640 × 460 ellipse at 8%, −90px).
- **Fill light:** faint bounce from the right (white-tinted 26%, 360 × 520 ellipse at 112%, 32%).
- **Occlusion:** light falling off toward the bottom (dark tint 34%, 150% × 46% ellipse at 50%, 108%), so the
  white cards read as floating above it.
- **Grain:** barely visible fractal noise in soft-light blend, removing banding and giving the surface a matte,
  paper-like material.

Risk and caution use the same layers with warm tints. Cards stay flat (no shadow), as in the design system.

## Projects, comparison, unsaved work and warnings (after review)

- **Projects:** one white card per group ("Drafts", "Assessments", "Active jobs"; radius 16, padding 20, 16 apart),
  titled in 16 Bold like every other card title, with the count at the right (14 Medium, muted). Inside, each project
  is a row with its status tag at the top right; within-reserve rows sit on the card split by hairlines, while
  below-reserve and short-on-cash rows become a tinted tile (#F9F4DC, #FEE2E2, radius 12). On a tint the tag uses a
  deeper step of the same hue (#F0DF8E, #FCC5C5) so its color still carries the status. Tapping anywhere on a row
  (except its buttons) opens or closes it. A long list stays vertical; horizontal carousels hide items and make
  projects hard to find and compare.
- **Mark as active warning:** for a below-reserve or short-on-cash job, the sheet shows a tinted panel with the
  status tag and the facts (lowest balance and date, weeks below the reserve or below $0); no separate headline
  repeats the tag.
- **Original vs your terms:** the two value columns are equal width with an 8px gap; "Your terms" is highlighted
  by its gray background only (no extra padding), so values in both columns share the same center.
- Kept as designed: the compact result bar that sticks to the top while scrolling the adjust screen (so the result
  stays visible while changing terms), and the progress-payment stepper range of week 1 to the job's last week.

## Comparison table spacing (after review)

To give the status tags room inside the "Your terms" column without changing their wording or 12px type:
label column 60 (was 74; "Progress" is 59 wide), 6px gap between columns, value columns 117 each, and tags
in this table only use 8px side padding (10 elsewhere). "Within reserve" now has about 8px on each side.

## Sticky result bar and saved details (after review)

- **Compact result bar (04):** shows only while the "Change the terms" card is on screen, i.e. after the result
  card has scrolled away and before the comparison and late-payment cards, which show the result themselves.
- **03d · View details:** it is a drill-down inside the Projects tab, so it now has the back arrow (‹) instead of
  the close X and keeps the tab bar (Projects selected), as in iOS hierarchical navigation. The new-job flow stays
  a modal task: close X and no tab bar. Opening "Explore different terms" from 03d enters that task (no tab bar).

## Original vs your terms as a change list (after review)

The three-column table became a list: one row per term, "label · original → yours" on one shared grid, so every
arrow and value lines up. Changed values are bold ink; unchanged ones stay muted. The status row shows both tags
with an arrow. The gray "Your terms" column is gone, which removes the crowding.

## Background lighting (after review)

Each screen background keeps its base gradient (teal, risk, caution) and adds one lighting model
(`--bg-teal` etc. in `src/styles/tokens.css`):

- **Key light:** soft daylight from above the top-left corner (white 62%, 640 × 460 ellipse at 8%, −90px).
- **Fill light:** faint bounce from the right (white-tinted 26%, 360 × 520 ellipse at 112%, 32%).
- **Occlusion:** light falling off toward the bottom (dark tint 34%, 150% × 46% ellipse at 50%, 108%), so the
  white cards read as floating above it.
- **Grain:** barely visible fractal noise in soft-light blend, removing banding and giving the surface a matte,
  paper-like material.

Risk and caution use the same layers with warm tints. Cards stay flat (no shadow), as in the design system.

## Projects, comparison, unsaved work and warnings (after review)

- **Projects:** one card per project (white, radius 16, padding 16/20, 8 apart), grouped under "Drafts",
  "Assessments" and "Active jobs" (14 Bold, #4B5563). The status dot is replaced by the status tag at the top
  right. Below-reserve and short-on-cash cards use their status surface (#F9F4DC, #FEE2E2) with the tag on white;
  within-reserve cards stay white. Tapping anywhere on a card (except its buttons) opens or closes it. A long list
  stays vertical; horizontal carousels hide items and make projects hard to find and compare.
- **Original vs your terms:** only changed terms get a row ("Start  Dec 7 → Jan 4"); unchanged terms collapse into
  one muted line ("Unchanged: deposit 10%, progress week 4"); a divider, then the outcome: "Lowest balance
  −$4,000 → $12,000" and the two status tags. With nothing changed yet, one line invites changing a term.
- **Unsaved work:** leaving with unsaved changes asks first, by button or edge swipe:
  Edit costs / Edit payments ("Save your changes?": Save changes / Discard changes), a new check's result X
  ("Save this check?": Save to Projects / Discard), and new terms on a saved assessment ("Save your new terms?":
  Save to Projects / Discard changes). Steps 1–3 keep "Save your progress?". Unfinished new-job work is kept as a
  draft if the page is reloaded.
- **Mark as active warning:** for a below-reserve or short-on-cash job the sheet shows a tinted warning with the
  status tag, the lowest balance and date, and the weeks below the reserve or below $0.
- **Low point:** the halo around the chart's lowest point pulses softly twice when the chart comes into view,
  then stays still (off with Reduce Motion).
