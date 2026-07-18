# Development log

## 2026-07-18 — Initial production release

### Architecture decisions

- Selected Astro static output with TypeScript so the entire site can be published as files on GitHub Pages.
- Configured the canonical origin as `https://myzticdev.github.io` and the project base as `/MyztictTools` with trailing slashes, matching GitHub's canonical repository capitalization.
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
- The live Pages URL is `https://myzticdev.github.io/MyztictTools/`. The originally supplied lowercase path returns 404 because GitHub Pages paths are case-sensitive.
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
- Live probing confirmed GitHub's canonical repository name and Pages path use `MyztictTools` with a capital `T` in “Tools”.
- The initially requested lowercase path returned 404, so base-path, canonical, sitemap, robots, manifest, structured-data, and documentation URLs were corrected before the final deployment.
- Corrected workflow run `29631079123` completed successfully: both build and deploy jobs passed, including locked installation, tests, Astro build, artifact upload, and Pages deployment.
- Live verification returned HTTP 200 for all seven pages, sitemap, robots file, manifest, favicon, social image, and referenced base-path assets.
- The repository already has GitHub Actions enabled as its Pages publishing source; no manual setting change remains.
