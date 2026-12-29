# Hosting and final verification

**Review all public content with Jerry before publishing or deploying it.** No hosting account, repository push, deployment, registration or secret is created by these scripts. Keep both reviewed sites publicly reachable on a free plan at least **2027-01-11 through 2027-01-18 inclusive**. Publish ahead of January 11, leave them up after January 18, and check both URLs daily during judging. Do not enable a trial that later requires payment or remove the projects during that window. Provider inference quotas are separate from static hosting.

Current Netlify Free deployment: [Campus Concierge](https://harborview-campus-concierge-2027.netlify.app/) and [Campus Events Board](https://harborview-campus-events-2027.netlify.app/). Site IDs are recorded in [verification/netlify-deployment.json](verification/netlify-deployment.json). Netlify may create new projects as private; production must be made public after approval. Preview deployments can remain private.

## Build reproducibly

Use Node.js 22+ and the official spec checkout at `../spec-agentic-web`. CI pins the builder to `c1083748806d7c1d84fea06e85142630c39f73cb` from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web). For matching output, use a checkout at that revision; `--spec-root PATH` (or `CAMPUS_SPEC_ROOT`) selects another reviewed checkout. There is no install step, provider connection or deployment in a build.

```sh
node scripts/build_deploy.mjs --target github-pages
node scripts/build_deploy.mjs --target separate \
  --campus-url https://YOUR-CAMPUS.netlify.app/ \
  --events-url https://YOUR-EVENTS.netlify.app/
```

Replace both `YOUR-…` values with the final names Jerry selects. Cloudflare `*.pages.dev` URLs work in the same command. Separate hosting requires distinct HTTPS origins. For subpath sites, include the full trailing-slash base path; `_headers` paths are prefixed accordingly. The GitHub Pages variant accepts URL overrides only when Events is exactly `events/` below the campus base.

| Output | Publish roots | Intended URLs |
| --- | --- | --- |
| `dist/github-pages/` | One artifact containing Concierge at the root and Events under `events/` | `https://dongzhiran39-bit.github.io/campus-concierge/` and `https://dongzhiran39-bit.github.io/campus-concierge/events/` |
| `dist/separate/site/`, `dist/separate/events/` | Two independent projects | The two HTTPS base URLs supplied to the builder |

Each target is rebuilt from local source, so rebuilds never change local `[::1]:8090/8091` addresses. The script copies the runtime unchanged, rewrites application links, source citations, partner URLs, labels and exact bridge caller origins, then runs the official builder against the production copies. It adjusts partner tool names for subpaths, regenerates discovery and bridge files, excludes tests and source HOCON, includes `.nojekyll`, licenses and every `.well-known` file, and rejects remaining loopback addresses in published application files. Loopback handling inside the unchanged vendored runtime is deliberately exempt. Output folders are generated and ignored by Git.

Run the full tests before reviewing the artifact:

```sh
node --test 'site/tests/*.test.mjs' 'events/tests/*.test.mjs' 'scripts/tests/*.test.mjs'
```

**Tests rebuild both dist variants using example separate-origin URLs. Rebuild with the final URLs after testing and before uploading.** Inspect the two output manifests, networks, bridge modules, discovery documents, links and `_headers`; make sure the final partner URLs appear everywhere. No key belongs in an output file, workflow, repository setting or deployment environment variable.

## Recommended: two separate free static sites

Use two independently named Netlify projects on the Free plan (or two Cloudflare Pages projects). Different origins preserve the runtime's partner-consent card and isolate browser key storage. A caller's browser still uses its own provider/key when it runs a partner network; no key is posted to the partner's static server. Local loopback cookies are not a production isolation model.

After Jerry approves the code and intended URLs:

1. In Netlify, choose **Add new project → Deploy manually**. Use the intended, available project names to determine the final two `*.netlify.app` URLs. If initial uploads receive generated names, rename the projects to the approved names, then rebuild and upload both bundles again before sharing any URL.
2. Build with those final HTTPS URLs. Upload the **contents of `dist/separate/site/`** to the campus project and **`dist/separate/events/`** to the events project. Keep hidden `.well-known/` and `.nojekyll` entries. Upload prebuilt output, not this repository; no dependency installation or build command is required.
3. Use manual deploys so a later push cannot silently publish. Select the Free plan, keep both production deployments active, and record both URLs for the judging period.
4. Verify headers and both partner directions below. A passing local build is not a public deployment check.

Netlify documents [manual deploys](https://docs.netlify.com/deploy/create-deploys/) and [`_headers` support](https://docs.netlify.com/manage/routing/headers/). The bundled rules add `Access-Control-Allow-Origin: *` to the six public discovery/network resources and set the sandbox worker's restrictive CSP. They do not deny framing of `/bridge/`. Do not add `X-Frame-Options` or a restrictive `frame-ancestors` rule to the bridge.

## Netlify CLI commands

Netlify CLI reads NETLIFY_AUTH_TOKEN from the environment. Do not put the token in files or command history.
Use the Free plan and do not connect automatic Git deployments.
The names below are suggestions only; use the actual URLs returned by Netlify.

```sh
cd campus-concierge

# Create two empty sites without linking either to this repository.
npx --yes netlify-cli sites:create --name harborview-campus-concierge-2027 --disable-linking
npx --yes netlify-cli sites:create --name harborview-campus-events-2027 --disable-linking

# Record the actual site IDs and primary URLs.
CAMPUS_SITE_ID='ACTUAL_CAMPUS_SITE_ID'
EVENTS_SITE_ID='ACTUAL_EVENTS_SITE_ID'
CAMPUS_URL='https://ACTUAL-CAMPUS-NAME.netlify.app/'
EVENTS_URL='https://ACTUAL-EVENTS-NAME.netlify.app/'

# Tests overwrite dist output with example URLs, so always build afterwards.
node --test 'site/tests/*.test.mjs' 'events/tests/*.test.mjs' 'scripts/tests/*.test.mjs'
node scripts/build_deploy.mjs --target separate --campus-url "$CAMPUS_URL" --events-url "$EVENTS_URL"

npx --yes netlify-cli deploy --prod --no-build --dir=dist/separate/site --site "$CAMPUS_SITE_ID"
npx --yes netlify-cli deploy --prod --no-build --dir=dist/separate/events --site "$EVENTS_SITE_ID"
```

If either site URL changes, rerun the separate build with both actual URLs and redeploy both sites.
Then update DEVPOST.md placeholders, run the public verification in HOSTING.md, and keep both sites online through judging.

For Cloudflare Pages, choose a **Direct Upload** project and upload each corresponding prebuilt folder using its dashboard. Use the approved `https://NAME.pages.dev/` addresses in the build first. The same `_headers` files apply to static Pages responses; do not add Functions or a worker. See [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/), [custom headers](https://developers.cloudflare.com/pages/configuration/headers/) and [Free-plan limits](https://developers.cloudflare.com/pages/platform/limits/). Confirm the chosen free account's current allowances before publishing; these bundles need only static files, with no paid services.

## GitHub Pages fallback: Jerry's repository

This variant uses `dongzhiran39-bit/campus-concierge` and one Pages artifact built at `dist/github-pages/`. The public repository does not include a GitHub Actions workflow; use the recommended Netlify deployment above, or configure a manual Pages deployment separately after Jerry approves it.

**Tradeoff:** GitHub Pages supplies public CORS (verified for this project), but both paths share `https://dongzhiran39-bit.github.io`. The runtime skips same-origin partner consent, and browser key storage is shared with that origin. Bridge caller allowlists also operate on origins, not paths. GitHub Pages does not apply Netlify/Cloudflare `_headers`, so this variant cannot set the worker's custom response CSP through that file. The `_headers` files are included for portability, not as a claim that GitHub applies them. Use separate origins for the recommended judging demonstration of consent and key isolation.

## Verify before sharing

First review source locally with the included server:

```sh
node scripts/serve_local.mjs
```

This serves `site/` on `http://[::1]:8090/` and `events/` on `http://[::1]:8091/`, with CORS, MIME and sandbox worker CSP headers. No spec clone is required for serving. Ctrl+C stops both. `node scripts/serve_local.mjs dist/separate` can inspect the production files on the same ports, but their embedded partner links intentionally target the configured public URLs; use source for an entirely local two-way demonstration.

For public checks, replace these two example values with the reviewed URLs:

```sh
CAMPUS_URL='https://YOUR-CAMPUS.netlify.app'
EVENTS_URL='https://YOUR-EVENTS.netlify.app'
curl -fsSI "$CAMPUS_URL/agent-manifest.json"
curl -fsSI "$EVENTS_URL/agent-manifest.json"
curl -fsSI "$CAMPUS_URL/runtime/sandbox-worker.js"
curl -fsSI "$EVENTS_URL/runtime/sandbox-worker.js"
curl -fsSI "$CAMPUS_URL/bridge/action-bridge.html"
node ../spec-agentic-web/skills/agentify-website/scripts/check_partner.mjs "$EVENTS_URL/campus_events" --origin "$CAMPUS_URL"
node ../spec-agentic-web/skills/agentify-website/scripts/check_partner.mjs "$CAMPUS_URL/campus_concierge" --origin "$EVENTS_URL"
```

For GitHub Pages use `CAMPUS_URL='https://dongzhiran39-bit.github.io/campus-concierge'`, `EVENTS_URL='https://dongzhiran39-bit.github.io/campus-concierge/events'`, and pass `--origin 'https://dongzhiran39-bit.github.io'` to both partner checks. An origin never includes a subpath.

Check these public files on **both** sites: `agent-manifest.json`, the site's `*.network.json`, `links.json`, `agent-mcp.json`, `.well-known/nsdeploy.json` and `.well-known/nsdeploy-agent.json`. Require HTTP 200, JSON content type and public CORS. On separate-origin hosts also require this worker response header:

```text
Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

The bridge must load in an iframe without `X-Frame-Options` or restrictive framing CSP. Check JavaScript MIME types, mobile width, keyboard focus and both calendar downloads. In a clean browser, verify that no model request happens without a visitor key and that provider/model settings can be changed to Otari or another browser-compatible provider. Decline one partner request and confirm that no partner request is sent. Then approve a new request in both directions, inspect citations, and verify that visitor selections never appear in bridge data. Only the provider router receives the key.

Scripted local checks do not need a real key:

```sh
node ../spec-agentic-web/conformance/check_site.mjs 'http://[::1]:8090/' --local-site --scripted-only
node ../spec-agentic-web/conformance/check_site.mjs 'http://[::1]:8091/' --local-site --scripted-only
```

The unmodified checker tests an OpenRouter key with a paid model before the page's real request and stops if that preflight has no credit. See [verification](verification/README.md).

For the final live checks, Jerry should set `CONFORMANCE_OPENROUTER_API_KEY` **only in his outside-shell environment**, without saving it in a file or command history. Then run:

```sh
node ../spec-agentic-web/conformance/check_site.mjs "$CAMPUS_URL/"
node ../spec-agentic-web/conformance/check_site.mjs "$EVENTS_URL/"
```

Do not pass `--scripted-only` for judging. Do not run a live check from CI or add a key to Actions. Record the actual results in the live results section of README, and capture `screenshots/live-concierge-to-events.png` and `screenshots/live-events-to-concierge.png` without exposing settings or keys. Refresh the three page screenshots after this UI change.

P4 investigation: the scripted checker samples required arguments from recent read results. Previously its starter was CS201, which requires an unchecked prerequisite; a later remove can leave an empty draft. The public catalog and schema examples now start with prerequisite-free ART110. An offline test uses the official sampler to reach the real confirmation details from a fresh draft. Empty, stale, conflicting and prerequisite-incomplete drafts still fail, and execution repeats validation. This improves the setup path without making an invalid lock confirmable. Full browser P4 must still be verified outside this sandbox. The optional `remove_*` name warning remains intentional: these are reversible draft/favorite edits, not destructive enrollment operations.

No live-model result or new browser screenshot is claimed by this preparation. Keep the deployment online through the full judging window once Jerry approves publishing.
