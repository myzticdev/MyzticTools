# Development log

## 2026-07-20 - Open Graph & Social Card Preview

### Implementation

- Added the browser-only Open Graph & Social Card Preview at `/tools/open-graph-preview/`, preserving the `/MyzticTools/` GitHub Pages base path.
- Added reusable TypeScript logic in `src/lib/openGraph.ts` for HTTP(S)-only URL validation, effective Twitter/X fallbacks, hostname extraction, warning generation, safe HTML escaping, conventional markup generation, and deterministic metadata extraction from a browser-parsed document.
- Added manual core, image, locale, and Twitter/X fields; inert pasted-HTML parsing; duplicate reporting; read-only generated markup; copy feedback; five responsive approximate previews; no-image, loading, and error states; and visual long-text truncation without mutating entered values.
- Added direct-request privacy disclosure and local PNG, JPEG, WebP, and GIF previews with intrinsic metadata, preview-only guidance, and object URL revocation when replaced, removed, or the page closes.
- Promoted `SEO_10` to Ready on the homepage and tool directory, removed its former upcoming entry, updated the live count to 10, and updated footer navigation, privacy copy, sitemap, cross-links, structured data, metadata, and README.
- Added no server, proxy, scraping API, upload, CORS bypass, tracking, storage, or rendering-parity claim.

### Tests and validation

- Added focused coverage for allowed and rejected URL schemes, Twitter/X fallbacks and overrides, hostname extraction, escaped markup, optional-tag omission, image-dimension warnings, and long-text warnings.
- Full Vitest suite with Node 24: 10 files passed, 205 tests passed.
- Astro check: 45 files checked with 0 errors, warnings, or hints.
- Static production build: succeeded with 16 pages, including the Open Graph & Social Card Preview route.
- Browser verification covered inert script handling; case-insensitive and duplicate metadata parsing; URL rejection; long-content warnings; local image details, previewing, and blob-URL isolation; remote loading and error states; Ready cards; and a 390×844 layout without horizontal overflow.
- Browser console review found no warnings or errors, and generated links and assets retained the `/MyzticTools/` base path. `git diff --check` passed.

## 2026-07-20 - robots.txt Generator & Validator

### Implementation

- Added the browser-only robots.txt Generator & Validator at `/tools/robots-txt-generator/`, preserving the `/MyzticTools/` GitHub Pages base path.
- Added reusable TypeScript logic in `src/lib/robotsTxt.ts` for deterministic output generation, validation, safe line handling, and import parsing.
- Added multiple crawler groups and user-agents, Allow/Disallow rules, rule reordering, Crawl-delay, Sitemap, Host, comments, comment preservation, duplicate/remove controls, safe Clear and Reset states, live preview, copy, and `robots.txt` download.
- Added six clearly described presets. Block-all has a search-removal warning, and staging explains that robots.txt is not access control and must be paired with authentication or network restrictions.
- Added blocking and advisory checks for user-agents, rule paths, line-break injection, crawl delays, absolute Sitemap URLs, Host syntax and compatibility, empty rows, malformed import lines, and unsupported imported directives.
- Promoted `SEO_09` to Ready on the homepage and tool directory, removed its upcoming entry, updated the live count to 9, and updated footer navigation, privacy copy, sitemap, cross-links, structured data, metadata, and README.
- Imported and generated content remains only in browser memory; no backend, API, upload, analytics, tracking, or persistence was added.

### Tests and validation

- Added 10 focused tests covering formatting, multiple groups and agents, comments, comment omission, blank-row omission, injection resistance, Sitemap and Host validation, compatibility warnings, imports, malformed lines, and unsupported directives.
- Full Vitest suite with Node 24: 9 files passed, 196 tests passed.
- Astro check: 42 files checked with 0 errors, warnings, or hints.
- Static production build: succeeded with 15 pages, including the robots.txt Generator & Validator route.
- Browser verification covered block-all and staging warnings, import feedback, comment preservation, group duplication, rule addition and reordering, safe Clear behavior, exact clipboard output, the Ready directory card, and a 390×844 layout without horizontal overflow.
- Browser console review found no warnings or errors. Source scans found no network, storage, analytics, or random-number APIs in the new tool.
- `git diff --check` passed.

### Manual browser checklist

1. Apply each preset and review the description and any warning.
2. Add, duplicate, and remove groups and user-agents; verify one group always remains.
3. Add, edit, remove, and reorder Allow and Disallow rules.
4. Exercise valid and invalid Sitemap, Host, and Crawl-delay inputs.
5. Import valid, malformed, commented, and unsupported content and toggle comment preservation.
6. Test Copy output, Download `robots.txt`, Load example, Clear, and Reset.
7. Review keyboard focus, announcements, reduced motion, and desktop/mobile layouts.

## 2026-07-19 - Color Converter & Contrast Checker

### Implementation

- Added the browser-only Color Converter & Contrast Checker at `/tools/color-converter/`, preserving the `/MyzticTools/` GitHub Pages base path.
- Added reusable TypeScript parsing, validation, conversion, formatting, sRGB luminance, contrast, alpha-compositing, WCAG evaluation, and HSL adjustment logic in `src/lib/color.ts` around one canonical RGBA representation.
- Added legacy and modern HEX/RGB/HSL input, synchronized native picker, alpha slider, labeled RGB/HSL controls, checkerboard preview, six copyable formats, Copy All, CSS custom-property copy, clear/example actions, predictable 5% HSL adjustments, Undo, and Reset to parsed color.
- Added an accessible contrast checker with foreground/background colors and pickers, swap, copyable results, normal/large examples, visible AA/AAA pass/fail text, exact thresholds, translucent-foreground compositing, and deliberately non-definitive results for translucent backgrounds.
- Promoted `CLR_08` to Ready on the homepage and tools directory, removed Color Converter from upcoming tools, updated the live count to 8, and updated footer navigation, privacy copy, sitemap, cross-links, structured data, metadata, and README.
- Color values remain only in browser memory; no backend, API, upload, analytics, tracking, or persistence was added.

### Tests added

`tests/color.test.ts` contains 56 focused cases covering short/long HEX and alpha, legacy and modern RGB/HSL syntax, invalid and unsupported input, primary and achromatic conversions, round trips, alpha preservation, hue normalization, formatting, negative-zero removal, contrast ratios and thresholds, swapping, alpha compositing, translucent-background handling, all four HSL adjustments, boundaries, and reset behavior.

### Validation results

- Full Vitest suite with Node 24: 8 files passed, 186 tests passed.
- Astro check: 39 files checked with 0 errors, warnings, or hints.
- Static production build: succeeded with 14 pages, including the Color Converter & Contrast Checker route.
- Browser verification covered every documented input syntax; black, white, red, and transparent output; malformed, empty, unsupported, and out-of-range input; native picker and alpha slider synchronization; individual, all-format, CSS-property, and contrast copy actions; adjustments, Undo, and reset; 21:1, 1:1, AA/AAA pass/fail boundaries, swapping, alpha compositing, and non-definitive translucent backgrounds.
- A 390×844 browser viewport had no page or output-row horizontal overflow. Production-preview CSS and script URLs loaded under `/MyzticTools/_astro/`, the canonical URL retained `/MyzticTools/`, and the browser console had no warnings or errors.
- No lint or formatting script is configured in `package.json`; `git diff --check` passed.

### Manual browser checklist

1. Enter values in each RGB and HSL numeric field, leave the field, and confirm all six output formats update without disrupting partially typed input.
2. Use arrow keys on the alpha slider and confirm its visible percentage and outputs update.
3. If browser permissions can be changed, deny clipboard access and confirm the status explains how to copy the selected value manually.

## 2026-07-19 - CSS Clamp Generator

### Implementation

- Added the browser-only CSS Clamp Generator at `/tools/css-clamp-generator/`, preserving the `/MyzticTools/` GitHub Pages base path.
- Added reusable TypeScript validation, unit conversion, interpolation, formatting, declaration, preview-value, state, and preset logic in `src/lib/cssClamp.ts`.
- Added live px/rem output, explicit input errors, three use-case declarations, copy actions with fallbacks, swap, reset, example loading, four presets, a simulated-width preview, state markers, computed values, and a formula breakdown.
- Promoted `CSS_07` to Ready on the homepage and tools directory, removed it from upcoming tools, and updated live counts, footer navigation, sitemap, privacy copy, cross-links, metadata, structured data, and README.
- Inputs and generated CSS remain only in browser memory; no backend, API, upload, tracking, analytics, or persistence was added.

### Tests added

`tests/cssClamp.test.ts` covers px/rem calculations, root-size conversion, interpolation bounds and midpoint, clamping, precision, formatting, negative intercept and negative-zero handling, invalid input, declarations, preview calculations, and preset application.

### Validation results

- Full Vitest suite with Node 24: 7 files passed, 130 tests passed.
- Astro check: 36 files checked with 0 errors, warnings, or hints.
- Static production build: succeeded with 13 pages, including the CSS Clamp Generator route.
- Browser verification covered the default known calculation; px/rem and a 20px root size; 2, 3, and 4 decimal precision; all use-case declarations and previews; all four presets; below/minimum/midpoint/maximum/above preview widths; equal and reversed viewport errors; swap; both clipboard actions; Load example; reset; and a 390x844 mobile viewport without horizontal overflow.
- Browser checks confirmed the Ready homepage and directory cards, `07 live` count, `/MyzticTools/` canonical/asset paths, and no console warnings or errors.
- No lint or formatting command is configured in `package.json`; `git diff --check` passed.

## 2026-07-19 - Markdown Table Generator

### Implementation

- Added the browser-only Markdown Table Generator at `/tools/markdown-table-generator/`, preserving the `/MyzticTools/` GitHub Pages base path.
- Added reusable TypeScript table generation, escaping, CSV/TSV import, normalization, limits, and row/column operations in `src/lib/markdownTable.ts`.
- Added an accessible spreadsheet-like editor, explicit selection indicators, per-column alignment, live GFM output, text-only rendered preview, copy, download, compact output, import, example, and clear controls.
- Promoted `MD_06` to Ready on the homepage and tools directory, removed it from upcoming tools, and updated counts, footer navigation, sitemap, privacy copy, cross-links, metadata, structured data, and README.
- Table and imported text remains only in browser memory; no backend, API, upload, analytics, tracking, or persistence was added.

### Tests added

`tests/markdownTable.test.ts` covers basic, one-column, empty-cell, aligned, mixed-alignment, escaped, multiline, Unicode, HTML-as-text, CSV, TSV, CRLF, normalized, malformed, reordered, and limit-bound table cases.

### Validation results

- Full Vitest suite with Node 24: 6 files passed, 99 tests passed.
- Astro check: 33 files checked with 0 errors, warnings, or hints.
- Static production build: succeeded with 12 pages, including the Markdown Table Generator route.
- Browser verification covered cell and heading edits; special characters; safe HTML-as-text preview; row and column add, remove, duplicate, and reorder actions; all alignments; live and compact Markdown; CSV, quoted CSV, TSV, uneven rows, and malformed CSV; copy; Select All; Clear; disabled minimum actions; and a 390x844 mobile viewport with only the table editor scrolling horizontally.
- The Download action reported `Downloaded markdown-table.md.`; the browser automation surface did not expose the download event, so opening the downloaded file remains a one-step manual verification.
- Browser checks confirmed the Ready homepage and directory cards, `06 live` count, `/MyzticTools/` canonical/asset paths, and no console warnings or errors.
- No lint or formatting command is configured in `package.json`; `git diff --check` passed.

## 2026-07-19 - Unix Timestamp Converter

### Implementation

- Added the browser-only Unix Timestamp Converter at `/tools/unix-timestamp-converter/`, preserving the `/MyzticTools/` GitHub Pages base path.
- Added reusable TypeScript logic in `src/lib/timestamp.ts` for strict integer parsing, seconds/milliseconds detection and overrides, supported-date-range validation, Local/UTC date interpretation, ISO output, relative time, and injected current-time values.
- Added two responsive conversion modes, explicit time-zone guidance, accessible error/status feedback, Use Current Time, Clear, copy, and cross-mode transfer actions.
- Added a pausable current Unix time display that updates no more than once per second and starts paused when `prefers-reduced-motion` is enabled.
- Promoted `TIME_05` to Ready on the homepage and tools directory, removed it from upcoming tools, and updated the footer, sitemap, privacy copy, related links, metadata, structured data, README, and tool counts.
- Timestamp and date input remains only in page memory; no API, upload, tracking, server conversion, or storage was added.

### Tests added

`tests/timestamp.test.ts` covers epoch zero, deterministic second/millisecond conversions, auto-detection, explicit overrides, negative timestamps, known UTC and ISO values, Local and UTC date interpretation, invalid and impossible input, relative-time boundaries and pluralization, and an injected current time.

### Validation results

- Full Vitest suite with Node 24: 5 files passed, 78 tests passed.
- Astro check: 30 files checked with 0 errors, warnings, or hints.
- Static production build: succeeded with 11 pages, including the Unix Timestamp Converter route.
- Browser verification: confirmed epoch, known seconds and milliseconds, auto-detection, explicit override, negative, malformed, decimal, and out-of-range cases; UTC date conversion and transfer; Use Current Time; copy; live-clock pause/resume; and a 390x844 mobile viewport without horizontal overflow.
- Browser checks confirmed the Ready cards, `05 live` tool count, and CSS/script paths under `/MyzticTools/`; no browser console errors or warnings remained.
- No lint or formatting command is configured in `package.json`; staged and unstaged `git diff --check` both passed.

### Manual browser checklist

1. Convert `0`, `1704067200`, and `1704067200000`.
2. Test auto-detection, explicit unit overrides, a negative value, malformed input, decimals, and an out-of-range value.
3. Convert a date under both Local and UTC interpretation and transfer it between modes.
4. Test Use Current Time, live-clock pause/resume, copy controls, and clipboard failure handling.
5. Check desktop, mobile, and reduced-motion behavior and confirm assets load under `/MyzticTools/`.

## 2026-07-18 — UUID Generator

### Implementation

- Added the browser-only UUID Generator at `/tools/uuid-generator/`, preserving the `/MyzticTools/` GitHub Pages base path.
- Added reusable TypeScript logic in `src/lib/uuid.ts` for UUID v4 generation, secure fallback generation, quantity normalization, batch generation, and display formatting.
- Used `crypto.randomUUID()` when available and a `crypto.getRandomValues()` fallback with explicit UUID v4 version and RFC variant bits. No `Math.random()` is used.
- Added quantity validation and clamping from 1–100, lowercase/uppercase and include/remove-hyphen controls, Generate, Regenerate, Copy All, individual copy, and Clear actions.
- Added explicit labels, visible keyboard focus, disabled states, singular/plural messages, a polite live status region, graceful clipboard and secure-crypto failure feedback, and a responsive output list.
- Promoted `ID_04` to Ready on the homepage and tool directory, removed it from upcoming tools, and updated the footer, sitemap, privacy copy, related links, metadata, structured data, and README.
- Generated UUIDs remain only in page memory and are never transmitted, stored, logged, or tracked.

### Tests added

`tests/uuid.test.ts` covers standard UUID v4 format, version nibble, variant bits, quantity boundaries, invalid and fractional quantities, uppercase formatting, hyphen removal, uniqueness across a 100-item batch, native `randomUUID()` selection, and deterministic fallback generation.

### Validation results

- Full Vitest suite with Node 24: 4 files passed, 66 tests passed.
- Astro check: 27 files checked with 0 errors, warnings, or hints.
- Static production build: succeeded with 10 pages, including the UUID Generator route.
- Browser verification: generated 1 and 100 UUIDs, confirmed UUID v4 format and a duplicate-free 100-item batch, tested uppercase/no-hyphen formatting, Copy All, individual copy, invalid quantity clamping, and a 390×844 mobile viewport without horizontal overflow.
- Source and generated-output scans confirmed the `/MyzticTools/` base path and found no UUID generation using `Math.random()`, network requests, tracking, storage, or logging.
- No lint or formatting command is configured in `package.json`; `git diff --check` passed.

### Manual browser checklist

1. Generate 1 UUID and confirm standard UUID v4 format.
2. Generate 100 UUIDs and confirm the count and list.
3. Switch between lowercase and uppercase and include/remove hyphens.
4. Test Copy All and one individual Copy action.
5. Test 0, 101, fractional, empty, and nonnumeric quantities.
6. Check the toolbar, controls, and output at mobile width.

## 2026-07-18 — Base64 Encoder & Decoder

### Implementation

- Added the working tool page at `/tools/base64-encoder-decoder/`, compatible with the `/MyzticTools/` GitHub Pages base path.
- Added `src/lib/base64.ts` with separate, unit-testable UTF-8 encoding and decoding logic.
- Used `TextEncoder` and fatal `TextDecoder` validation around browser-native Base64 conversion so Unicode, emoji, multiline text, JSON, URLs, and symbols round-trip safely.
- Accepted standard padded Base64, reasonable missing padding, and harmless whitespace or line breaks while rejecting invalid alphabet, structure, and UTF-8 bytes.
- Added encode, decode, copy, clear, example, character counts, accessible live statuses, empty-input guidance, padding guidance, and the existing inactive ad placeholder pattern.
- Added original guide, error, security, and FAQ content; clarified that Base64 is encoding rather than encryption.
- Added unique canonical, Open Graph, Twitter/X, and accurate `WebApplication` metadata through the existing shared layout.
- Marked Base64 available on the home page and tools index; updated the footer, sitemap, privacy wording, and related-tool links. Remaining future tools stay marked “Coming soon.”
- Added no fetch calls, form submissions, persistence, analytics, ad scripts, backend, database, account system, or external API.

### Tests added

`tests/base64.test.ts` covers the required `hello` value, Myztic Tools, Unicode, emoji, multiline text, JSON, URLs, symbols, empty input, padded input, unpadded input, whitespace/newlines, invalid Base64, invalid UTF-8, and round trips.

### Validation results

- Focused Base64 tests with bundled Node 24: 1 file passed, 20 tests passed.
- Full Vitest suite with bundled Node 24: 2 files passed, 37 tests passed, including all existing JSON tests.
- Astro check: 21 files checked with 0 errors, 0 warnings, and 0 hints.
- Static production build: succeeded with 8 pages, including the new Base64 route.
- Generated-output review confirmed the canonical URL and internal links retain the `/MyzticTools/` project base path.
- Source and generated-client scans found no fetch, beacon, analytics, advertising-network, or form submission code connected to tool input.
- The machine-default Node 19 runtime was skipped after it proved incompatible with the repository’s Node 24 toolchain; final checks use the bundled Node 24 runtime that matches CI.
- Manual browser interaction and responsive visual review are left to the checklist below.

### Manual browser checklist

1. Open `/tools/base64-encoder-decoder/`.
2. Encode `hello` and confirm output is `aGVsbG8=`.
3. Decode `aGVsbG8=` and confirm output is `hello`.
4. Encode and decode emoji text like `hello 👋`.
5. Try invalid input like `not base64!!` and confirm a clear error appears.
6. Use Copy output.
7. Use Load example.
8. Use Clear.
9. Check the page on mobile width.
10. Click links to JSON Formatter and Tools index.

### Assumptions

- Standard Base64 is in scope; Base64URL input using `-` and `_` remains intentionally unsupported and is identified in the page FAQ.
- Empty input is treated as a clear, non-crashing validation state rather than encoding an empty string to another empty string.
- GitHub Pages now uses `/MyzticTools/`, matching the recreated repository name and deployed canonical URL.

## 2026-07-18 — Initial production release

### Architecture decisions

- Selected Astro static output with TypeScript so the entire site can be published as files on GitHub Pages.
- Configured the canonical origin as `https://myzticdev.github.io` and the project base as `/MyzticTools` with trailing slashes, matching GitHub's canonical repository capitalization.
- Added one `withBase()` path helper and used it for internal navigation and public assets to avoid repository-subpath regressions.
- Kept the JSON parser/serializer logic in `src/lib/json.ts`, separate from DOM code and fully unit testable.
- Used only browser-native APIs for JSON parsing, serialization, clipboard access, and downloads.
- Added no frontend framework, analytics, advertising SDK, telemetry, form service, storage, database, or production API.
- Reserved ad space with a reusable inactive component to avoid future layout shift without implying that ads are active.
- Used accurate `WebApplication` structured data only on the working JSON tool. FAQ content is not marked up as FAQ structured data.
- Generated a project-specific social preview matching the finished ink-and-mint visual system.

### Files created

- Project configuration: `package.json`, `package-lock.json`, `tsconfig.json`, `astro.config.mjs`, `.gitignore`
- Deployment: `.github/workflows/deploy.yml`
- Shared UI: `BaseLayout.astro`, `Header.astro`, `Footer.astro`, `ToolCard.astro`, `AdPlaceholder.astro`
- Logic: `src/lib/json.ts`, `src/lib/paths.ts`
- Pages: home, all tools, JSON formatter, about, privacy, contact, and 404
- Public assets: favicon, social preview, manifest, sitemap, and robots file
- Tests: `tests/json.test.ts`
- Documentation: `README.md`, `DEVELOPMENT_LOG.md`

### Deployment configuration

- Pushes to `main` and manual dispatches trigger the workflow.
- Build job has read-only repository permission.
- Deploy job alone receives `pages: write` and `id-token: write`.
- Workflow runs locked installation, tests, Astro checking/build, artifact upload, and Pages deployment.
- Pages concurrency group cancels outdated in-progress deployment runs.
- Current official major versions were verified against GitHub and Astro documentation before implementation.

### Tests added

Vitest covers empty input, objects, arrays, deep nesting, numbers, booleans, null, escaped strings, Unicode, invalid commas, unquoted keys, missing closing brackets, minification, two-space pretty printing, value preservation, and a 20,000-item practical large input.

### Local validation results

- Dependency audit: 303 packages audited, 0 vulnerabilities.
- Test suite: 1 file passed, 15 tests passed.
- Astro check: 0 errors.
- Production build: 7 static pages generated successfully.
- Final build, generated-output inspection, subpath scan, workflow syntax check, and privacy/network scan are recorded in the release commit verification.

### Assumptions

- The GitHub username is `myzticdev`, while the visible developer identity is `myztic_dev` as requested.
- The live Pages URL is `https://myzticdev.github.io/MyzticTools/`. GitHub Pages paths are case-sensitive.
- GitHub profile is the initial contact method because no public email address was provided.
- No custom domain is configured for the initial release.
- GitHub Pages may still require the repository source to be set to GitHub Actions once in the repository settings.

### Future tasks

- Add the Base64 Encoder & Decoder as the next tool, using the same isolated-logic and unit-test pattern.
- Consider a PNG maskable app icon if installable PWA behavior becomes a product priority.
- Revisit the privacy policy before adding advertising, analytics, persistence, external processing, or a contact service.
- Add a custom domain only after updating all canonical, sitemap, manifest, and structured-data URLs.
- Monitor dependency and GitHub Action major-version updates.

### Deployment verification

- Initial workflow run `29630918086` completed successfully.
- After the repository was recreated as `MyzticTools`, all production asset and canonical paths were updated to `/MyzticTools/`.
- The initially requested lowercase path returned 404, so base-path, canonical, sitemap, robots, manifest, structured-data, and documentation URLs were corrected before the final deployment.
- Corrected workflow run `29631079123` completed successfully: both build and deploy jobs passed, including locked installation, tests, Astro build, artifact upload, and Pages deployment.
- Live verification returned HTTP 200 for all seven pages, sitemap, robots file, manifest, favicon, social image, and referenced base-path assets.
- The repository already has GitHub Actions enabled as its Pages publishing source; no manual setting change remains.
# URL Encoder & Decoder

- Added a browser-only URL component encoder and decoder at `/tools/url-encoder-decoder/`.
- Encoding uses `encodeURIComponent()` with strict RFC 3986 punctuation escaping, including `%20` for spaces and `%21` for exclamation marks.
- Decoding uses `decodeURIComponent()` and reports malformed percent encoding without crashing.
- Added copy, clear, and input/output swap controls, visible examples, privacy guidance, responsive styles, and accessible labels/status messaging.
- Added focused Vitest coverage for Unicode, emoji, reserved characters, plus signs, empty input, malformed sequences, and round trips.
- Promoted the URL tool to Ready on the homepage and full tools directory, and added it to the sitemap.
