# JIA UI/UX Design System v1.0.0
**2026-12-18 • Theme-preserving interaction standard**

## Installation
Use the version-pinned CSS copy in each repository. Import once from the actual global CSS entry or root layout; do not redefine existing global styles. Existing specificity wins. Keep current colors, font, radius, spacing and navigation. No dependencies or remote CDN. Opt in to jia-ui.mjs utilities only where the corresponding existing feature needs them. The CSS baseline provides focus and press feedback; merely importing it does not activate business components.

## 25 patterns
| # | Pattern | Implementation / adoption gate |
|---|---|---|
|1|Press feedback|CSS active state, optional data-jia-press; no animation if reduced-motion|
|2|Toggle|native checkbox, or role=switch + aria-checked and toggle helper|
|3|Quantity stepper|stepQuantity, accessible +/- and data-jia-stepper; stock checked on server|
|4|Focus ring|focus-visible baseline; retain existing theme rings|
|5|Inline validation|validateField, descriptive field errors and server revalidation|
|6|Password strength|passwordEstimate, advisory meter only; existing authentication stays unchanged|
|7|Loading button|runBusy; duplicate click lock, success only after promise resolves; server idempotency still required|
|8|Skeleton loading|data-jia-skeleton, aria-busy on containing region, no fake data|
|9|Optimistic UI|optimistic with rollback, exclusively reversible non-business-critical actions|
|10|Badge bump|bump after confirmed count change; reduced-motion support|
|11|Copy feedback|copyText confirms only after successful clipboard write|
|12|Hold to confirm|bindHold + explicit accessible alternate confirmation; no destructive action by gesture alone|
|13|Undo toast|undoable + data-jia-toast, final commit after interval; recover on error|
|14|Swipe actions|bindSwipe with visible button alternative; leave native scrolling intact|
|15|Pull to refresh|bindPullRefresh with visible refresh button; do not refresh page or lose unsaved work|
|16|Sticky CTA|data-jia-sticky; ensure bar does not obscure content or cookie banner|
|17|Real-time price calculator|totalMinor in integer minor units; tax/discount/availability and charge verified by server|
|18|Auto save|saveDraft / loadDraft, opt-in non-sensitive fields only; do not save private data on browser|
|19|Smart search|search, labels and existing server-side permissions preserved|
|20|Quick view|native dialog + data-jia-view, accessible name, escape and restore focus|
|21|Comparison|semantic table + data-jia-comparison, current verified product data|
|22|Multi-step checkout|checkoutStep, validate before advance; existing checkout and payments untouched|
|23|Empty state|explain no results and give useful next action|
|24|Error recovery|show real error and retry button where retry is safe; no duplicate purchase|
|25|Smooth transition|apply only to opted-in motion; no forced layout or navigation changes|

## Production rules
Never modify Stripe, payment webhooks, conversion IDs/events, pricing, auth, medical workflows, stock or DB schemas just to adopt UX patterns. No programmatic purchases, bookings, invoices, clinical records or live conversion events in tests. Use real server responses for statuses. Existing visual identity remains authoritative. Do not enable swipe/haptics globally, especially in clinical or simulation workflows. Do not use storage for patient records or secrets.

## Verification
Run node --test jia-ui.test.mjs. For each website: inspect root entry, confirm global CSS is imported, build, inspect mobile/desktop, keyboard and reduced motion; run feature-specific regression tests and preview deployment before production. Track each repository/site and release separately. Roll back only the JIA UX commit if needed. Pure CSS baseline can be removed independently.
