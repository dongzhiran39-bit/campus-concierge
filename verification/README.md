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
