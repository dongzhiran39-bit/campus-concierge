# Judging preparation — 2026-12-29

## Changes

- Both authored manifests now use `https://openrouter.ai/api/v1` for `llm_router.base_url` and `byok_router`; both networks default to `google/gemma-4-31b-it:free`. No per-agent model overrides, publisher-funded inference or keys were added. The unchanged runtime still supports other providers through its settings.
- Rebuilt both local networks, discovery documents and bridge hosts with the official builder; freshness checks pass. Both source runtime trees remain byte-identical to the supplied runtime.
- Added the public `get_first_week_context` read to the local Concierge and its exact-origin bridge. One read supplies a day's catalog meetings, event-window overlaps, dietary menus, key dates, arrival guides and a source citation. It shares no visitor state and makes no model or partner request itself. Event searches/state and campus reads also identify their owning source.
- Added `.ics` export for each public event and a draft plan's explicitly labeled sample teaching week (January 25–29, 2027). Exports escape text, fold UTF-8 lines, use CRLF and floating campus local times, omit asynchronous classes, and do not register, enroll or lock anything. State intentionally resets on reload; an export provides a portable copy without retaining simulation state.
- Moved each assistant ahead of its catalog; added clear BYOK setup, prompt buttons that only fill/focus the input, public-network/privacy explanations and manifest links. Added mobile wrapping, reduced-motion support and a stable, non-shrinking filter-count layout to avoid the floating pill overlap.
- Investigated P4 in the official scripted checker and `tool_arguments.mjs`. Its argument harvesting can select CS201, which needs a self-declared prerequisite, and a subsequent remove leaves an empty draft. The public catalog and schema examples now start with prerequisite-free ART110. An offline test uses the official sampler to reach the real confirmation details. Confirmation, stale-version checks, nonempty/conflict/credit/prerequisite validation and execution-time validation remain intact. The reversible `remove_*` name warning remains intentionally unchanged. Full browser P4 remains to be checked outside the sandbox.
- Added `scripts/build_deploy.mjs`: produces `dist/github-pages/` for Jerry's two paths or `dist/separate/{site,events}/` for configurable distinct HTTPS origins. Rewrites all application peer addresses and source links, fixes origin-only bridge permissions and subpath tool names, prefixes header rules, calls the official builder unchanged, omits source HOCON/tests, includes licenses, `.nojekyll` and `.well-known`, and rejects remaining application loopback addresses. Local source addresses stay unchanged.
- The public version omits the optional GitHub Pages workflow and uses manual Netlify deployments. Tests intentionally use example separate-site URLs; rebuild with real approved URLs before uploading.
- Added the dependency-free dual static server at the existing ports, with CORS, module/JSON MIME types, worker CSP, safe path resolution, HEAD and OPTIONS. Its request handler is independently testable without listening ports.
- Rewrote README in English, including the requested screenshot references, network diagram, BYOK and two-way examples, concise tests and one live-results placeholder. Added HOSTING.md with manual deployment/verification instructions and the January 11–18 availability requirement. Added an MIT application license; vendored runtime licenses are intact. Updated the default-provider line in DESIGN.md.
- HANDOFF.md, DEVPOST.md and VIDEO_SCRIPT.md were not edited. No access to `/workspace/ai-team`, parent `.env` or API keys; no commit, push, deployment, registration or package installation.

## Verification

| Check | Result |
| --- | --- |
| Concierge integration tests | 19 passed, direct execution |
| Events integration tests | 19 passed, direct execution |
| Concierge domain tests | 7 passed |
| Events domain tests | 6 passed |
| Judging / calendar / provider tests | 4 passed |
| Production build / static-handler tests | 4 passed, both variants built with the official builder |
| Official conformance sampler setup regression | 1 passed |
| Total repository assertions | **60 passed**, direct execution of all seven test files |
| Official HOCON / kernel / runner-toolbox assertions | 20 passed (2 + 8 + 10) |
| Both local official builds and `--check` | Passed, generated files current |
| Runtime comparisons | Both source trees match the supplied runtime; production tests compare every copied runtime file |
| Production loopback/origin/subpath/header/exclusion checks | Passed for both variants |
| Official builder's own subprocess regression suite | 4/43 passed; 39 assertions cannot observe subprocess execution/output in this sandbox. Outside rerun required; not claimed passing |
| Full browser/live model conformance and refreshed screenshots | Pending Jerry's outside run; no key or live model call used |

The sandbox reports `spawnSync` results with `status: 0`, empty output **and `error.code: EPERM`**. Consequently a file-level `node --test` summary is insufficient here; every repository test file was also run directly to verify actual assertions. The production script executes the official builder's unmodified CLI entry point in-process and preserves/checks its exit status; the production tests do the same. This avoids accepting a false successful subprocess status and verifies actual generated subpath network instructions.

Listening sockets are also denied (`listen EPERM`). Escalation attempts for the socket-based test and the upstream subprocess regression suite were rejected with `approval request failed`. Server response behavior is verified through its real request handler without opening a port. Browser layout, partner cards, real provider behavior, public headers and actual uptime still require the documented outside checks. Current screenshots are retained as earlier captures, and the two requested live-conversation images remain pending.

Evidence from direct repository tests is in `.hack/site_integration.txt`, `events_integration.txt`, `site_actions.txt`, `events_actions.txt`, `judging_tests.txt`, `conformance_setup.txt` and `hosting_tests.txt` (ignored local logs). No upstream conformance result was overwritten or presented as a new live result.


## Live free-model reliability follow-up — 2026-12-29

- Set both authored network defaults to `nvidia/nemotron-3.5-lightning:free`; rebuilt both local networks with the official builder. This supersedes the earlier Gemma default above. Updated DESIGN.md to match.
- Added identical site-owned `free-models.js` hooks to both pages, synchronously before module/runtime startup. Only exact POST requests to OpenRouter's chat completions endpoint with a requested `:free` model qualify. Retry only HTTP 429/404/502/503/504, with at most two fallback attempts among Nemotron, Particle and Gemma, never repeating a model. Non-free requests, other endpoints/providers, network errors and other HTTP statuses retain their behavior.
- Fallback candidates must appear in a public `/api/v1/models` response with a nonempty pricing object and every price explicitly numeric zero. Cache verified models for 60 seconds; fail closed on missing/invalid pricing or catalog errors. Catalog fetches omit credentials and never forward chat headers or bodies. Preserve chat headers, options, abort signal and every payload field except the fallback model; no key access, logging or persistence was added.
- Remember a successful fallback in page memory for 90 seconds, rechecking catalog eligibility when its cache expires; later caller and partner requests use the same page fetch wrapper. Stop retries on abort. Show a small live status naming the fallback model.
- Chose the explicitly requested visible-button alternative to racing runtime key-detection code. Both setup panels now explain that key paste may fill Gemma and offer **Use recommended free model** to fill only `#ns-model`, emit its input event, and ask the visitor to select **Save and start**. It never reads or changes a key, auto-submits, or automatically replaces a visitor's model choice. Existing runtime save/start and official-checker selectors remain intact; a checker that saves Gemma can still use the wrapper's verified free fallback.
- Disclosed fallback scope, price checks, short-lived reuse and differing free-provider data policies in both setup panels and README. Added precise calendar grounding (January 27 falls in the first teaching week starting January 25), concise requests/replies and reuse of existing tool results to both assistants' instructions.
- Production copy already includes authored files recursively. Added explicit hosting assertions that both deployment variants contain the identical early hook, load it before the assistant, and default to Nemotron. Rebuilt GitHub Pages and separate-origin bundles; separate-site URLs remain test examples for review, not publishable final addresses.
- HOSTING.md now contains future, approval-gated commands to run `../../tools/prepush.sh .` successfully before creating the public `dongzhiran39-bit/campus-concierge` repository using `gh repo create ... --public --source=. --remote=origin`, without a push. Removed duplicate placeholder references; only README's actual live-results section retains the token.

### Follow-up verification

- **76 assertions passed** by direct execution of all eight repository test files, including 16 new free-model-hook tests. Also ran the file-level `node --test` suite successfully; direct results avoid the previously observed subprocess-reporting limitation.
- New tests cover every retryable HTTP status, bounded/distinct attempts, no paid/missing/invalidly priced fallbacks, catalog failures/expiry, unchanged headers and payload, Request inputs, abort handling, network-error pass-through, unrelated endpoint/method/provider pass-through, explicit model filling and remembered fallback reuse for later caller/partner steps.
- Both official local builder freshness checks passed. Hosting tests built both deployment variants, checked hook inclusion/order/defaults and compared every copied runtime file with its source. No source `runtime/` files changed.
- No real key or live model request was used. Live browser save/start and official live conformance still require Jerry's key-enabled run; offline tests are not represented as live verification. No installs, commits, pushes, repository creation or deployment; no access to `/workspace/ai-team`.
