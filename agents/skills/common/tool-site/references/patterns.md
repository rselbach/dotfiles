# HTML Skeleton & Component Patterns

Use this structure together with [starter.css](./starter.css). Keep all JS in
external `defer` scripts so the page works under a strict CSP
(`script-src 'self'`).

## Base Document Skeleton

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>ToolName: concise concrete summary</title>
    <meta name="description" content="One or two plain sentences stating what the tool does and where it runs." />
    <link rel="icon" href="icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;450;500;600;650;700&family=IBM+Plex+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
    />
    <link rel="stylesheet" href="site.css" />
    <!-- Optional deferred scripts only when needed -->
    <script src="demo.js" defer></script>
  </head>
  <body>
    <div class="wrap">
      <div class="studio">
        <header>
          <a class="logo" href="./">
            <!-- Optional: inline SVG with class="logo-mark" or CSS mask via ::before -->
            ToolName
          </a>
          <nav>
            <a href="https://github.com/rselbach/toolname/releases">Releases</a>
            <a href="https://github.com/rselbach/toolname">
              GitHub
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                   stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m6 18 12-12M6 6h12v12" />
              </svg>
            </a>
          </nav>
        </header>

        <main>
          <div class="intro">
            <div>
              <h1>Crisp headline here<i>.</i></h1>
              <p class="lede">
                State literally what the tool does in one or two plain sentences.
                Mention where it runs.
              </p>
            </div>
            <div class="actions">
              <!-- See Hero Action Variations below -->
            </div>
          </div>

          <section class="demo" aria-label="Tool walkthrough">
            <div class="console">
              <div class="toolbar">
                <div class="tabs" role="group" aria-label="Choose an example">
                  <button aria-pressed="true">CLI</button>
                  <button aria-pressed="false">Config</button>
                </div>
                <button class="console-action" type="button">
                  <span>Copy<span class="suffix"> snippet</span></span>
                </button>
              </div>
              <!-- Optional: <div class="stage" aria-hidden="true">...</div> -->
              <div class="workspace">
                <div class="pane">
                  <div><span class="prompt">❯</span>toolname run --watch</div>
                  <div class="dim">Listening on 127.0.0.1:4120</div>
                </div>
                <div class="pane editor" hidden>
                  <div><span class="kw">port</span> = <span class="string">4120</span></div>
                </div>
              </div>
            </div>
            <div class="hint">
              <span>Example workflow</span>
              <span class="state" role="status">Ready</span>
            </div>
          </section>

          <section class="features">
            <h2>Built for how you work.</h2>
            <ol>
              <li>
                <div>
                  <h3>Concrete capability</h3>
                  <p>One or two plain sentences with real commands like <code>toolname check</code>.</p>
                </div>
              </li>
              <!-- 4 or 6 even items total -->
            </ol>
          </section>

          <!-- Omit .showcase if the tool has no GUI screenshot or secondary visual -->
          <section class="showcase">
            <div>
              <h2>Inspect every run.</h2>
              <p>Short plain description of what the screenshot shows.</p>
            </div>
            <a href="screenshot.webp">
              <img loading="lazy" src="screenshot.webp" width="2200" height="1200"
                   alt="Descriptive alt text for the tool screenshot." />
            </a>
          </section>
        </main>

        <footer>
          <span>Open source under the <a href="https://github.com/rselbach/toolname/blob/main/LICENSE">MIT License</a>.</span>
          <a href="https://github.com/rselbach/toolname/releases">All releases</a>
        </footer>
      </div>
    </div>
  </body>
</html>
```

## Hero Action Variations

### Desktop App (Download CTA + Alternate Packages)

Works with zero JavaScript by linking directly to GitHub Releases; an optional
deferred script can swap in the detected OS package and populate `<details>`.

```html
<div class="actions">
  <a id="download" class="cta" href="https://github.com/rselbach/toolname/releases/latest">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
    </svg>
    Download ToolName
  </a>
  <p class="actions-meta">Packages for macOS and Linux</p>
  <details id="download-others" hidden></details>
</div>
```

### CLI or Package (Install CTA + Copyable Command)

Keep the same apricot `.cta` weight and silhouette. If using a copy button,
keep a fallback install command visible right below `.cta` so it works with JS
disabled.

```html
<div class="actions">
  <a class="cta" href="#install">Install ToolName</a>
  <p class="actions-meta"><code>brew install rselbach/tap/toolname</code></p>
  <details>
    <summary>Other install methods</summary>
    <span>Homebrew: <code>brew install rselbach/tap/toolname</code></span>
    <span>Cargo: <code>cargo install toolname</code></span>
  </details>
</div>
```

## Monochrome Logo Mark via CSS Mask

When using a PNG/SVG silhouette mark (like Onda's `wave.png`), tint it to
`var(--apricot)` with CSS masking so it stays locked to the accent token:

```css
.logo::before {
  content: "";
  width: 1.6em;
  aspect-ratio: 1;
  background: var(--apricot);
  -webkit-mask: url(mark.png) center/contain no-repeat;
  mask: url(mark.png) center/contain no-repeat;
}
```
