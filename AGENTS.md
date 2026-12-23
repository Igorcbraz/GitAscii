<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Landing performance constraints

- Preserve the landing page's appearance and the hero's mouse hover animations, including the magnetic call to action and Strobi interactions.
- Keep the landing's PT Serif, Inter Tight, and JetBrains Mono fonts working in the browser; verify the hero actually renders PT Serif instead of a fallback font after changing font loading.
- Preserve the existing `motion.div` and related Motion entrance, hover, and exit animations. Do not replace them with static elements just to raise a performance score.
- Keep Google Analytics loading whenever `NEXT_PUBLIC_GA_MEASUREMENT_ID` is configured. Do not gate its script on analytics consent. This is an explicit project requirement; the existing consent choice may still control other integrations.

## Design system & accessibility rules (strict — never regress)

- NEVER write raw Tailwind arbitrary values when a named `@theme` token in `src/app/globals.css` or a standard Tailwind v4 utility already holds the exact value:
  - Typography: use `text-micro` (9px), `text-caption` (10px), `text-eyebrow` (11px), `text-note` (12px), `text-label` (13px), `text-body` (14px), `text-base` (16px), `text-subheading` (20px), `text-heading-sm` (32px), `text-heading` (49px), `text-heading-lg` (72px), `text-display` (89px). Never write `text-[10px]`, `text-[11px]`, etc.
  - Colors: use the named `@theme` palette (`void-black`, `carbon`, `pitch`, `ink`, `obsidian`, `charcoal`, `onyx`, `graphite`, `iron`, `slate`, `fog`, `flint`, `pewter`, `steel`, `ash`, `stone`, `smoke`, `pearl`, `bone`, `chalk`, `signal-lime`, `signal-lime-hover`, `olive-depth`, `moss-shadow`) with Tailwind opacity modifiers (`/10`, `/20`, etc.) instead of raw hex or `rgba(...)` values (e.g. `text-signal-lime`, `bg-obsidian`, `border-chalk/5`).
  - Tracking, shadows & motion: use `tracking-eyebrow` (0.16em), `tracking-stamp` (0.22em), `shadow-sm`, `shadow-glow-lg`, and `ease-out-expo` (`cubic-bezier(0.23, 1, 0.32, 1)`).
  - Standard Tailwind v4 utilities: use spacing tokens (`w-2.5` instead of `w-[10px]`), fractions (`w-1/10` instead of `w-[10%]`), border radius (`rounded-xs` instead of `rounded-[2px]`), border width (`border` instead of `border-[1px]`), scale (`scale-98` instead of `scale-[0.98]`), and opacity (`opacity-6` instead of `opacity-[0.06]`).
  - Never duplicate classes inside a `className` attribute, and keep `theme.css` in sync if `@theme` tokens in `src/app/globals.css` change.
- Interactive accessibility (strict — never regress):
  - Every `<button>` MUST declare an explicit `type` (`type="button"` or `type="submit"`).
  - Never leave a `<div onClick={...}>` without proper semantics: use `aria-hidden="true"` on click-outside backdrops, `role="presentation"` on `stopPropagation` containers, and `role="button"` + `tabIndex={0}` + `onKeyDown` (`Enter` / `Space` guarded by `e.target === e.currentTarget`) on interactive clickable divs (or prefer a native `<button>`).

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
