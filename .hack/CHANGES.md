# MVP implementation changes

Implemented two dependency-free static sites in `site/` and `events/`, using fictional Harborview University Spring 2027 data and English, responsive interfaces.

- Campus: course text/credit/category/format/conflict filters; add/remove draft courses; weekly timetable, credits and conflicts; self-declared prerequisite checkboxes; confirmed plan locking; key dates, dietary/allergen menus and campus guides.
- Events: date/category/international-friendly filters; saved-event add/remove; confirmed, free demo registration with duplicate/past/drop-in checks.
- All manual controls and agent actions use each site's `App.page` business methods. Irreversible operations share read-only preflight checks, check a fresh version again at execution, and never change state on refusal. Confirm dialogs contain actual courses/credits or event/date/location/fee. Escape and decline do not run the operation. Successful operations refresh visible state without taking focus from the assistant.
- Copied the supplied skill `runtime/` unchanged into both sites. Authored HOCON, manifests, linking maps, action adapters and read-only bridge adapters. Used `build_network.mjs` to generate network/discovery/bridge-host files. No generated files were edited manually.
- Reciprocal local agent links have closed peer policies, named consent cards, grounded instructions and exact bridge caller origins. Shared reads contain public catalog/calendar data only; no draft, prerequisite declarations, favorites, registrations or writes cross the bridge.
- Added static hosting `_headers`, tests adapted from skill templates, focused domain tests, run/test instructions, a capability inventory and `scripts/check_local.sh` for repeatable local verification/screenshots.

## Validation performed

Node version: v26.13.1. No npm install, large dependencies, account registration, deploy, commit or push. No real model request or API key used. No access to `/workspace/ai-team`.

| Check | Evidence | Outcome |
| --- | --- | --- |
| Official build and freshness checks, both networks | `build_site.txt`, `build_events.txt` | Passed, no warnings |
| Skill-template integration suite, Campus | `site_integration.txt` | 19 passed |
| Skill-template integration suite, Events | `events_integration.txt` | 19 passed |
| Campus domain tests | `site_actions.txt` | 5 passed |
| Events domain tests | `events_actions.txt` | 5 passed |
| Official runtime HOCON tests | `skill_hocon_tests.txt` | 2 passed |
| Official runtime kernel tests | `skill_kernel_tests.txt` | 8 passed |
| Official runtime per-agent toolbox tests | `skill_toolbox_tests.txt` | 10 passed |
| `diff -qr` against both runtime copies | Commands in README | Identical |
| Official build regression suite | `skill_build_tests.txt` | 4 passed / 39 failed due restricted child-process stdout/stderr (`spawnSync ... EPERM`), not a clean run |
| `node --test` app glob invocation | `node_tests.txt` | File-level runner exits successfully; restricted child IPC hides individual test output, so direct test invocations above provide the assertion evidence |
| Full main conformance | `conformance_site.txt` | Could not run: `uv_interface_addresses` system permission error |
| Full Events conformance | `conformance_events.txt` | Same environment blocker |
| Chrome captures | `chrome_site.txt`, `chrome_events.txt` | Could not create a unique default headless profile; no PNGs produced |

The application tests use the real runtime with a scripted model, not an LLM. They cover filter results and nonmutation, copy isolation, draft conflicts and prerequisite checks, weekday/weekend dining and allergens, stale versions in both directions, reversible changes, duplicate registration, event-day/past-date boundaries, runtime tool exposure, confirmations/declines/Escape, own vs partner dialog routing, bundle refusal, focus handling, private-state exclusion from bridges, and equality of manual-control and assistant outcomes. Tests pin their date to 2026-12-29; production pages use the current UTC date.

## Remaining verification and environment blocker

Both requested `serve_site.mjs` processes were attempted. The managed sandbox refused each `listen` with `EPERM`. The conformance checker also cannot inspect network interfaces. Requests for escalation returned `approval request failed`. The official build regression suite executes builds in child processes; a minimal `spawnSync(node, ['-e', 'console.log(123)'])` reproduced EPERM and empty output in this sandbox.

A permissions request was raised during implementation. Until local listeners, interface inspection, child IPC and Chrome execution are allowed, full conformance, partner HTTP checks, browser visual verification and screenshots remain incomplete. No `Result: PASS` or screenshot success is claimed. `screenshots/README.md` documents the pending files. Start the two servers, then run `bash scripts/check_local.sh` to collect real outputs and screenshots in a permitted environment.

## Known product/runtime limitations

- All changes are in-memory simulations; reload discards them. No registration, enrollment, server persistence, payments, personal account integration or personal data forms.
- The sample event season is January–February 2027. The actual current date determines whether demo registration is allowed. Update listings and sample queries for a later demo.
- Prerequisites are explicitly self-declared through page checkboxes. The assistant may explain them, but cannot change declarations. The full six-course catalog exceeds 18 credits only with a conflicting selection; the conflict check fires first in that case.
- Menus recur weekly; UTC is used for dining dates and event past-day checks. Meeting times are fictional campus local times. Allergen cross-contact needs staff guidance.
- No actual model or end-to-end partner-network execution has been tested. The bridge boundaries and manifests have been checked offline; HTTP/CORS and browser behavior need the pending verification.
- Same-host loopback key cookies may be shared across ports by the unmodified runtime. The README explains local test-key cleanup and hostname isolation.
- Upstream runtime limitations remain: reversible writes run without confirmation, partner consent previews only 140 request characters, Always allow covers the host until reload, a nonresponding partner may require reload, and host/subpath mismatches can cause extra consent/skip/repeated calls. No runtime patch was made.
- Local peer addresses are intentionally configured for this task. Replace them throughout source configs, bridges and page links with real HTTPS URLs before deployment; rebuild and recheck. No deployment is authorized or attempted.
