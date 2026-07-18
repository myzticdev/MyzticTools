# Development log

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
