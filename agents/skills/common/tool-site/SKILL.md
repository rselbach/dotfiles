---
name: tool-site
description: >-
  Build or restyle a marketing or landing page for a developer tool, CLI, or
  desktop app using Roberto's shared warm dark studio visual identity (the Onda
  aesthetic: warm charcoal canvas, fixed #ffb477 apricot accent, Space Grotesk +
  DM Sans + IBM Plex Mono typography, container-query fluid scale, framed
  interactive console, and numbered editorial feature list). Use when the user
  asks to create, redesign, or align a tool's website with Onda's look and feel.
---

# Tool Site Visual Identity

Create product and landing pages for developer tools that belong unmistakably to
the same studio family as Onda: warm dark surfaces, one fixed apricot accent,
crisp 1px hairlines, tight geometric display type, a single working console as
the centerpiece, and plain, concrete copy.

Read [references/starter.css](./references/starter.css) for the copy-ready base
stylesheet and [references/patterns.md](./references/patterns.md) for the HTML
skeleton and desktop-app vs. CLI variations.

## Invariant Visual System

Keep these tokens fixed across every tool so the suite reads as one family.

### Palette (Warm Dark Studio — Fixed)

Every neutral is subtly warm-shifted. Never substitute cold grays, pure `#000`,
or a different brand accent color.

| Role | Token / Value | Usage |
| :--- | :--- | :--- |
| Canvas | `--paper: #121110` | Page background, CTA text, `color-scheme: dark` |
| Primary ink | `--text: #faf7f4` | Headings, inline `<code>`, active copy |
| Secondary ink | `--muted: #bfbab6` | Lede, feature prose, meta captions, inactive tabs |
| Hairline | `--edge: #363330` | Header, footer, feature rules, section dividers |
| Signature accent | `--apricot: #ffb477` | **Fixed across all tools.** Primary CTA fill, hero period, active tab rule, `01`–`06` indices, focus ring, footer/meta links, logo mask, terminal prompt |
| Accent hover | `--apricot-hover: #ffca9e` | Primary CTA hover fill |
| Console body | `--surface: #181715` | Main showcase frame background |
| Console toolbar | `--surface-bar: #1c1a19` | Top bar of showcase frame |
| Console border | `--surface-edge: #3d3936` | Outer 1px frame border |
| Workspace gradient | `linear-gradient(170deg, #1a1816, #151413)` | Inside the console workspace |
| Dot-grid stage | `#141312` + `radial-gradient(#5c51483d 0.8px, transparent 0.95px) 0 0/10px 10px` | Optional diagram, waveform, or pipeline strip above the workspace |
| Code / syntax tints | `#eae6e2` base, `#aea7a1` dim, `#edd399` string, `#97c9ec` file/symbol, `#c9aff7` keyword, `#e5bc9e` comment, `#ff9882` deletion | Restrained warm-harmonized tints inside terminal/editor demos only |

### Typography & Fluid Container Scale

Load **Space Grotesk** (500, 600, 700), **DM Sans** (400, 450, 500, 600, 650,
700), and **IBM Plex Mono** (400, 500, 600). Drive layout rhythm with CSS
container queries inside `.wrap { container-type: inline-size; max-width: 1280px; margin: auto; }`:

- **Display (`--display`)**: Space Grotesk, tight negative tracking (`-0.071em`
  on `h1`, `-0.055em` on `h2`, `-0.035em` on `h3`, `-0.06em` on `.logo`).
- **Body (`--body`)**: DM Sans `450`, `clamp(14px, 1.49cqw, 19px)/1.52`,
  `letter-spacing: -0.014em`, `text-wrap: pretty`.
- **Mono (`--mono`)**: IBM Plex Mono for top nav, console toolbar/tabs, `01`–`06`
  feature numbers, terminal/editor panes, inline `<code>`, and demo status hint.
- **Outer gutter**: `--gutter: clamp(16px, 5.7cqw, 74px)` (`5cqw` at `<=620px`).

## Page Anatomy

Follow this six-band cadence (omit Band 5 when the tool has no GUI screenshot
or secondary visual — never pad with filler):

1. **Header (`<header>`)**: Single hairline-underlined row. Left: `.logo`
   (wordmark, plus an optional `1.6em` monochrome mark tinted `var(--apricot)`
   via CSS `mask` or inline SVG). Right: 2–3 mono links (`Releases`, `Docs`,
   `GitHub ↗`). No search box, theme toggle, or header CTA button.
2. **Hero (`.intro`)**: Asymmetric split (`margin: 5.1cqw 0 4.1cqw`). Left: a
   3–6 word `h1` ending in an apricot period (`<h1>Short statement<i>.</i></h1>`)
   and a 1–2 sentence `.lede` (`max-width: 48cqw`). Right: `.actions` with one
   solid apricot `.cta` button, a concise caption line (version/platforms or
   quick install note), and an optional `<details>` for alternate downloads or
   install methods.
   - **Desktop app**: Primary CTA downloads the latest package (or links to
     GitHub Releases; progressively enhance with OS detection if the tool has a
     release feed).
   - **CLI / library**: Primary CTA either copies the canonical install command
     (with clear inline feedback) or jumps straight to Getting Started / Docs,
     paired with the one-line command beneath it.
3. **Centerpiece Console (`.demo` / `.console`)**: One bordered showcase frame
   (`border: 1px solid var(--surface-edge)`) directly below `.intro`, consisting
   of:
   - `.toolbar`: mono `.tabs` on the left (`aria-pressed`, apricot bottom rule)
     and at most one apricot action on the right (`Play demo`, `Run`, or `Copy`,
     `min-height: 44px`).
   - Optional `.stage` dot-grid strip when motion or visual signal clarifies how
     the tool works (waveform, request trace, diff pipeline, timeline). Skip it
     when the tool is purely terminal/code driven.
   - `.workspace`: authentic tool output (terminal session with `❯`, numbered
     editor pane, TUI, or compact app interaction).
   - `.hint` line directly below the frame: muted label on the left, `#ddd7d1`
     live status (`role="status"`) on the right.
   - Choose an animated simulation only when motion genuinely explains the tool
     (e.g., live capture, streaming, interactive workflow); otherwise keep the
     same `.console` frame with crisp tabbed static examples.
4. **Numbered Features (`.features`)**: One period-terminated `h2` above an
   `<ol>` 2-column hairline grid (`1fr 1fr`, collapsing to `1fr` at `<=680px`).
   Each `<li>` has a top hairline, an apricot mono counter (`01`, `02`, …), an
   `h3` verb phrase, and 1–2 concrete sentences with inline `<code>` for real
   flags, commands, or keys. Use 4 or 6 even items. Never wrap items in cards or
   add icons.
5. **Secondary Visual Split (`.showcase`, optional)**: Hairline-separated
   `1fr 1.8fr` split (`1fr` at `<=680px`) pairing an `h2` + short paragraph with
   a clickable high-resolution screenshot (`border: 1px solid var(--edge); border-radius: 1cqw; loading="lazy"`).
6. **Footer (`<footer>`)**: Top hairline, flex space-between, `--small` muted
   text: license link on the left, 1–2 quiet links (`All releases`, `GitHub`) on
   the right.

## Voice & Copy

- Write developer-to-developer in short, plain sentences with active verbs.
- Every `h1` and `h2` is a crisp statement ending with a period (`h1` periods use
  `<i>.</i>` in apricot; `h2` periods stay in `--text`).
- Name real platforms, commands, shortcuts, and limits instead of hype.
- Never use SaaS filler ("supercharge", "revolutionize", "blazing fast",
  "effortlessly", "seamless", "next-generation", "AI-powered").
- Keep demo examples realistic and grounded; use Community references for fake
  names/data when needed (e.g., Troy Barnes, Abed Nadir, Greendale).

## Constraints (Never Do These)

- **Never** change `--apricot` (`#ffb477`) or add a second competing accent
  color or light-mode switch.
- **Never** put gradients, glows, blur blobs, hero eyebrows/pills, star counts,
  or "Trusted by" strips on the page background.
- **Never** turn `.features` into boxed cards, 3-column icon grids, or bento
  dashboards.
- **Never** add inline `<script>` tags, inline `onclick` handlers, or JS build
  frameworks unless the target repo already mandates a framework. Keep static
  HTML + external CSS + optional `defer` vanilla JS so strict CSP
  (`script-src 'self'`) works out of the box.
- **Never** break the no-JS baseline: the primary CTA must remain a real link
  (or readable command), `<details>` works natively, and JS-only animated demos
  start `hidden` and unhide on script init.

## Verification

Before handing off a new tool site:

1. Check contrast, alignment, and vertical rhythm at both desktop (`~1280px`)
   and narrow mobile (`~390px`) widths, confirming `@container` breakpoints
   collapse cleanly with zero horizontal overflow.
2. Test keyboard navigation (`Tab`, `Enter`/`Space`, `Escape`), `:focus-visible`
   apricot outlines, tab switching (`aria-pressed`), and `prefers-reduced-motion: reduce`.
3. Verify the page still reads cleanly and its primary CTA works with
   JavaScript disabled.
4. Confirm every asset path, external SVG/icon, and link resolves cleanly with
   no inline scripts or console errors.
