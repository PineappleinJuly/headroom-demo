---
version: alpha
name: Headroom
description: A calm, glanceable mobile cash-flow check for small renovation contractors. White cards on a teal gradient, one dark primary action per screen, and glass reserved for the avatar, close button and tab bar.
colors:
  primary: "#00F0A0"
  secondary: "#131416"
  tertiary: "#E5F9D9"
  neutral: "#FFFFFF"
  surface: "#F1F3F3"
  on-surface: "#131416"
  text-strong: "#131416"
  muted: "#6B7280"
  prefilled-text: "#9CA3AF"
  outline: "#E5E7EB"
  disabled-surface: "#E5E7EB"
  disabled-text: "#9CA3AF"
  background-top: "#C8D8D8"
  background-bottom: "#215959"
  background-risk-top: "#EBD7D1"
  background-risk-bottom: "#8C6B66"
  data-line: "#0B8A5F"
  reserve-line: "#131416"
  chart-grid: "#D6DADE"
  status-ok-surface: "#E1F4EC"
  status-caution-surface: "#F9F4DC"
  status-caution: "#B89C14"
  status-short-surface: "#FEE2E2"
  error: "#B91C1C"
  on-glass: "#FFFFFF"
typography:
  headline:
    fontFamily: Titillium Web
    fontSize: 64px
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: 0px
  metric-lg:
    fontFamily: Titillium Web
    fontSize: 44px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: 0px
  title-md:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0px
  field-label:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0px
  input-value:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0px
  value-readonly:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0px
  label-lg:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0px
  label-md:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0px
  label-sm:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0px
  body-md:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0px
  body-sm:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0px
  caption:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0px
  button-secondary-label:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0px
  chart-annotation:
    fontFamily: Public Sans
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0px
  chart-axis:
    fontFamily: Public Sans
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0px
  tab-label:
    fontFamily: Public Sans
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0px
  tab-label-active:
    fontFamily: Public Sans
    fontSize: 10px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0px
rounded:
  none: 0px
  progress: 2px
  xs: 6px
  sm: 8px
  input: 12px
  option: 14px
  md: 16px
  tab-active: 24px
  tab-bar: 28px
  sheet: 28px
  screen: 55px
  full: 9999px
spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 24px
  xxl: 36px
  header-top: 28px
  tab-bar-bottom: 21px
components:
  screen:
    backgroundColor: "linear-gradient(180deg, {colors.background-top} 0%, {colors.background-bottom} 100%)"
    width: 393px
    height: 852px
    rounded: "{rounded.screen}"
  button-primary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.neutral}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 0px 14px
    height: 36px
  button-primary-lg:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.neutral}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.full}"
    height: 48px
  button-primary-lg-disabled:
    backgroundColor: "{colors.disabled-surface}"
    textColor: "{colors.disabled-text}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.full}"
    height: 48px
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-strong}"
    typography: "{typography.button-secondary-label}"
    rounded: "{rounded.full}"
    padding: 0px 12px
    height: 32px
  button-secondary-disabled:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.disabled-text}"
    typography: "{typography.button-secondary-label}"
    rounded: "{rounded.full}"
    padding: 0px 12px
    height: 32px
  card:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 20px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.prefilled-text}"
    typography: "{typography.input-value}"
    rounded: "{rounded.input}"
    padding: 0px 14px
    height: 48px
  progress-segment:
    backgroundColor: "{colors.secondary}"
    rounded: "{rounded.progress}"
    width: 64px
    height: 4px
  progress-segment-pending:
    backgroundColor: "rgba(255,255,255,0.55)"
    rounded: "{rounded.progress}"
    width: 64px
    height: 4px
  close-button-glass:
    backgroundColor: "rgba(255,255,255,0.06)"
    textColor: "{colors.text-strong}"
    rounded: "{rounded.full}"
    height: 36px
    width: 36px
  status-tag-ok:
    backgroundColor: "{colors.status-ok-surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.xs}"
    padding: 0px 10px
    height: 24px
  reserve-tag:
    backgroundColor: "{colors.reserve-line}"
    textColor: "{colors.on-glass}"
    typography: "{typography.chart-annotation}"
    rounded: "{rounded.sm}"
    padding: 4px 8px
  avatar-glass:
    backgroundColor: "rgba(255,255,255,0.06)"
    textColor: "{colors.text-strong}"
    typography: "{typography.button-secondary-label}"
    rounded: "{rounded.full}"
    height: 36px
    width: 36px
  tab-bar:
    backgroundColor: "rgba(255,255,255,0.06)"
    rounded: "{rounded.tab-bar}"
    width: 312px
    height: 56px
    padding: 4px
  tab-item-active:
    backgroundColor: "rgba(255,255,255,0.28)"
    textColor: "{colors.on-glass}"
    typography: "{typography.tab-label-active}"
    rounded: "{rounded.tab-active}"
    height: 48px
  tab-item:
    backgroundColor: "transparent"
    textColor: "{colors.on-glass}"
    typography: "{typography.tab-label}"
    rounded: "{rounded.tab-active}"
    height: 48px
  scrim:
    backgroundColor: "rgba(0,0,0,0.35)"
  bottom-sheet:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.text-strong}"
    rounded: "{rounded.sheet} {rounded.sheet} 0px 0px"
    padding: 8px 16px 34px
  sheet-option:
    backgroundColor: "transparent"
    textColor: "{colors.text-strong}"
    typography: "{typography.input-value}"
    rounded: "{rounded.option}"
    padding: 0px 16px
    height: 56px
  sheet-option-selected:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-strong}"
    typography: "{typography.value-readonly}"
    rounded: "{rounded.option}"
    padding: 0px 16px
    height: 56px
---

# Headroom

## Overview
Headroom answers one question for a small renovation contractor: *if I take this job, will my business still have cash on every week of the next quarter?* It is a mobile-first extension of Relay Cash Insights. The home screen is built around two things only: the cash balance and the 13-week forecast. Everything else (navigation, profile, the entry point to a new-job check) is deliberately quiet so the numbers lead.

Adding a job is a three-step modal flow: job details, costs, payments, then a result screen. Each step shows one white card with one primary button directly below it. The flow is a modal, so it has a close button and a progress bar and no tab bar.

This sheet describes the mobile Figma flow as it stands on **2026-12-10**. It started from the Jobright "Clean AI" design.md and keeps its type voice (Titillium Web for figures) and its mint brand accent, but the surface, depth and component rules below replace the Jobright landing-page rules, which were written for a marketing page, not an app. Data and screens are illustrative, not Relay's actual product.

## Colors
- **Primary (#00F0A0):** Brand mint. A highlight color for completion moments and brand marks. It is not used for data or body text.
- **Secondary (#131416):** Ink. Headroom uses no pure black: the darkest color is this near-black gray, used for the primary action fill, headlines, large figures and main text. It is the same value as text-strong.
- **Surface (#F1F3F3):** The cool-gray page color. Used as the fill of secondary buttons, input fields and the selected sheet option.
- **Background gradient (#C8D8D8 to #215959):** The screen background, light gray-teal at the top to teal at the bottom. The single source of truth is the fill on the `01 · Cash insights` frame; every other screen copies that exact fill instead of rebuilding it (its stretch means the bottom edge stays lighter than a pure #215959). It exists to give the glass controls something to sit on; the white cards cover most of it.
- **Risk background gradient (#EBD7D1 to #8C6B66):** A warm blush-to-clay version of the same gradient, used only on the shortfall result (03) so the "cash gap" state reads differently from the teal "headroom" state at a glance. The headline stays ink; no text is colored red for this (red text is reserved for the missing values on steps 2 and 3). It is a special page: the next screen (04) and everything after it return to the teal gradient, because the user is already working on a fix. Copy the fill from 03 and keep the same stretch.
- **Data line (#0B8A5F):** A deeper green than the brand mint, chosen so the forecast line and its markers stay legible on white. Used for chart strokes, the low-point marker, and money coming in: positive amounts such as "+$6,000" on the payment schedule. Money going out stays text-strong with a minus sign, never red; red is kept for a real shortfall.
- **Reserve line (ink #131416):** The minimum-reserve threshold line and its tag use the ink color (no separate gray), never green or red; it is a rule, not a status.
- **Chart grid (#D6DADE):** Dashed horizontal gridlines.
- **Text-strong (#131416, same as ink) and Muted (#6B7280):** Values and labels on white. Muted is for secondary labels, helper text and axis text.
- **Prefilled text (#9CA3AF):** The value inside an input that Headroom filled in as a default and the user has not confirmed yet. Once the user edits or confirms it, it becomes text-strong.
- **Disabled (#E5E7EB fill, #9CA3AF label):** The unavailable state of a primary button. A disabled secondary button keeps its #F1F3F3 fill and only the label turns #9CA3AF.
- **Dividers (#E5E7EB):** 1pt lines inside cards.
- **Status surfaces:** ok `#E1F4EC`, caution `#F9F4DC` (accent `#B89C14`), short `#FEE2E2` (accent `#EF4444`). Status is carried by a small tag, never by recoloring a whole card.
- **Error (#B91C1C):** A deep red for the missing value on steps 2 and 3 ("Missing", "Date needed"), set in Medium, never bold. Contrast on white is about 6.5:1. Only the missing value is red; the line under it stays muted. The brighter marker red #EF4444 stays for the chart marker and short-status dots, never for text.
- **On-glass (#FFFFFF):** Icons and labels that sit on the glass tab bar are pure white.

## Typography

There is no 13px text anywhere: labels, values and button labels are 14, notes and captions are 12. The cause sentence on the shortfall result is Regular (400) with its amount and date in Bold; Regular is the only weight outside Medium, SemiBold and Bold. It is used for that sentence and for the muted labels of label-and-value detail rows ("Minimum reserve", "Weeks below reserve", "Lowest closing balance" on Home, 03 and 03b), so the Bold values stand out; the values stay Bold. Check outdoor legibility in the build, because Regular gray is the thinnest text in the product.
Titillium Web is used only for figures and the result headline. Public Sans handles everything else.

- **headline:** The result screen headline, "You have headroom." (Titillium Web SemiBold 64, two lines, line height about 0.95).
- **metric-lg:** The available-cash figure and the lowest-balance figure (Titillium Web SemiBold 44). It is the single largest element on a screen.
- **title-md:** Card titles, for example "Next 13 weeks" or "When customers pay" (Public Sans Bold 16).
- **field-label:** The label above a form field, and the name of a line item (Public Sans Bold 14).
- **input-value:** Text inside an input or a sheet option (Public Sans Medium 16).
- **value-readonly:** A calculated value the user cannot edit, such as Duration or a payment Amount (Public Sans SemiBold 16 in the edit sheets, 13 beside a label on the step screen). Its SemiBold weight, larger size and lack of an input fill set it apart from labels and inputs, so it reads as a result.
- **body-md:** Short explanatory sentences inside a card (Medium 14, muted).
- **body-sm / label-md:** Labels in muted gray (Regular 14) and values in text-strong (Bold 14), for example "Minimum reserve" next to "$10,000".
- **caption / label-sm:** Helper lines under a title or a figure, field sub-labels, and the card note (Medium 12); status tag text (Bold 12).
- **button-secondary-label:** Secondary button labels (Medium 14). Avatar letters stay SemiBold 14. The lighter weight keeps secondary actions clearly below the primary button (Bold 16).
- **label-lg:** The 48pt primary button label (Bold 16).
- **chart-annotation / chart-axis:** Low-point label and reserve tag (Bold 11); axis ticks and dates (Medium 10).
- **tab-label:** Tab bar labels (Medium 10; Bold 10 when selected).

Hierarchy on a card is set by size and color, not by adding more weights: the figure is large and in ink, labels are small and gray, status is the only colored element.

## Layout & Spacing
- **Device frame:** 393 × 852 pt (iPhone 15/16 Pro), corner radius 55, safe areas 59 top and 34 bottom.
- **Page margin:** 24 left and right. Cards are 345 wide.
- **Vertical rhythm on Home:** 20 between the header and the overview card (the header floats on the background and needs more air), 16 between the overview card, the chart card, and the tab bar. Inside a card, 12 between stacked groups.
- **Vertical rhythm on task screens:** The card has 20 padding. The title and its one-line helper text form a block with 4 between them.
  - **Header to first card:** 24 on every task-flow screen (steps 1–3 and the result screens 03 and 04). Home keeps 20 under its header, because the header carries the avatar and the Add a new job pill. Sheets (edit sheets, weekly calculations) keep 16 under their 60-high header. 03b adds no gap because its Result header carries its own 24 padding.
  - **Read-only line-item cards (costs, payments):** 24 between every group inside the card: the title block, each line item, the divider and the total block (the primary button sits outside the card, 24 below it). A line item is a name with its detail line 2 below it.
  - **Form cards (job details, edit sheets) and the result card:** 24 between groups. The primary button has 16 more above it (40 total) when the card ends with an Add/Edit secondary button.
- **Header (Home):** 52 top padding (the status bar sits above it; the 59 pt top safe area includes the Dynamic Island), controls 36 high, avatar left and the "Add a new job" button right.
- **Header (task screens):** 52 top padding below the status bar; 36pt glass close button on the left. In the three-step flow a centered progress bar sits in the same row: three segments, 64 × 4, radius 2, 8 apart; completed and current segments are ink (#131416), upcoming ones are white at 55%. There is no title text in the header.
- **Form fields:** Label 14 Bold, 8 above a 52-high input in the step form; in the edit sheets the label is 12 Medium muted and the input is 48 high. Inputs are 12 radius with 14 horizontal padding.
- **Tap targets:** Visible controls may be smaller than 44 (the 32pt secondary button, the 36pt header controls) but the touch area must be extended to at least 44 × 44 in code.
- **Scroll behaviour:** On the home screen everything fits in the first viewport with the tab bar below the chart. In the real app content scrolls under the floating tab bar, so add about 90pt of bottom inset to scrolling content.

## Elevation & Depth
- **Cards:** White, no stroke, no shadow. Separation comes from the background and the gaps.
- **Glass (avatar, close button, tab bar only):** Fill white at 6%, plus Figma's native Glass effect. Avatar and close button: refraction 0.6, depth 8, light angle -45°, light intensity 0.8, dispersion 0.12, frost radius 3. Tab bar: same values with depth 10 and frost radius 4. All add a drop shadow (0, 6, blur 18, black 10%).
- **Selected tab highlight:** Fill white 28%, 1pt inside stroke white 70%, inner shadow white 90% (0, 1, blur 2), inner shadow black 5% (0, -1, blur 3), drop shadow black 7% (0, 2, blur 6). Its corner radius is 24, which is the tab bar's 28 minus the 4pt inset, so the two curves are concentric.
- **Button families (two):** Primary (ink fill #131416, white text, full pill, Bold) and Secondary (full pill, Medium 14, 32 high). Primary is used only for the screen-level action (48 high, 16) and the Home header action (36 high, 14); a card never contains a filled dark button. Secondary has two fills: quiet gray (Edit, Weekly calculations, Try) and an outline (1.5 px ink stroke, no fill) for a card-level main action such as "Mark as active" on Projects, so it is never mistaken for the global "Add a new job". On a surface-gray (#F1F3F3) row the gray secondary switches to white so it stays visible. When a card has two actions, the main one is the outline and the other the gray/white secondary.
- **Bottom sheet:** Opens over a scrim of black at 35% opacity (the only place pure black appears, as a translucent overlay). The sheet is white with 28 radius on the top corners only, no shadow, 34 bottom padding (the system bottom safe area), and a 36 × 5 drag handle (#D1D5DB) at the top. It covers the tab bar.
- **Code note:** Figma can show static refraction and highlights. Live refraction of scrolling content and press deformation are code-only: SwiftUI `.glassEffect()`, or on the web `backdrop-filter` with an SVG displacement filter.

## Shapes
- **Cards:** radius 16.
- **Buttons, the avatar and the close button:** fully round.
- **Inputs:** radius 12. **Sheet options:** radius 14. **Bottom sheet:** 28 on the top corners.
- **Status tag:** radius 6, a small rounded rectangle on purpose. It must not look like a button, so it is never a full pill.
- **Reserve tag:** radius 8.
- **Progress segments:** radius 2.
- **Tab bar:** radius 28, selected highlight radius 24, 4pt inset on all sides (top, bottom and the outer edge of the first and last tab).

## Components
- **Primary button:** Ink fill (#131416), white text, full pill. In the Home header it is 36 high with 14 Bold text ("Add a new job"). On task screens it is 48 high with 16 Bold text, full width of the page content (345), and sits outside the cards, directly below the last card (24 below it; 8 extra on sheets whose frame gap is 16). A primary button is the action of the whole screen, so it never lives inside a card; a button inside a card acts on that card only (Edit, Try, Weekly calculations, Add a cost). One primary button per screen. Never glass. Its label always says what happens next ("Review costs", "Review payments", "See cash impact", "Save", "Save to Projects"), never a bare "Next".
- **Primary button, disabled:** Fill #E5E7EB, label #9CA3AF, no shadow, not tappable. Used on "Review costs" until the job form is valid, and on "Save" in the edit sheets until every row is valid. Never hide a button to express this state.
- **Secondary button:** Surface-gray fill, text-strong Medium 14, 32 high, full pill. Use it for supporting actions inside a card: "Edit" on the right of a card title, "Add a cost" or "Add a payment" under a list, "Weekly calculations ›" on the right of the status tag on the result. A trailing chevron means it navigates ("Based on 3 active jobs ›"). Disabled keeps the fill and uses a #9CA3AF label.
- **Avatar:** 36pt glass circle with the user's two-letter initials. It opens profile and settings.
- **Close button:** The same glass circle with an X, on the left of every task-screen header. It exits the modal flow; there is no back arrow.
- **Progress bar:** Three segments centered in the task header, only on the three step screens (job details, costs, payments). Not shown on the edit sheets or the result.
- **Title block:** A card title with a one-line helper under it, grouped on the left, with the "Edit" secondary button vertically centered on the right. The helper belongs to the title, so it never spans under the button.
- **Input:** Surface-gray fill, radius 12, value in Medium 16. A dropdown input adds a 10 × 5 chevron (1.5pt, muted) at the right. Prefilled defaults use #9CA3AF text.
- **Date entry:** Three inputs in one row, day, month, year. Day is typed (1 to 31). Month and year are dropdowns, rendered as the native iOS picker in code. Year offers the current year to two years ahead.
- **Read-only value:** A calculated figure shown as plain dark text with no input fill: Duration under the dates, and Amount on each payment row. It signals "Headroom worked this out".
- **Status tag:** Small rounded rectangle in the status surface color, placed beside or above the figure it qualifies ("Within reserve"). Informational only, not tappable.
- **Horizon selector:** The card title is also the control ("Next 13 weeks ⌄"). It opens a bottom sheet titled "Forecast horizon" with three options, Next 4, 8 and 13 weeks; 13 is the default and carries a check and the surface-gray fill. Each option is a 56-high full-width row, so it is reachable with one thumb. Tapping outside the sheet or dragging it down dismisses it.
- **Bottom sheet:** See Elevation & Depth. Handle, 16 Bold title, rows of 56.
- **Tab bar:** Four tabs, Home, Cash, Projects, Payments. 312 × 56 floating capsule, 21pt above the bottom edge. Selected tab: bold label and the highlight capsule. Icons and labels are white. Shown only on the Home tab screens.
- **Edit sheet:** Opens full height over a step screen. Header has a "Cancel" secondary button on the left and no title. The card lists each line item (name in field-label, then its inputs), a divider, a total with a helper line, an "Add" secondary button, and a primary "Save". Cancel discards the edits; Save returns to the step with updated totals.
- **Result screen:** A two-line 64pt Titillium headline ("You have headroom.") and a job line (the job name only on both 03 and 03b; the start date is not repeated here) on the gradient, centered between the close button and the card (40 above and below). One card: a top row with the status tag on the left and the secondary "Weekly calculations" on the right; the headroom above the reserve as the figure with a gray caption under it (grouped, 2 apart); a divider; three detail rows (lowest closing balance, minimum reserve, weeks below reserve); and the primary "Save to Projects". Motion in code: the headline fades up, the figure counts up from $0, then the tag fades in.
- **Weekly calculations sheet:** Full-height sheet opened from the result. "Close" secondary button on the left. One card with a 13-row table: week and date, money in (green, +), money out (ink, −), closing cash (Bold). The row with the lowest closing balance has a #F1F3F3 fill and radius 10, and a note under the table explains it. Rows are 40 high with a 28-high column header and a divider.
- **Chart:** See below.

### Chart
- Forecast line: 2pt, #0B8A5F, smooth monotone curve.
- Y axis: evenly spaced ticks at $0, $20k, $40k, $60k. The reserve is not a tick; it has its own line.
- X axis: four dates, one every four weeks (Nov 30, Dec 28, Jan 25, Feb 22).
- Gridlines: 1pt dashed (3, 4), #D6DADE.
- Reserve: 2pt solid #131416 line with a dark "Reserve $10k" tag sitting on the line at the right edge.
- Low point: a ring (2pt, #0B8A5F) with a soft halo and a label "$20,000 · Dec 21" placed under the point.
- On a shortfall chart the y axis uses the same ticks as Home ($0, $20k, $40k, $60k) and extends below $0 for the low point. The forecast line is green and turns red (#EF4444) below $0, drawn as one stroke with a hard color stop at the $0 line. The low point uses the short red in the same ring-and-halo style, a legend row ("With this job" solid green, "Without it" dashed #9CA3AF) sits under the title, and one muted line under the chart says "Estimate only. Assumes on-time receipts and unchanged costs." On Home there is no footnote under the chart. The on-time-payment assumption is explained where it is tested, on the adjust-and-test screen.

## Iconography
Material Symbols, Outlined, 24px, drawn as filled outline vectors: `home`, `timeline`, `folder`, `sync_alt`. Pure white on the glass tab bar. Note: `folder` has slightly rounded corners where the other three are square; switch to the Sharp variant if the set must be fully square. The close icon is a plain X; the dropdown and check marks are 1.5 to 2pt rounded strokes.

## Content & Behaviour Rules
- The status tag always reflects the full 13 weeks, even when a shorter horizon is selected, so a short window can never falsely reassure.
- The overview shows only the cash balance, its status and the minimum reserve. Active-job detail lives under Projects and is reached through the "Based on 3 active jobs" secondary button.
- Search belongs on the Projects tab and on the select-existing-project step, not on the home header.
- **New job flow:** Home "Add a new job" → 1 Job details → 2 Costs → 3 Payments → result (03 shortfall, 03b within reserve or 03c below reserve) → save ("Save to Projects" on both 04 and 03b) → the Projects tab (screen 05) with a "Saved to Projects" bottom sheet open on top (frame 05-i). There is no separate saved-assessment screen and no toast. The new job is already at the top of the list, open, on the gray Assessed background. Home is an overview of active jobs only, so saving an assessment never changes it; a saved assessment shows "In Home overview: Not yet" on Projects until the user taps "Mark as active". The job name is only used when saving, not in the calculation.
- **Step 1 fields:** Job name, contract value, proposed start date, expected end date (all three-part dates), and a read-only duration that recalculates from the two dates. The tab bar is hidden for the whole flow.
- **Defaults must be confirmed:** Costs default to 80% of the contract, payments to 10 / 40 / 50 at weeks 1, 4 and 6. They are shown as prefilled and the user moves through the steps to confirm them.
- **Edit destinations:** "Edit" on step 2 opens Edit costs; "Edit" on step 3 opens Edit payments.
- **Payment-rules info:** "Payment rules vary by state. Check your local limits before you agree to terms." is advisory for the contractor, so it is not printed on the card. An ⓘ icon (18 px ring, 1.5 stroke, #6B7280) sits 6 px right of the step 3 title "When customers pay" and opens a small bottom sheet (title "Payment rules" in 16 Bold, text in 14 Medium #6B7280, primary "Got it" 48 high, 24 above the button). The sheet auto-opens once on the first visit to step 3 and afterwards only on tap. It closes with "Got it", a swipe down or a tap on the scrim, and never blocks "See cash impact". The icon's tap target must be at least 44 × 44 in code.
- **Validation (annotated in Figma, not drawn):**
  - Day accepts whole numbers 1 to 31; anything else shows "Enter a day from 1 to 31". Impossible combinations such as Feb 30 show "Enter a valid date".
  - End date before start date shows "End date must be after start date" under the end date.
  - Edit costs: amount is a number of 0 or more; From week must come before To week.
  - Edit payments: percentages must total 100% or the total row shows "Payments must add up to 100%" and Save is disabled.
- **Result states:** At or above the reserve in all 13 weeks is the within-reserve result. Below the reserve but above $0 is the caution result (03c): same layout as 03b, one-line headline "It gets tight.", amber tag "Below reserve" (#F9F4DC), the figure shown as the amount below the reserve, and an extra "Weeks below zero" row; amber background gradient (#F8EBBE to #A98A3A, same direction as the warm gradient on 03), and a warning haptic in the native app. Below $0 is the shortfall result. The shortfall result (03) uses the same pattern as 03b: giant two-line headline ("There's a / cash gap."), job line, then cards; header to headline and headline to first card are both 40, as on 03b. Its status tag ("Short on cash") is the same component as the green one, in the short fill #FEE2E2 with ink text, so both tags share size, radius 6 and type. In the native app, play a success haptic when the within-reserve result appears and a warning haptic for the shortfall result, to mark it as a risky decision; the web mock omits haptics.
- **Result page cards:** 03 has three cards in this order: the shortfall summary (tag "Short on cash", the amount, a caption "at the lowest point · Dec 21" with the date in ink, one cause sentence in Medium 16 with its amount and date in Bold, three detail rows, and a "Weekly calculations" secondary button that opens the weekly sheet), the chart card, and "What would help" (suggestions, each with a "Try" secondary button). The primary "Explore different terms" sits below the cards. Every card is white, radius 16, no stroke, padding 20, 24 apart; card titles are Bold 16 inside the card. Weekly math and the assumptions live behind the weekly sheet, not on the page. In that sheet the assumptions are hidden behind an ⓘ beside the title "Week by week", which opens the same small bottom sheet as Payment rules (title "How this is calculated", the assumptions and the closing-cash formula, "Got it"); the short table note stays visible under the table in ink (not muted gray), all Medium, reading "Highlighted: your lowest closing balance." (for a shortfall: "…, below $0."), and table rows are 40 high, to keep the page short. Emphasis in body text is Bold, never red; keep amounts and dates from wrapping apart with a non-breaking space.
- **Buttons on result pages:** "Try", "Weekly calculations" and any link-like action are secondary buttons (#F1F3F3, 32 high). The only primary button is "Explore different terms" (48 high, 16 Bold, ink, label centered both ways). No button label carries an arrow or chevron, and no button is green.
- **Adjust screen (04):** Reached from "Explore different terms" on 03, so it has no page title; the live result card is the first thing on it and uses the 03b pattern (status tag with an ⓘ beside it, headroom figure, caption with the date in Bold, three detail rows). The ⓘ opens a small bottom sheet "About this estimate" ("A forecast is not a guarantee. Payment limits vary by state; this is not legal approval.", "Got it"), same pattern as Payment rules, auto-opening once on the first visit. All cards follow the result-page card rules. Status tags are the same 24-high, radius 6 tags as on 03 and 03b (no dot or icon): ok #E1F4EC, caution #F9F4DC, short #FEE2E2. Card order: live result, Change the terms, Original vs your terms, Late payment test. The comparison is a read-only two-column table (Original | Your terms, with the Your terms column on a surface-gray highlight; rows Start, Deposit, Progress, Lowest, Status), not a stack of options. The late-payment card is read-only too: On time, 1 week late and 2 weeks late, each with its lowest balance and a status tag, separated by dividers; the card has no explanatory note The primary "Save to Projects" sits below the last card. The header has a back arrow (‹, 2 px stroke, in the same 36 px glass-style button as the close X) instead of the X, and there is no "Back to impact" link. Controls in the "Change the terms" card are inputs, not presets: Deposit is a number input with a % suffix (52 high, surface fill, radius 12) and shows the dollar amount beside it ("= $6,000"), with a state-limit hint under it; Progress payment is a stepper (52 high container, two 40 × 40 white buttons with − and +, the week in the middle, range 1 to the job duration); Start date is a field that opens the native iOS date picker. Field labels are Bold 12. If the page still feels long in the build, the late-payment card is the first to cut.
- **Removed copy:** "Each option is tested alone. They never use other customers' deposits." was deleted from the suggestions card as redundant.
- The Duration and Amount values are calculated and read-only; they never take focus.
- **Money direction:** Incoming amounts carry a plus sign and the data green (#0B8A5F); outgoing amounts carry a minus sign and stay in the normal text color. Always keep the sign, so direction never depends on color alone.

## Do's and Don'ts
- Do let the balance and the chart carry the screen; keep the header and tab bar quiet.
- Do use glass only on the avatar, the close button and the tab bar.
- Do keep exactly one dark (ink) primary button per screen, and put it outside the cards, below the last one, on task screens.
- Do label the primary button with what happens next, not "Next".
- Do keep the status tag a small rounded rectangle so it reads as information, not as an action.
- Do keep the vertical gaps consistent: 20 below the Home header and 16 elsewhere on Home; 24 between groups in both read-only line-item cards and form cards.
- Do show unavailable buttons in the disabled style; do not hide them.
- Do keep calculated values visually different from inputs and from labels.
- Do copy the background fill from `01 · Cash insights` to any new screen.
- Don't use glass, gradients or shadows on cards or buttons.
- Don't use green for anything but the forecast line, the low-point marker, positive status surfaces, and money-in amounts.
- Don't color money-out amounts red; a normal cost is not an alarm.
- Don't add a footnote under the chart or a second row of metrics to the overview card.
- Don't use more than four dates on the chart axis or irregular tick values on the Y axis.
- Don't use a back arrow or a tab bar inside the task flow; the close button is the exit.
- Don't use a small popover menu for a choice that needs a thumb; use a bottom sheet.

## Differences from the Jobright base
- Surface: a teal gradient behind white cards, instead of a flat mint-tinted page with outlined cards.
- Cards: radius 16, no stroke (base: radius 8, thin outline).
- Buttons: compact 36pt and 48pt (base: 64pt). The secondary button is a quiet gray pill, not mint.
- Body font: Public Sans (base: Inter).
- Depth: glass is allowed on three floating controls, which the base forbids; everything else stays flat.

## Open items
- States not drawn: button pressed, the system keyboard, the red (short on cash) expanded Projects row, Home for a connected account with no active jobs, loading and offline states, and Home after releasing a hold. Input focus (02-f) and input errors (02b-e, 02c-e) are drawn.
- Numbers on the result screen (03b) are sample values; they do not match the Home balance.
- Status colors: the home screen uses `#E1F4EC` for "ok"; older screens use `#E5F9D9`. Pick one when the remaining screens are restyled (03 no longer uses #E5F9D9).
- Titles are hidden on the edit sheets on purpose (their purpose is clear from the content and the card); the result screen is the only task screen with a headline.

- **Projects screen (05):** Same header as Home, Projects tab selected. One white card holding one list, with no title, no dividers and no chevrons (a tap expands a row). Each row has a status dot (8 px: data green #0B8A5F for within reserve, olive-gold #B89C14 for below reserve, marker red #EF4444 for short; the dot replaces the status tag here, so it needs an accessibility label), the job name (Bold 14), and a second line with Active or Assessed in Bold plus the contract value in muted 12. The open row sits on a tinted fill (radius 12) and the other rows are white; see "Expanded row background" for the colors. Assessed jobs sort above active ones. Tapping a row expands it, one at a time; the job just saved is open by default. An expanded row shows the lowest closing balance, the amount above the reserve and "In Home overview: Yes / Not yet", then, 24 below, two buttons: "View details" (secondary) and "Mark as active" (secondary outline). The detail values in the expanded row are SemiBold 14 (the labels stay Regular muted). The expanded details and buttons align with the job name, not with the status dot, and the dot is vertically centered on the two-line name block. The header, details and buttons are 24 apart. Home only ever counts active jobs, so saving an assessment never changes it; Mark as active does (its confirmation is 05-ii and "View details" is 03d).

- **Missing information (error states):** There is no "missing information" result screen. The result is only reached with complete data. The buttons on steps 2 and 3 are never disabled: if a cost has no amount (step 2) or a payment has no week (step 3), tapping the button scrolls to that row and plays a warning haptic in the native app. Only the missing value ("Missing" or "Date needed") turns red, in the error red #B91C1C at Medium weight (not bold); the muted line beneath it stays gray ("Add a cost, or confirm $0", "50% of contract · no week set"). The total shows "N/A" with "Needs more information" in muted text under it, never a number. The row is tappable and opens the matching edit sheet; the red clears once the value is entered. Frames: 02b-e and 02c-e.

- **Saved confirmation (05-i):** A small bottom sheet on the Projects screen, same pattern as Payment rules and About this estimate: scrim black 35%, white sheet with 28 top radius, 36 × 5 handle, title "Saved to Projects" (Bold 16), one line of muted text ("Oak deck build is saved as an assessment. It is not counted in your Home overview until you mark it as active."), and a "Got it" primary. It opens by itself once per save (not on later visits), closes with the button, a swipe down or a tap on the scrim, and plays a success haptic in the native app.

- **Status bar (no home indicator):** Every device frame has an iOS-style status bar (Dynamic Island 126 × 37 at the top, time "9:41" on the left in SemiBold 16, signal, Wi-Fi and battery on the right, all ink #131416). The home indicator is intentionally not drawn (the designer's decision); leave the bottom safe area (about 34 pt) clear of controls in code. They are drawn as absolute elements; under a scrim it sits below the scrim so it dims with the screen. Because of the status bar, every header starts 24 lower than before (52 top padding), and the Home chart is 30 shorter to keep the cards clear of the tab bar. Tall scrolling frames (03, 04) show the bar at the top.
- **Relay connection (concept assumption):** Headroom is shown as part of Relay's product, so the owner's cash comes from a connected Relay account. Home shows it in the overview card ("Relay Checking ••4417", muted 12, right-aligned on the label row). Marking an assessed job active offers to have Relay hold funds for the job's costs (frame 05-ii): a gray panel inside the sheet titled "Hold funds in Relay" with a white "Relay" tag and one plain sentence ("Relay sets aside $18,000 on Dec 7 for materials, then $6,000 each week for labor. Held funds stay in your account but are not available to spend. Release anytime."). The two actions are "Mark active and hold funds" (primary) and "Mark active only" (secondary, 48 high). After activation the Projects row shows "Held in Relay" with the amount and date and a "Release hold" outline button (05-iii); available cash on Home drops by the held amount. The owner confirms every hold and can release it at any time. This is an assumption about how it could work, not an existing Relay feature, and the case study says so. The home overview does not change before activation.
- **Mark as active (05-ii, 05-iii):** Opens from the outline "Mark as active" button on an assessed row. Title "Mark Oak deck build as active?", line "It will count in your Home overview and 13-week forecast.", then the Relay panel above. After it, the row turns white and sorts with the active jobs.
- **Close confirmation (02b-x):** Tapping the close button after something has been entered opens a small sheet: "Save your progress?" with "You can come back to finish this assessment later from Projects.", then "Save and close" (primary) and "Discard" (secondary, 48 high). Saved work appears in Projects as a draft (no status dot) and resumes at the step the user left; a swipe down or tap on the scrim keeps editing. With nothing entered, close immediately. Back navigation between steps uses the iOS edge swipe, so steps 2 and 3 have no back arrow; the adjust screen (04) keeps its arrow because it is reached from a result, not a step.
- **Try (04b):** Each "Try" on 03 opens 04 with that suggestion applied (04b shows "Move the progress payment to job week 2", 04 shows "Start Jan 18"); Original keeps the shortfall in the comparison. Back returns to 03.
- **Entry to adjust from a good result:** 03b and 03c carry a card-level "Explore different terms" (gray secondary) so a job that is within reserve can still be tested against different terms and late payments.
- **Buttons carry no arrows or chevrons.** Selectors keep their dropdown caret (the horizon selector, the start-date field); expandable rows have no indicator. The "Based on N active jobs" pill on Home opens Projects and has no arrow. Detail values on the result screens (03, 03b, 03c) and in the expanded Projects row are SemiBold 14.
- **Status labels:** Always "Within reserve", "Below reserve" and "Short on cash" (never "Shortfall").
- **Scope of this prototype:** The Cash and Payments tabs are visible in the tab bar but are not drawn; only Home and Projects and the new-job flow are in scope. Drafts are drawn in 05-iv; Home after a job is activated is 01c.

- **Paragraph line height:** All multi-line body text (sheet descriptions, helper captions under inputs, the Relay panel text, footnotes on result screens) uses a line height of 150% (12 px text 18, 14 px text 21). Single-line labels, values, titles and headlines keep their own line heights. Bottom sheets are anchored to the bottom edge and grow upward when their text wraps to more lines.

- **Relay brand mark:** The Relay app icon (dark green rounded square with the lime wordmark, supplied by the designer from Relay's brand assets) appears at two sizes only: 20 px in the Home label row ("Relay icon" + "Checking ••4417", muted 12, right aligned), and 24 px next to the title of the "Hold funds in Relay" panel in the Mark as active sheet (it replaces the earlier white "Relay" text tag). It is used unchanged: no recoloring, no distortion, no wordmark on light surfaces (the lime wordmark has too little contrast on white or gray), corner radius 25% of the size. It is a vector copy traced from the supplied PNG for the Figma file; use Relay's official SVG in the code. The account source is a quiet caption, not a card; Home's focus stays on the cash number.
- **Home after Mark as active (01c):** Four active jobs, available cash $24,000 ($42,000 minus the $18,000 held in Relay), a new line "Held in Relay $18,000" under the status tag (same 12 px label + SemiBold value pattern as "Minimum reserve"), and a forecast that includes the new job (low point $16,500 · Dec 21). The chart is 22 shorter to make room for the extra line.
- **Drafts in Projects (05-iv):** A draft row sits at the top of the list, with a gray dot (#9CA3AF) and the caption "Draft · Step 2 of 3". Tapping it resumes at the step where the user left. A draft has no result and does not count in Home.
- **Expanded row background:** An expanded Projects row keeps a tinted background so the details do not blend into the white card. Within reserve (the normal state) uses the neutral surface #F1F3F3; only the exceptions are colored: below reserve #F9F4DC and short on cash #FEE2E2 (the existing status fills). The green status dot already says "safe", so the row does not repeat it. "View details" stays a white or gray secondary button on it. The yellow and red variants are specified but not drawn.
- **Dynamic Island:** The black pill at the top of the status bar is 126 × 37, centered on the frame (x 133.5), 11 from the top.

- **Release hold (05-v, 05-vi):** "Release hold" on an active job opens a bottom sheet "Release the hold on Oak deck build?" with the Relay panel ("Held in Relay" with the Relay icon, held since date, what happens to Home), "Release hold" (primary) and "Keep hold" (secondary, 48 high). After release the row shows "Held in Relay: None" and the outline button becomes "Hold funds". Available cash on Home rises by the released amount.
- **Relay not connected (01d):** Home shows only one white card: "Connect Relay account" title (Bold 16), one sentence of muted 14 text at 150% line height, and an outline "Connect Relay account" button. No cash, chart or reserve until it is connected. "Add a new job" asks to connect first.
- **Projects empty (05-vii):** One white card with "No projects yet", a muted sentence about what will appear, and an outline "Add a new job" button.
- **Status tints and dots (05-viii):** Within reserve: dot data green #0B8A5F, expanded row #F1F3F3. Below reserve: dot olive-gold #B89C14 (new, used only for this dot), expanded row #F9F4DC, details read "Below your reserve". Short on cash: dot marker red #EF4444, expanded row #FEE2E2. "View details" is a white button on the tinted row.
- **View details (03d):** Reopens the saved result from the saved terms, with "Mark as active" as the primary action for an assessment (an active job shows Release hold or Hold funds instead). "Explore different terms" still opens 04 and saves to the same assessment.
- **Focus and pressed states (02-f):** A focused input keeps its surface fill and gets a 1.5 px ink outline and a 2 px caret; the typed value is ink and the prefilled value stays #9CA3AF. Pressed buttons use the same fill at 85% opacity (specified, not drawn). The system keyboard is not drawn.
- **Home with a hold (01c):** "Within reserve" and "Minimum reserve" sit on one row and "Held in Relay" on a second row; the chart is 22 shorter. (Under review: layout of these two rows.)

- **Optical alignment of big figures:** The 44 px figures (Home cash, result figures on 03, 03b, 03c, 03d, 04, 04b) have about 2 px of built-in left space before the "$" or minus sign, so they looked indented against the labels, tags and details above and below. In Figma each figure sits in a "Figure" wrapper and is shifted left by 2 px (2.3 px for the minus sign on 03) so its visible edge lines up with the text edge. In code, apply a negative margin-left of about 0.05em to these figures (or use `text-indent: -0.05em`). The 64 px headlines are left as they are.
