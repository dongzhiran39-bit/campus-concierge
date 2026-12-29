# Verification — 2026-12-29

## Official checker

The official checker documents OpenRouter support: set `CONFORMANCE_OPENROUTER_API_KEY` and configure the site's manifest for `https://openrouter.ai/api/v1`. Its separate key preflight, however, is hard-coded to the paid model `google/gemma-4-31b-it` (`conformance/key_vault.mjs`). Checker revision `c1083748806d7c1d84fea06e85142630c39f73cb` has no documented option to change that preflight model.

Two runs were made against each local site:

- **Live run:** a temporary copy of the checker changed only that preflight model to `nvidia/nemotron-3.5-lightning:free`. Both sites returned **PASS**, and each page's real request was answered by that free model with HTTP 200.
- **Unmodified checker:** both sites returned **PASS** without a key. This run skips the real model request, as documented.

The test machine's DNS returned synthetic 198.18.0.0/15 addresses, which the checker refuses. Both saved runs resolved only `openrouter.ai` through public DNS-over-HTTPS and connected to its actual public address. The checker's address restrictions and TLS verification remained enabled. Judges on a normal network do not need this adjustment.

## Live cross-site test

A fresh headless Chrome browser entered a test key through each site's normal settings UI and sent one question from each site. Both directions showed a consent card, read the partner's public files, called the partner's shared read action, and displayed a grounded answer. All eight model requests used `nvidia/nemotron-3.5-lightning:free` and returned HTTP 200 at zero cost. See [live-cross-site.json](live-cross-site.json).

Earlier attempts encountered temporary upstream rate limits on free models. Fallback between free models was verified separately with a simulated 429 response.

After the checker runs, only the wording of setup guidance and the rendering of links inside emphasized chat replies changed. Application tests were rerun afterwards.

## Other checks

- 76 application and deployment tests passed.
- Both generated networks were current.
- Both partner checks passed.
- Both GitHub Pages and separate-origin production bundles built successfully.
- Both vendored runtime directories matched the official runtime.

## Netlify production deployment — 2026-12-29

- Campus Concierge: https://harborview-campus-concierge-2027.netlify.app/
- Campus Events Board: https://harborview-campus-events-2027.netlify.app/
- Site IDs: [netlify-deployment.json](netlify-deployment.json)

Both sites use the Free plan and manual static deployments. Production is public; preview deployments remain private. Visitors supply their own model key, so no server functions or deployment environment variables are used.

All six public discovery/network files on each site returned JSON with public CORS. Both partner checks and both worker CSP and bridge framing checks passed. Fresh browsers loaded both sites at desktop and mobile widths without page errors or model requests before a key was entered.

The initial production bundles had a syntax error in the generated bridge modules, which broke cross-site calls. The deployment builder now preserves quoted and unquoted callerOrigins properties, and the hosting tests load both generated bridge modules. Application and deployment tests: 76/76 passed after the fix.

After redeployment, real free-model conversations succeeded in both directions: [netlify-cross-site.json](netlify-cross-site.json). Both public sites passed the unmodified official checker without a key and the free-model variant of the checker with a real response. The same public DNS-over-HTTPS adjustment described above was also used for the two Netlify hostnames because the test machine's DNS returns synthetic addresses. Checker address restrictions and TLS verification remained enabled. P4 retains the existing warning about reversible remove actions.
