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

- **Projects:** each group (Drafts, Assessments, Active jobs) is a frosted panel (white 42%, radius 24, 24 apart)
  with a 16 Bold title and the count. Inside, every project is a white card (radius 16, padding 16, 8 apart). Collapsed (the default), it shows
  only the name (16 Bold, one line with ellipsis), the contract amount as the anchor (30 Titillium SemiBold, tabular
  numerals) and the risk tag at the right of the amount. Tapping it reveals the lifecycle and low point ("Assessed ·
  Lowest $13,800 · Jan 11"), the two cash facts in one soft panel (#F4F6F5, radius 12) split by a hairline, muted
  labels and right-aligned bold values, then "View details ›" as a text action and, for assessments only, "Mark as
  active" as an outlined pill. A project just saved from a check opens on arrival; a draft continues where it was
  left. Risk shows only in the tag, never in the card color. ⋯ holds the secondary
  actions: Explore different terms for assessments, Hold funds or Release hold for active jobs. A long list stays
  vertical; horizontal carousels hide items and make projects hard to find and compare.
- **Release hold:** the confirmation states the consequence: the amount becomes available to spend and Home's
  available cash rises, the forecast does not change, and a yellow warning says the cost it was held for is still
  due on its date (and that the weekly labor amount stops being set aside). "Keep hold" is the primary button;
  releasing is the secondary "Release $6,000".
- **Original vs your terms:** two panels side by side. "Original" is grey; "Your terms" is a light vertical
  gradient of its own status color (75% → 22% of the status surface over white, with a faint rim in the same hue),
  so the text and the status tag stand out. Each panel lists only the changed terms (12 Medium label over a 16 Bold
  value), then a hairline, the lowest balance (26 Titillium) and a full-width status tag. Below: the change in the
  lowest balance with a trend arrow ("$22,000 higher lowest balance" in green, or "lower" in red), a divider and
  one centered muted line for the unchanged terms ("Unchanged: Start Dec 7 · Deposit 10%"). With nothing changed
  yet, one line invites changing a term.
- **Unsaved work:** leaving with unsaved changes asks first, by button or edge swipe:
  Edit costs / Edit payments ("Save your changes?": Save changes / Discard changes), a new check's result X
  ("Save this check?": Save to Projects / Discard), and new terms on a saved assessment ("Save your new terms?":
  Save to Projects / Discard changes). Steps 1–3 keep "Save your progress?". Unfinished new-job work is kept as a
  draft if the page is reloaded.
- **Mark as active warning:** for a below-reserve or short-on-cash job, the sheet shows a tinted panel with the
  status tag and the facts (lowest balance and date, weeks below the reserve or below $0); no separate headline
  repeats the tag.
- **Low point:** after the line draws, the halo around the chart's lowest point pulses three times (scale 0.7 →
  2.6, opacity 50% → 0, 1.4s each), then stays still (off with Reduce Motion).
- **Connect Relay account (demo only):** the button opens "Connecting is not part of this demo", which explains
  that a sample business is used ($42,000 cash, $10,000 reserve, three active jobs), with "Use sample account" and
  "Not now". "Connect Relay first" (from Add a new job) says the same.

## Home cash card (after review)

- **Available business cash** is a deep forest-green card (20 radius; 160° gradient #215747 → #123E31 → #0C3026,
  a soft white highlight from the top left, a faint inner top rim and a light shadow), distinct from the white
  forecast card below. The balance is white (44 Titillium SemiBold, −1% tracking, tabular numerals); labels and
  the account line are sage white (#BFD2C7). The Relay account indicator is unchanged.
- **Status tag** keeps its pale status colors and now names the forecast, not today's balance: "Forecast within
  reserve", "Forecast below reserve", "Forecast short on cash".
- **Reserve and Held in Relay** sit in two even columns (12 Medium label over a 16 SemiBold value) under a
  translucent divider, always shown ("None" when nothing is held).

## Drafts: discard keeps, delete confirms (bug fix)

- Closing a resumed draft without changes leaves at once; the draft stays as it was.
- With changes, the close sheet asks "Save changes to this draft?" ("If you discard them, the draft stays in
  Projects as it was."): Save and close / Discard changes. Discarding no longer deletes the draft.
- Deleting is its own action: ⋯ on a draft card → Delete draft → "Delete this draft? {name} will be removed from
  Projects. This can't be undone." with Keep draft (primary) and Delete draft.
- Finishing a draft and saving it as an assessment still replaces the draft.
- Discarding a new job (Discard on steps 1–3, or on the result's "Save this check?") asks once more: "Discard
  this job? Everything you entered for {name} will be deleted and nothing is saved to Projects. This can't be
  undone." with Keep editing (primary) and Discard job.

## Projects cards: progressive disclosure (after review)

- **Groups:** translucent panels at white 13% with a faint white rim (38%), radius 24; project cards stay white,
  8 apart.
- **One surface:** header and expanded content share one white card and one radius; the header has no surface or
  border of its own.
- **Collapsed (default):** the whole header is one button (padding 14, 6 between rows): the name (15 SemiBold, one
  line with ellipsis) with a small chevron at the top right, then the contract amount (16 Medium, #535E56, tabular
  numerals) with "contract" (11, muted) and the risk tag right-aligned.
- **Expanded:** one card at a time; tapping its header again closes it. The header does not move; the chevron
  turns up and ⋯ fades in beside it (its own 40px target, outside the header button). Below a hairline (inset 14):
  "Lowest closing balance" (12, muted) over the low point as the anchor (28 Titillium SemiBold) with its date (12,
  muted); the two cash facts in one soft panel; then "View details ›" and, for assessments only, "Mark as active".
  ⋯ holds Explore different terms, or Hold funds / Release hold. Drafts keep "Continue ›" with ⋯ for Delete draft.
- **Motion:** height (grid rows 0fr → 1fr, 280ms ease-out) and opacity (240ms) change together; the chevron rotates
  in 280ms; no spring. With Reduce Motion it changes at once. Closed details are inert.
- **Focus rings:** a closing sheet returns focus to the button that opened it, which drew a black ring after a
  tap. Rings now show only while the keyboard is in use (Tab, arrows, Enter, Space) and hide on the next pointer
  press, so keyboard users keep a clear indicator.

## Active jobs: hold on the card, moving back to assessments

- **Hold funds / Release hold** moved out of ⋯ onto the expanded active card, as the outlined pill next to "View
  details ›" (the same place Mark as active has on an assessment). It still opens the hold or release
  confirmation.
- **Move back to assessments:** a job checked in Headroom and marked active can be moved back from ⋯ ("Move {name}
  back to assessments?"): it leaves the Home overview and forecast, for a job marked active by mistake or one
  that won't go ahead. If funds are held, the sheet says the hold is released and Home's available cash rises.
  Keep active is the primary button.
- **Jobs already under way** (Birch, Cedar, Pine, from Relay) cannot be moved back: their costs and payments are
  already happening and are part of the account's forecast, so removing them here would make Home wrong. They have
  no ⋯.

## QA review fixes (Headroom_Product_Design_QA_Report, Dec 11, 2026)

**Correctness (P0)**

- **P0-01 Payments always add up to the contract.** One schedule rule (`scheduleIssue`: whole percents, none
  negative, exactly 100%, each with a week inside the job) is shared by entry, terms changes, suggestions and
  saving. A larger deposit is taken from the completion payment, then from the latest other payments; a smaller
  one goes back to completion. The deposit field is capped at what the other payments hold (`maxDeposit`), with
  "Enter 0–N% so payments still add up to 100%". Amounts are rounded with the remainder on the largest payment so
  the total equals the contract to the dollar. The adjust screen shows the full revised schedule ("$96,000 of
  $96,000"). The reported case (10/80/10, deposit 30%) now gives 30/70/0 = $60,000. Tests cover it, every deposit
  for every sample job, odd-dollar contracts and suggestions.
- **P0-02 Jobs outside the forecast are not assessed.** Step 1 blocks dates outside the sample forecast ("The
  sample forecast covers Nov 30, 2026 to Feb 28, 2027. Choose dates inside it."); the year wheel offers 2026–2027
  only; the start-date picker on the adjust screen stops where the whole job still fits. Money outside the window
  is no longer silently dropped: the engine reports it, a result with any of it shows "Outside the sample
  forecast" with no status, the late-payment test says when a receipt moves past Feb 28, and the store refuses
  to save a job that breaks either rule. Saved data from earlier versions is reset (storage version 5).

**Comprehension and trust (P1)**

- **One result anatomy for all three states (P1-07, P1-08, P2-18):** a compact heading ("Projected above your
  reserve", "Projected below your reserve", "Projected cash shortfall", 30px instead of 64px), the lowest
  projected balance as the figure in every state with "week of" its date, the reserve difference ("$5,800 below
  your $10,000 reserve · 1 week below reserve"), the cause where relevant, a one-line "If paid 1 week late" result, the chart, and the assumptions: "Sample forecast as of Nov 30, 2026, through Feb 28,
  2027. Assumes payments arrive on time and costs don't change. Weekly totals can hide a shortfall within a
  week." When cash is tight, Compare terms leads and Save assessment / Add to forecast follow; when it is fine,
  the order flips. A risky check can be saved without visiting the terms screen. The adjust screen uses the same
  figure.
- **Demo identity (P1-09):** a first-visit sheet inside the phone ("This is a demo on sample data") with Check a new job / Look around
  first. Home notes "Sample forecast as of Nov 30, 2026: cash, regular costs and active jobs".
- **Baseline consistency (P1-03):** "Clear projects" keeps the three jobs already under way (they are part of the
  sample forecast), so the job count and the forecast always agree. The disconnected Home names what a forecast
  needs (balance, expected customer payments, regular costs).
- **Late-payment scope (P1-05):** "If this job's payments arrive late: moves this job's deposit and other
  payments later. Its costs and your other jobs stay as planned." Duplicate status text for screen readers is
  removed.
- **Suggestions (P1-06):** "Changes to discuss", "Try a 28% deposit" with what else changes ("$26,880 upfront
  instead of $9,600; completion 32%"), and a "!" button by the title that opens "Before you suggest these" (scenarios to
  discuss, not agreed terms; state rules can't be checked). The Try button's accessible name now matches the visible text (it said "instead of 0%").
- **Holds (P1-10):** kept and labelled as a demo simulation ("Hold funds in Relay · demo", "Held in Relay
  (demo)"); the unimplemented "then $X each week" promise is removed; release copy states one amount and one
  consequence.
- **Back navigation (P1-11):** steps 2–3 have a back button (previous step, everything kept) and close at the
  right; each step is named ("Step 2 of 3 · Costs").
- **Sample values (P1-12):** no note on step 1 (removed after review); the "Demo · Sample data" label covers it.
- **Active-job scope (P1-13):** a "!" button by each group title opens "About active jobs" (in your forecast;
  tags show the whole business, not each job alone) or "About assessments" (checked, not in your forecast yet;
  each is checked against your active jobs).
- **Readability (P1-19, P1-20):** the tab bar has a deep teal tint under the glass so white labels stay readable
  over white cards; prefilled values use #4B5563 (about 7:1) instead of #9CA3AF (2.28:1).
- **Chart:** the low-point label tries several positions and never sits on the reserve line or its tag.

**Finish (P2)**

- **P2-14:** Cash and Payments are dimmed with a "Soon" mark and announce "not in this demo".
- **P2-15:** the comparison says "Saved plan vs your terms" for a saved assessment ("As entered" for a new check).
- **P2-21:** content scrolling up passes under a soft frosted band instead of through the status bar.
- **Copy (meaning changes only):** Add to forecast, Save assessment, Compare terms, View weekly breakdown,
  Lowest projected balance, "week of" dates, When you expect to pay, Expected customer payments, "$12,000 left
  after entered job costs", "$60,000 of $60,000 scheduled". "Reserve" is kept as the single term.
- **Weekly breakdown:** an opening-cash row, "Week of" column, and what In/Out include, with this job's own in
  and out totals.

**Not changed, by decision**

- Discarding a new job keeps its second confirmation (P2-17), as requested earlier.
- No next-step decision summary (P2-16) and no day-level cash sequencing (P1-04); the weekly limit is stated
  instead.
- Case-study PDF and research recommendations are outside the demo code.

## Terms panel, flat tab selection, header (after review)

- **Change the terms:** the editable terms sit in one soft panel (#F3F5F3, radius 12, hairline dividers), label on
  the left and a compact white control on the right: Start date (date and chevron), Deposit (with its amount
  underneath, or the limit message in red) and a 76px percent input, Progress payment (with its week-of date
  underneath) and a 36px stepper showing "Wk 3". Below it, a separate "Payment schedule" panel (#EDF3EF) with the
  contract total, an 8px proportional allocation bar (deposit #A9CBBB, progress #548E76, completion #164C38, 3px
  gaps, widths are the actual percents and animate in 220ms) and one row per payment: an 8px color dot, "Deposit
  · 25%" over "Week of Dec 7", and the amount right-aligned. The deposit-limit, progress-timing and start-shift
  notes sit below both panels. If the schedule ever stops reconciling, the panel says so.
- **Deposit limit message:** "Enter 0–30%" at the state-limit setting; "… so payments still add up to 100%" only
  when the other payments are what limit it.
- **Tab bar:** the selected tab is a flat translucent capsule (white 20%): no highlight, inner shadow, blur or
  drop shadow. It still slides to the selected tab.
- **Header:** the "Demo · Sample data" chip is removed; the first-visit sheet and Home's as-of note remain.

## QA checklist v2, batch 1: behaviour (Dec 11, 2026)

- **Deposit input (A1):** an out-of-range entry (e.g. 35) stays in the field with "Enter 0–30%", and the result
  keeps showing the deposit from before the edit, not the partial number typed on the way (the 3 in 35). Save
  assessment does not save it; it returns to the field.
- **Info sheets (A3):** "About this estimate" no longer opens by itself on Adjust; it opens from its ⓘ only.
  "Payment rules" on step 3 is removed with its ⓘ (the state-limit note stays on Adjust and in About), so the
  step 3 title fits on one line.
- **Saved to Projects (A2):** shows once, not again when coming back from View details.
- **Connect Relay first (A4):** "Use sample account" carries on into step 1 of the new job.
- **Active jobs (A6):** rows no longer repeat the whole-business low point. The group shows it once under its
  title ("Business low point with these jobs: $20,000 · week of Dec 21"); an open row shows the job's own facts:
  its next cost (label "Tile and fixtures", value "$6,000 · Dec 14") and what is held in Relay.
- **No assessments (A7):** the Assessments group stays, with one white card: "No assessments yet. Check a new job
  against your cash before you agree to it." and an outline "Add a new job".
- **Charts (A8, D4):** 14px after the last week so a low point there keeps its whole marker. When the line goes
  below $0, the axis adds a "−$20k" gridline.
- **Held funds on Home (B1):** the chart note reads "Sample forecast · Nov 30, 2026", and with a hold adds "The
  $6,000 held in Relay is still counted here."
- **Result card (B2):** under "$14,000 below your $10,000 reserve", a second line gives both counts: "2 of 13
  weeks below reserve, 1 below $0".
- **Late payments (B3):** when on time, 1 and 2 weeks late give the same result, the card shows one row: "Same
  if paid on time or up to 2 weeks late".

## QA checklist v2, batch 2: small screens (Dec 11, 2026)

- **Adjust sticky strip:** the figure never breaks ("−$4,000" stays on one line). Below 380px wide the date shows
  without "week of" ("Dec 21").
- **Edit costs:** From and To pickers are 88px. In a narrow card (360–375 wide phones) the amount takes its own
  full-width line and From / To share the line below, so the amount is never cut off.
- **Weekly breakdown:** 6px between number columns; the date column is 24% and "Opening cash · Nov 30" spans
  the first three columns. Below 375px the rows are 11px.
- **Line breaks:** "week of Dec 21" stays together everywhere (result caption, late row, Adjust hero and late
  card, Projects note); "about $6,000 a week", "scheduled · 100%" and "job costs (20%)" keep their tails.
  The result card puts the week counts on their own line ("2 of 13 weeks below reserve, 1 below $0").
- **Home cash card:** "Available business cash" stays on one line; on 360-wide phones the account moves under it.
- **Adjust terms:** "Progress payment" stays on one line.

## QA checklist v2, batch 3: copy (Dec 11, 2026)

Each point is said once. Kept by decision: the result card's status tag (C1) and the "demo" / "Simulated in this
demo" labels (C11).

- **Home chart note:** "Sample forecast · Nov 30, 2026" (plus the held-funds sentence when there is a hold).
- **Result chart note:** "Sample forecast, Nov 30 – Feb 28. Assumes on-time payments and unchanged costs." The
  weekly-totals caveat moves into About this estimate.
- **Saved to Projects:** "{name} isn't counted in Home until you add it to your forecast."
- **Relay panel (hold sheets):** "Relay sets aside $6,000 for tile and fixtures due Dec 14. Release anytime.
  Simulated in this demo." "The forecast does not change" appears once, in the Hold funds sheet text.
- **Removed:** step 2's "Include materials, labor and other job costs.", Adjust's "Choose when you expect the
  progress payment to clear." and the no-shift "Costs and payments keep their weekly pattern…" (the start-shift
  note still appears when the start moves), the formula subtitle under Weekly breakdown.
- **Late card intro:** "Delays this job's payments only."
- **Demo notes:** intro "Sample data: $42,000 cash, $10,000 reserve, 3 active jobs. Nothing connects to a real
  account."; Demo settings "Settings aren't part of this demo."; Connect Relay first "Headroom needs your Relay
  account to check a job. This demo uses a sample business instead."
- **How this is calculated:** "Closing cash = last week's closing cash + money in − money out, calculated week by
  week from the sample data."
- **Edit payments:** under 100% only the red "Payments must add up to 100%" (no "80% of the contract scheduled").
- **Discard this job?:** "Everything you entered for {name} will be deleted."
- **One name per thing:** intro button "Add a new job" (as on Home); "Save this assessment?" with "If you close
  now, it will be lost."; Adjust "Reserve" (not "Minimum reserve"); comparison "Progress Wk 4" as on the stepper.

## QA checklist v2, batch 4: polish (Dec 11, 2026)

- **Buttons are never disabled (D7):** Review costs (step 1) and Save in Edit costs / Edit payments stay active.
  Tapping one with something to fix shows the messages and goes to the first problem (an empty name field is
  focused; "Payments must add up to 100%" scrolls into view). Matches the design rule.
- **Projects page title (D9):** "Projects" under the header, Titillium 30, like the result headline.
- **Framed view top (D1):** the frosted band is 64px (covers the drawn 59px status bar) and more opaque; the
  Adjust sticky strip starts below it. Full-screen phones are unchanged (band = safe area).
- **Landscape phones (R4):** full screen instead of a scaled-down framed phone, with the app in a 480px column.
- **Tap areas (R7):** Adjust stepper buttons and the deposit field reach 44px; "Next 13 weeks" on Home 44px tall.
- **Small text (R8):** chart axis 11px, Home chart note 12px, Payment schedule "Week of" lines 12px.
- **Paragraphs (R12):** `text-wrap: pretty`, so a paragraph does not end with one word on its own line.
- **Step 2 and 3 header (D6):** back on the left and close on the right stays on the web; update the design doc's
  "swipe back" note to match.

## Home note and sample assessments (after review)

- **Home chart note:** "Sample forecast · Nov 30, 2026" is removed. The card has no note unless funds are held:
  then "The $6,000 held in Relay is still counted in this forecast."
- **Demo panel:** after "Show empty Projects", the same control reads "Bring back sample assessments" and restores
  Oak (within reserve), Aspen (below reserve) and Willow (short on cash) without resetting the rest of the demo.

## Projects sample: all three statuses and a draft (after review)

- Projects opens with a **Drafts** group ("Elm attic conversion · Draft · Step 2 of 3", Continue opens step 2)
  above **Assessments** showing all three statuses: Oak deck build (Within reserve, green), Aspen window
  replacement (Below reserve, yellow) and Willow home addition (Short on cash, red), then Active jobs.
- The saved-state version is raised, so a browser holding an older saved demo starts over with these samples.

## Draft card: trash icon (after review)

- The draft card's ⋯ is replaced by a trash icon (18px outline, 1px stroke, in the same gray as "Draft · Step 2 of 3", 44px target, top right),
  since delete is a draft's only secondary action. It still opens "Delete this draft?" with Keep draft as the
  primary button. Assessment and active-job cards keep ⋯ (they have other actions).
