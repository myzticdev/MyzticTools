# Myztic Tools

Myztic Tools is a production-ready static developer tools site by [myztic_dev](https://github.com/myzticdev). It provides lightweight browser-based utilities with no backend, accounts, database, or external production API.

The live utilities are a private JSON Formatter & Validator, a UTF-8 safe Base64 Encoder & Decoder, a URL Encoder & Decoder, a secure UUID v4 Generator, a Unix Timestamp Converter, a Markdown Table Generator, a CSS Clamp Generator, a Color Converter & Contrast Checker, a robots.txt Generator & Validator, and an Open Graph & Social Card Preview. Tool input and generated values are processed in memory with browser-native JavaScript. Local preview images are never uploaded; remote image URLs are requested directly by the browser.

## Current features

- Responsive home, tool directory, about, privacy, contact, and custom 404 pages
- JSON formatting with two-space indentation
- JSON minification and validation
- Useful parser errors with estimated line and column when the browser reports a position
- Copy, `.json` download, clear, example loading, and character counts
- Base64 encoding and decoding for ASCII, Unicode, emoji, multiline text, JSON, URLs, and symbols
- Standard padded and reasonable unpadded Base64 decoding with whitespace tolerance and useful invalid-input errors
- Base64 copy, clear, example loading, input/output character counts, and accessible live status messages
- URL component encoding with UTF-8 support, `%20` spaces, strict RFC 3986 punctuation encoding, and graceful malformed-input errors
- URL decode, copy, clear, and input/output swap actions with accessible labels and live status messages
- Secure UUID v4 generation in batches of 1–100 using `crypto.randomUUID()` with a `crypto.getRandomValues()` fallback
- UUID uppercase, lowercase, hyphen formatting, Copy All, individual copy, clear, and accessible validation feedback
- Unix timestamp conversion between seconds, milliseconds, readable Local/UTC dates, and ISO 8601 values
- Date-to-timestamp conversion with explicit Local or UTC interpretation, relative time, a pausable current-time utility, transfer actions, and graceful clipboard errors
- Accessible Markdown table editing, row and column operations, per-column alignment, live GFM output, safe rendered preview, copy, and `.md` download
- Validated CSS `clamp()` generation with px/rem conversion, presets, copy-ready declarations, calculation breakdowns, and simulated-width previews
- HEX, RGB, RGBA, HSL, and HSLA conversion with synchronized channels, alpha, native color input, formatting, copy actions, and HSL adjustments
- WCAG contrast ratios, visible AA/AAA normal/large results, foreground compositing, and explicit handling for unknown translucent backgrounds
- Dependency-free CSV/TSV import with quoted CSV handling, delimiter detection, uneven-row normalization, and explicit limits
- Open Graph and Twitter/X metadata editing, inert pasted-HTML parsing, conventional markup generation, and five responsive approximate social-card previews
- HTTP(S)-only remote image validation plus private local PNG, JPEG, WebP, and GIF previews using revocable browser object URLs
- Browser-only processing with no analytics, telemetry, forms, or advertising scripts
- Unique page metadata, canonical URLs, social cards, sitemap, robots file, manifest, and favicon
- Accessible labels, landmarks, live status messages, visible focus, reduced-motion support, and keyboard shortcut
- GitHub Pages deployment through GitHub Actions

## Technology

- [Astro](https://astro.build/) with static output
- TypeScript
- Vitest
- Semantic HTML and lightweight CSS
- Browser-native JavaScript
- GitHub Actions and GitHub Pages

## Local development

Requirements: Node.js 24 and npm 9.6.5 or newer.

```bash
npm ci
npm run dev
```

Astro prints the local URL. Because the project uses the GitHub Pages base path, open the URL ending in `/MyzticTools/`.

Available commands:

```bash
npm run dev       # Start the development server
npm test          # Run all tests once
npm run build     # Type-check and create the static production build
npm run preview   # Preview the production build
```

The production output is written to `dist/`.

## Base64 Encoder & Decoder

The Base64 tool is available at:

`https://myzticdev.github.io/MyzticTools/tools/base64-encoder-decoder/`

Its testable core lives in `src/lib/base64.ts`. Text is converted through `TextEncoder` and `TextDecoder`, so Unicode is encoded as UTF-8 instead of being passed directly to `btoa()` or `atob()`. Decoding accepts standard Base64 with valid padding, reasonable missing padding, and harmless whitespace or line breaks. It rejects malformed standard Base64 and byte sequences that are not valid UTF-8.

Focused coverage lives in `tests/base64.test.ts` and includes ASCII, Unicode, emoji, multiline text, JSON, URLs, symbols, padding variants, whitespace, empty input, malformed input, invalid UTF-8, and round trips. On July 18, 2026, the bundled Node 24 runtime produced 20 passing Base64 tests and 47 passing tests overall; Astro checked 24 files without diagnostics and built all 9 static pages successfully. The machine-default Node 19 runtime is too old for the current Astro/Vitest dependencies, so local verification used the bundled Node 24 runtime that matches CI.

Manual browser review remains:

1. Open `/tools/base64-encoder-decoder/`.
2. Encode `hello` and confirm `aGVsbG8=`.
3. Decode `aGVsbG8=` and confirm `hello`.
4. Round-trip `hello 👋`.
5. Confirm `not base64!!` shows a clear error.
6. Try Copy output, Load example, and Clear.
7. Check the page at mobile width.
8. Follow the JSON Formatter and Tools index links.

## URL Encoder & Decoder

The URL tool is available at:

`https://myzticdev.github.io/MyzticTools/tools/url-encoder-decoder/`

Its testable core lives in `src/lib/url.ts`. Encoding is based on `encodeURIComponent()` with strict RFC 3986 handling for punctuation that the browser leaves unescaped. Decoding uses `decodeURIComponent()` and converts malformed percent sequences into a clear error result rather than throwing into the interface.

Focused coverage lives in `tests/url.test.ts` and includes spaces, reserved characters, Unicode, emoji, multiline text, plus-sign behavior, empty input, malformed percent sequences, and round trips.

Manual browser review:

1. Encode `hello world!` and confirm `hello%20world%21`.
2. Decode `hello%20world%21` and confirm `hello world!`.
3. Round-trip non-English text and emoji.
4. Confirm `%`, `%GG`, and incomplete UTF-8 sequences show a clear error.
5. Try Copy Output, Clear, and Swap Input/Output.
6. Check the workspace and toolbar at mobile width.

## UUID Generator

The UUID tool is available at:

`https://myzticdev.github.io/MyzticTools/tools/uuid-generator/`

Its testable core lives in `src/lib/uuid.ts`. Generation uses `crypto.randomUUID()` with a secure `crypto.getRandomValues()` fallback that applies the UUID v4 version and RFC variant bits. Quantity normalization clamps values to 1–100, while letter case and hyphen formatting are applied after generation so display preferences do not affect randomness.

Focused coverage lives in `tests/uuid.test.ts` and checks standard UUID v4 format, version and variant fields, quantity boundaries and invalid inputs, uppercase and no-hyphen formatting, batch uniqueness, and deterministic fallback behavior.

Manual browser review:

1. Generate one UUID and confirm standard lowercase v4 format.
2. Generate 100 UUIDs and confirm the list and count.
3. Switch to uppercase and remove hyphens.
4. Try Copy All and an individual Copy button.
5. Enter quantities below 1, above 100, fractional, empty, and nonnumeric values.
6. Check the settings, toolbar, and output list at mobile width.

## Unix Timestamp Converter

The timestamp tool is available at:

`https://myzticdev.github.io/MyzticTools/tools/unix-timestamp-converter/`

Its reusable core lives in `src/lib/timestamp.ts`. Integer input is parsed with `BigInt` before conversion so invalid syntax and values beyond JavaScript's supported `Date` range are rejected explicitly. Auto-detection treats absolute values of `100000000000` or more as milliseconds and smaller values as seconds; the interface exposes Seconds and Milliseconds overrides for ambiguous historical or far-future values.

Focused coverage lives in `tests/timestamp.test.ts` and checks the epoch, known second and millisecond values, automatic detection, overrides, negative timestamps, UTC and ISO output, Local and UTC date interpretation, invalid values, relative-time boundaries, and an injected current time.

Manual browser review:

1. Convert `0`, `1704067200`, and `1704067200000` and inspect Local, UTC, ISO, relative-time, and unit output.
2. Test auto-detection, explicit overrides, a negative timestamp, malformed input, a decimal, and an out-of-range value.
3. Enter `2024-01-01T00:00` under both Local and UTC interpretation and transfer results between modes.
4. Use Current Time in both modes and pause/resume the live clock.
5. Test all copy controls, including blocked clipboard behavior where browser permissions can be changed.
6. Check the complete interface at mobile width and with reduced motion enabled.

## Markdown Table Generator

The Markdown table tool is available at:

`https://myzticdev.github.io/MyzticTools/tools/markdown-table-generator/`

Its reusable core lives in `src/lib/markdownTable.ts`. It generates GitHub-Flavored Markdown, escapes pipes and literal backslashes, converts line breaks to `<br>`, encodes entered HTML as text, and keeps table operations and import parsing independent of the DOM. CSV support handles quoted fields, commas in quotes, escaped double quotes, empty values, CRLF/LF input, and malformed-quote rejection. TSV and auto-detection are also supported without a parsing dependency.

Focused coverage lives in `tests/markdownTable.test.ts` and checks generation, one-column and empty-cell tables, every alignment, mixed alignment, escaping, multiline values, Unicode and emoji, safe preview data, CSV/TSV edge cases, normalization, malformed input, row/column operations, and maximum limits.

Manual browser review:

1. Edit every heading and body cell, then add, remove, duplicate, and reorder rows and columns.
2. Change columns to default/left, center, and right alignment and compare the Markdown with the rendered preview.
3. Import plain and quoted CSV, TSV, uneven rows, and malformed quoted CSV.
4. Enter pipes, backslashes, multiline text, Unicode, emoji, backticks, and HTML-like text.
5. Test Copy Markdown, Select All, compact output, Download `.md`, Load example, and Clear table.
6. Check keyboard focus, selected row/column indicators, horizontal scrolling, and the complete interface at mobile width.

## GitHub Pages deployment

The workflow at `.github/workflows/deploy.yml` runs on every push to `main` and can also be started manually. It:

1. Checks out the repository.
2. Installs the exact lockfile dependencies with `npm ci`.
3. Runs the Vitest suite.
4. Configures GitHub Pages.
5. runs the checked Astro production build.
6. Uploads `dist/` as the Pages artifact.
7. Deploys the artifact in a separate least-privilege job.

Concurrency protection cancels an outdated Pages run when a newer one begins. The expected project URL is:

`https://myzticdev.github.io/MyzticTools/`

No one-time Pages setting is currently required for this repository: the GitHub Actions source is enabled and the site has deployed successfully. For a fork or a newly created replacement repository, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions** if the deploy job reports that Pages is not enabled.

The deployment follows the current [GitHub custom workflow guidance](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) and [Astro GitHub Pages guidance](https://docs.astro.build/en/guides/deploy/github/).

## Repository-path handling

`astro.config.mjs` sets:

- `site: 'https://myzticdev.github.io'`
- `base: '/MyzticTools'`
- `trailingSlash: 'always'`

Internal links and public asset references are generated through `src/lib/paths.ts`. Canonical URLs, sitemap entries, manifest paths, and robots directives include the repository subpath.

## CSS Clamp Generator

The CSS clamp tool is available at:

`https://myzticdev.github.io/MyzticTools/tools/css-clamp-generator/`

Its reusable core lives in `src/lib/cssClamp.ts`. The module validates raw input, converts rem values through the selected root font size, calculates linear interpolation in pixels, formats fixed terms back to the selected unit, and keeps the `vw` coefficient unitless. It also provides declaration generation, clamped preview calculations, state detection, and shared presets independently of the DOM.

The interface regenerates valid output live, offers font-size, spacing, and custom-property declarations, previews the computed result at a simulated viewport width, explains the formula, and keeps invalid values out of the preview. Values are bounded to a 10,000px equivalent, viewport widths to 1–10,000px, and the root font size to 1–100px.

Manual checklist:

1. Confirm the default output is `clamp(16px, calc(10.667px + 1.667vw), 32px)`.
2. Load the rem example and confirm `clamp(1rem, calc(0.667rem + 1.667vw), 2rem)`.
3. Test both units, a non-default root size, all precision choices, use cases, presets, copy actions, swap, and reset.
4. Move the preview slider below, within, and above the configured range and compare the state and computed value.
5. Test empty, nonnumeric, equal, reversed, nonpositive, and excessive configurations.
6. Check keyboard operation, visible focus, status announcements, and desktop/mobile layouts.

## Color Converter & Contrast Checker

The color tool is available at:

`https://myzticdev.github.io/MyzticTools/tools/color-converter/`

Its reusable core lives in `src/lib/color.ts`. It strictly parses supported legacy and modern CSS RGB/HSL syntax into one canonical RGBA representation, converts RGB and HSL without display-rounding the internal values, and formats uppercase HEX plus normalized CSS functions. The same module calculates sRGB relative luminance, contrast ratios, alpha compositing, WCAG thresholds, and bounded 5% HSL adjustments.

The contrast checker composites translucent foreground colors over an opaque selected background. It intentionally withholds a ratio and pass/fail claims when the background is translucent because the underlying backing color is unknown.

Manual checklist:

1. Parse short and long HEX, RGB/RGBA, HSL/HSLA, and modern space/slash syntax.
2. Try malformed syntax, invalid HEX, out-of-range channels, unsupported named colors, and invalid alpha.
3. Use the native picker, alpha slider, RGB/HSL numeric controls, every copy action, adjustments, Undo, Reset to parsed color, example, and clear.
4. Confirm black on white is `21.00:1`, identical colors are `1.00:1`, swapping preserves the ratio, and each WCAG result includes visible text.
5. Test a translucent foreground and confirm it is composited; test a translucent background and confirm definitive results are withheld.
6. Check keyboard controls, status announcements, visible focus, reduced motion, and desktop/mobile layouts.

## robots.txt Generator & Validator

The robots.txt tool is available at:

`https://myzticdev.github.io/MyzticTools/tools/robots-txt-generator/`

Its reusable core lives in `src/lib/robotsTxt.ts`. It generates conventional crawler-group and global-directive formatting, validates line-break injection, user-agents, paths, crawl delays, Sitemap URLs, Host syntax, and comments, and imports the supported directives from existing files without executing or transmitting their content.

The interface supports multiple user-agents and crawler groups, reorderable Allow and Disallow rules, optional Crawl-delay, multiple Sitemap URLs, optional Host and comments, comment preservation, safe presets, live validation, copy, and a `robots.txt` download. Presets are explicitly presented as reviewable starting points. Block-all and staging configurations include prominent risk guidance, and Clear always retains one clean crawler group.

Manual checklist:

1. Apply every preset and review the block-all and staging warnings.
2. Add, duplicate, and remove crawler groups; confirm the final group cannot be removed.
3. Add and remove user-agents and path rules, then reorder rules and confirm the preview follows.
4. Add valid and invalid Sitemap, Host, Crawl-delay, path, and user-agent values and review validation.
5. Import comments, multiple groups, global directives, malformed lines, and unsupported directives.
6. Toggle comment preservation, copy the output, and download `robots.txt`.
7. Use Clear and Reset, then check keyboard controls and desktop/mobile layouts.

## Open Graph & Social Card Preview

The Open Graph tool is available at:

`https://myzticdev.github.io/MyzticTools/tools/open-graph-preview/`

Its reusable core lives in `src/lib/openGraph.ts`. It validates absolute HTTP(S) URLs, resolves Twitter/X fallbacks, safely escapes generated HTML, reports common content issues, and extracts metadata from an inert browser-parsed document. Duplicate tags use the first non-empty value in document order and remain visible in the parse report.

The interface supports manual editing and pasted HTML, five explicitly approximate previews, a no-image and image-error state, remote-image privacy disclosure, and local PNG, JPEG, WebP, or GIF previews. Local files use revocable object URLs and never become generated `og:image` values. No server, proxy, scraping API, upload, CORS bypass, or persistence was added.

Manual checklist:

1. Edit each core, image, locale, and Twitter/X field and confirm output and previews update live.
2. Test valid HTTP(S), relative, malformed, `javascript:`, `data:`, and `file:` image URLs.
3. Load, replace, and remove each supported local image type; verify details, intrinsic dimensions, and preview-only guidance.
4. Parse the example, a head fragment, a complete document, duplicate tags, `name`-based Open Graph tags, missing tags, and malformed HTML.
5. Exercise the no-image, loading, loaded, and image-error states, plus long title and description warnings.
6. Copy generated metadata and check keyboard focus, status announcements, assistive text, and desktop/mobile layouts.

## Add another tool

1. Add testable core logic to `src/lib/`.
2. Add unit tests under `tests/`.
3. Create the page at `src/pages/tools/<tool-name>/index.astro`.
4. Use `BaseLayout.astro` and pass a unique title, description, and path.
5. Replace the matching “Coming soon” card in `src/pages/tools/index.astro` with a ready card and link.
6. Add the new canonical URL to `public/sitemap.xml`.
7. Run `npm test` and `npm run build`.
8. Inspect the generated links under the `/MyzticTools/` base path.

Keep tool input local unless the feature clearly requires a network service, and update the privacy policy before introducing any data transmission.

## Change contact information

The current contact method is the `myzticdev` GitHub profile. Update it in:

- `src/pages/contact.astro`
- `src/pages/privacy.astro`
- `src/components/Header.astro`
- `src/components/Footer.astro`
- `src/pages/about.astro`

Do not add a nonfunctional contact form. If a third-party form service is introduced later, disclose the provider and data handling in the privacy policy.

## Configure a custom domain

1. Configure the domain in **Settings → Pages → Custom domain** and update DNS as GitHub instructs.
2. Add `public/CNAME` containing only the custom hostname.
3. Change `site` in `astro.config.mjs` to the full custom origin.
4. Remove the `base` option if the site will be hosted at the domain root.
5. Update absolute URLs in `public/sitemap.xml`, `public/robots.txt`, and the JSON tool structured data.
6. Update the manifest start URL, scope, and icon path.
7. Rebuild and check every internal and asset link.

## Add advertising later

No advertising is currently installed. `AdPlaceholder.astro` reserves stable, non-obstructive space and explicitly says no ads are loaded.

Before adding AdSense or another network:

1. Apply for the network and follow its current publisher policies.
2. Replace or enhance the reusable placeholder without placing ads over editors or controls.
3. Preserve the placeholder's minimum size to avoid layout shift.
4. Add the provider script only once, ideally through the shared layout.
5. Implement any legally required consent behavior for the intended audience and regions.
6. Update the privacy policy before deployment to accurately disclose cookies, data processing, advertising partners, and user choices.
7. Re-test performance, accessibility, mobile layout, and tool privacy.

## Privacy considerations

- JSON, Base64, URL, UUID, timestamp, date, Markdown table, CSV, TSV, CSS clamp, color, and robots.txt values are never sent through `fetch`, forms, beacons, analytics, or logging.
- Current tool state exists only in page memory.
- Download uses a temporary browser `Blob` URL.
- Copy uses the browser clipboard API after an explicit button action.
- GitHub Pages still serves the files and may process ordinary hosting request data under GitHub's terms.
- The privacy policy must be updated before analytics, advertising, contact submission, persistence, or any external input processing is enabled.

## Repository structure

```text
.
├── .github/workflows/deploy.yml    # Test, build, and Pages deployment
├── public/                         # Sitemap, robots, manifest, favicon, social card
├── src/
│   ├── components/                 # Header, footer, cards, ad reservation
│   ├── layouts/BaseLayout.astro    # Shared metadata and document shell
│   ├── lib/                        # Testable tool logic and base-path helper
│   ├── pages/                      # Static routes and tool interfaces
│   └── styles/global.css           # Shared responsive design system
├── tests/json.test.ts              # JSON utility tests
├── astro.config.mjs
├── DEVELOPMENT_LOG.md
├── package-lock.json
├── package.json
└── tsconfig.json
```

## License

No license has been assigned yet. All rights are reserved unless a license is added later.
