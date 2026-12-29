---
paths:
  - "frontend/src/**/*.tsx"
  - "frontend/src/**/*.css"
  - "frontend/src/components/**"
  - "frontend/src/theme/**"
---
# Frontend styling (keep the UI uniform)

- Colours come **only** from CSS tokens in `src/theme/tokens.css`, exposed as Tailwind colours in `src/index.css`
  (`bg-surface`, `bg-surface-2`, `border-border`, `text-text`, `text-muted`, `bg-accent`, `text-accent-fg`,
  `bg-accent-soft`, `danger`, `danger-fg`, `success`). Never put hex values or Tailwind palette colours (`bg-blue-500`) in components.
- Company look = palette only. `AppShell` sets `data-company="lufthansa|trecom|neutral"` on `<html>` from the route;
  `[data-company=…]` blocks override the tokens. Any element can scope a palette the same way (Home cards, sidebar dots).
  Lufthansa: navy `#05164D` + yellow `#FFAD00`. Trecom: navy `#011437` + sky blue `#2E9CEB` (sampled from trecom.pl).
- Shapes/spacing/typography are identical everywhere: radii `rounded-card` / `rounded-control`, controls `h-10`, small `h-8`.
- Feedback has one visual language, defined in `components/ui/tones.ts` (icon + colours per tone) and used by both
  `<Alert>` and `<Toast>`. Rule: a problem that belongs to a form or a page → inline `<Alert>` where it happened (validation,
  AI rejection, failed load/save inside a dialog); the _result of an action_ (saved, updated, deleted, copied, exported) →
  `notify.success/info/error` from `lib/notify.tsx`. Success toasts expire (timer bar), error toasts stay until dismissed.
  Never call `sonner` directly.
- Modals: `Dialog` / `ConfirmDialog` (native `<dialog>`: focus trap, Esc, backdrop). No `window.confirm`/`alert`.
  Initial focus goes to `[data-autofocus]` or the first field — React's `autoFocus` is ignored by `showModal()`.
- Dates: never render a bare `<input type="date">` — its text follows the OS short-date format, which the app cannot control
  (a Windows format like `ddd, dd.MM.yyyy` shows in Chrome as `, 03.09.2026`). Use `DateField`: it displays the value with
  `formatIsoDate` and only borrows the native calendar popup (`showPicker()`) from a visually hidden input that holds the value.
- Tables: cells are vertically centred (`Td`), badges never wrap. Logo: `components/ui/Logo.tsx` (token-coloured SVG; keep
  `public/favicon.svg` in sync).
- Always build from `components/ui`. A link that looks like a button is `ButtonLink` (shares `buttonClasses`).
  Add a new primitive to the kit rather than styling ad hoc in a page.
- Print: `@media print` in `index.css` swaps tokens to a light sheet; hide chrome with `no-print`, use `print:block` for print-only text.

