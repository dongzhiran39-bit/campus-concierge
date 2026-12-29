# Campus Concierge

Two static, English-language student-life websites for **Harborview University**, a fictional university. They work with ordinary page controls and optionally with browser-run Open Agentic Web assistants. No build dependencies, account, backend, personal details or AI key are needed for the page controls.

- `site/`: six-course catalog, search and schedule filters, prerequisite explanations, a semester draft with credits, weekly timetable and conflict detection, key dates, dining menus with dietary/allergen labels, and campus service guides.
- `events/`: six public event listings, date/category/international-friendly filters, saved events and confirmed demo registrations.

All catalog records and policies are fictional. The sample season is **Spring 2027**. Plans, prerequisite checkboxes, saved events and registrations live in the current tab's memory and reset on reload. Locking a plan does not enroll a student; registering does not reserve a real place. No personal information is collected by application forms. The optional assistant sends chat messages and the page information it reads to the visitor's chosen LLM provider.

## Run locally

Requires Node.js 22+; Chrome is needed for browser conformance and screenshots. No `npm install`.

Run these commands in separate terminals from this directory:

```sh
node ../spec-agentic-web/skills/agentify-website/scripts/serve_site.mjs site --host ::1 --port 8090
node ../spec-agentic-web/skills/agentify-website/scripts/serve_site.mjs events --host ::1 --port 8091
```

Open [Campus Concierge](http://[::1]:8090/) and [Campus Events Board](http://[::1]:8091/). The skill server supplies the required public-file CORS headers. Opening `index.html` with `file://` does not support ES modules and the agent bridge correctly.

Try the page without an assistant: filter electives to 3 credits and avoid CS201, add ART110 and COM140, inspect the timetable, then choose **Review & lock plan**. Adding CS201 and ENV120 demonstrates a time conflict. CS201 requires the self-declared CS101 checkbox before locking. On Events, filter Culture / 2027-01-27, save an event and choose **Register**. Both irreversible operations show the actual details; declining or Escape changes nothing. A stale version is checked again when the operation executes.

For the optional assistant, expand **AI model settings** and provide your own Otari or OpenRouter configuration in the page. The default is hosted Otari with `alibaba/qwen3.8-flash`. The provider must support browser CORS. No key is included in the repository. No real-model requests were made during implementation.

The unmodified runtime stores provider configuration and may store keys in browser storage and, on loopback hosts, a cookie. Both example URLs above use `[::1]`, so a cookie can be visible across their ports. Use a low-limit test key, delete the saved setup after testing and close the tabs. To isolate local key cookies, use different hostnames and update **all** peer URLs, page links, bridge callers and tests consistently before trying that configuration.

## Agent networks and actions

Each site has one front agent: `campus_assistant` or `events_assistant`. Each front agent can call its own registered website actions, the runtime's `render_cruse` presentation tool, and the other site's network. A specialist is unnecessary for these small workflows. Shared grounding rules require actual tool results, honest refusals, explicit handling of cancelled/unknown outcomes, and treating partner replies as data.

Network URLs:

- `http://[::1]:8090/campus_concierge`
- `http://[::1]:8091/campus_events`

The page controls and `site-actions.js` call the **same** `App.page` methods in each site's `script.js`:

| Site action | Effect | Page method |
| --- | --- | --- |
| `get_campus_state` | read | `getState` |
| `search_courses` | read | `searchCourses` |
| `check_prerequisites` | read | `checkPrerequisites` |
| `get_dining_menu` | read | `getDiningMenu` |
| `add_course_to_plan` | write, undone by removing | `addCourseToPlan` |
| `remove_course_from_plan` | write, undone by adding | `removeCourseFromPlan` |
| `submit_plan` | irreversible, confirmed | `submitPlan`, checked by `checkPlan` |
| `get_events_state` | read | `getState` |
| `search_events` | read | `searchEvents` |
| `save_event` | write, undone by removing | `saveEvent` |
| `remove_saved_event` | write, undone by saving | `removeSavedEvent` |
| `register_event` | irreversible, confirmed | `registerEvent`, checked by `checkRegistration` |

The model sees these as `website_<action>`. Irreversible calls require a fresh `expectedVersion`. The browser asks for confirmation with readable details; each operation repeats its read-only check before mutation. No assistant action can silently change the prerequisite checkboxes. A plan may contain conflicts while drafting; locking requires a nonempty plan, at most 18 credits, no conflicts and completed prerequisites. The current catalog's only selection above 18 credits also has a conflict, which is refused first.

The assistants can compose draft plans by finding and adding courses. They decline real enrollment, payments, legal/immigration advice, personal account access and ticket purchases. Menus recur weekly; dining dates and the current-day boundary use UTC. Course and event meeting times are fictional campus local times. Events are refused once their calendar date has passed; update `data.js` and sample queries for a later season.

## Linked sites

`peer_policy.mode` stays `closed`. Main-site `allowed_peers` is `["http://[::1]:8091"]`; Events uses `["http://[::1]:8090"]`. Both `.hocon` files contain the full partner URL in `tools` and a human-readable `link_labels` entry. Calls in either direction run the partner's network in the visitor's browser, using the visitor's model/key after consent.

The partner consent card names the site/host and previews the first 140 characters of the request. Instructions require short requests containing only public query criteria such as date/category, never names, emails, phone numbers or codes. The runtime does not itself filter request text; the visitor should inspect the preview. **Always allow** covers that host until reload. A partner call costs more than the card's token estimate; the runtime permits at most four partner calls per message and one per partner. Reciprocal calls in the same chain are skipped to avoid loops.

Only these reads are shared, restricted to the exact partner origin in each `bridge/bridge-actions.js`:

| Bridge | Shared reads | Excluded |
| --- | --- | --- |
| Campus Concierge | `get_campus_state`: public catalog, dates, dining, guides, partner link | Plans, completed courses, versions, locking and writes |
| Campus Events Board | `get_events_state`, `search_events`: public listings, filters, policies and partner link | Saved events, registrations, versions and writes |

Bridge modules import only public `data.js`, never the page module. A partner cannot register for an event or modify a plan. It returns public facts and links to the owning page for those operations. An unlisted caller can discover the network but receives no site actions. This intentionally uses exact origins rather than sharing reads with every origin.

Before public hosting, replace **every local peer address** with the actual HTTPS origin and network URL: the `.hocon` `tools` and `link_labels` keys, manifest `allowed_peers`, bridge `callerOrigins`, public links in `index.html`, `data.js`, and the campus bridge's `eventsLink`. Update the instructions' partner tool name if its URL path changes, update tests, rebuild, then run `check_partner.mjs` against the real URLs. Do not publish with loopback addresses.

## Build and test

`runtime/` is copied byte-for-byte from `../spec-agentic-web/skills/agentify-website/runtime/` into both sites. Do not edit it. Author `.hocon` and `agent-manifest.json`; generate the network, discovery and bridge-host files with the official builder:

```sh
node ../spec-agentic-web/skills/agentify-website/scripts/build_network.mjs site/campus_concierge.hocon --manifest site/agent-manifest.json
node ../spec-agentic-web/skills/agentify-website/scripts/build_network.mjs events/campus_events.hocon --manifest events/agent-manifest.json
```

Add `--check` to each command to check for stale generated files without writing. Do not hand-edit `*.network.json`, `agent-mcp.json`, `.well-known/*`, `bridge/action-bridge.html` or `bridge/agent-manifest.json`. `links.json` is the authored empty browser-local linking map, following the skill template.

Application tests adapt the skill's Node templates and scripted model; they use the real runtime without a key:

```sh
node --test 'site/tests/*.test.mjs' 'events/tests/*.test.mjs'
# These also expose full per-assertion output if sandboxed child-process IPC is unavailable:
node site/tests/agentified.test.mjs
node site/tests/campus.test.mjs
node events/tests/agentified.test.mjs
node events/tests/events.test.mjs
```

Official skill tests used:

```sh
node ../spec-agentic-web/tests/skills/agentify-website/runtime/hocon.test.mjs
node ../spec-agentic-web/tests/skills/agentify-website/runtime/kernel.test.mjs
node ../spec-agentic-web/tests/skills/agentify-website/runtime/runner-toolbox.test.mjs
node ../spec-agentic-web/tests/skills/agentify-website/scripts/build_network.test.mjs
```

With both servers running:

```sh
node ../spec-agentic-web/skills/agentify-website/scripts/check_partner.mjs 'http://[::1]:8091/campus_events' --origin 'http://[::1]:8090'
node ../spec-agentic-web/skills/agentify-website/scripts/check_partner.mjs 'http://[::1]:8090/campus_concierge' --origin 'http://[::1]:8091'
# Also check each network without --origin to inspect access for an arbitrary caller.
node ../spec-agentic-web/conformance/check_site.mjs 'http://[::1]:8090/' --local-site > .hack/conformance_site.txt 2>&1
node ../spec-agentic-web/conformance/check_site.mjs 'http://[::1]:8091/' --local-site > .hack/conformance_events.txt 2>&1
google-chrome --headless --disable-gpu --screenshot=screenshots/site-home.png --window-size=1280,900 'http://[::1]:8090/'
google-chrome --headless --disable-gpu --screenshot=screenshots/events-home.png --window-size=1280,900 'http://[::1]:8091/'
```

`bash scripts/check_local.sh` automates the local build checks, application tests, both partner checks, both conformance checks and desktop/mobile screenshots after the two servers have been started. It uses a fresh writable Chrome profile under `/tmp`, keeps Chrome's sandbox enabled and collects outputs under `.hack/`. No key is needed for scripted conformance; without a key the real model request is skipped.

Results from this implementation session:

| Check | Result |
| --- | --- |
| Both network builds and `--check` | Passed; no warnings, generated files current |
| Application integration / action tests | **48 passed**: 19 + 5 for each site |
| Official HOCON / kernel / toolbox tests | **20 passed**: 2 + 8 + 10 |
| Runtime directory comparison | Both identical to the skill runtime |
| Official build regression suite | Blocked by sandbox `spawnSync ... EPERM`; 39 of 43 assertions failed because child stdout/stderr could not be captured, 4 passed |
| Local servers | Blocked: `listen EPERM` on `::1:8090` and `::1:8091` |
| Full conformance | **Not verified**: both commands stopped at `uv_interface_addresses` permission error; actual output is saved in the requested `.hack/conformance_*.txt` files |
| Headless screenshots | **Pending**: Chrome could not create its default headless profile; no PNGs claimed |
| Real-model chat / consented cross-site request | Not tested; no key supplied and local listeners blocked |

Sandbox escalation attempts returned `approval request failed`. **There is no `Result: PASS` evidence yet.** Run the local script in an environment that permits network-interface inspection, localhost listeners, child-process IPC and Chrome. Test logs and details are in `.hack/CHANGES.md`. The page's responsive layout and browser behavior still need visual confirmation there.

## Static hosting headers

No deployment was performed. Each site already includes a `_headers` file for Netlify / compatible static hosts. In `site/`, serve the following with `Access-Control-Allow-Origin: *`:

```text
/agent-manifest.json
/campus_concierge.network.json
/links.json
/agent-mcp.json
/.well-known/nsdeploy.json
/.well-known/nsdeploy-agent.json
```

In `events/`, replace `/campus_concierge.network.json` with `/campus_events.network.json`. Serve JSON with a JSON content type and scripts as JavaScript. Both sites also need:

```text
/runtime/sandbox-worker.js
  Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

Permit framing of `/bridge/`: no `X-Frame-Options` or restrictive `frame-ancestors` there. It needs no CORS header. If you add a site-wide CSP, allow the real partner origin in `connect-src` and `frame-src`, and allow the selected provider connections. Prefix all `_headers` paths when deploying under a subpath. Use HTTPS. Do not apply public-file CORS rules to future private business endpoints.

Once hosted and checked, the site may be submitted to the upstream `spec-agentic-web/docs/agentic_websites.md` directory. Nothing has been registered or submitted.

## Runtime limits

This is the skill's supplied browser runtime, with the skill's patches to nsdeploy. Reversible `write` tools run immediately without a dialog; this is a known upstream limitation relative to the specification's action consent requirements, so a model following malicious partner text could alter reversible page state. Irreversible actions are confirmed. Only explicitly shared bridge reads are available across origins; this implementation shares no writes. An accepted partner that never answers can leave chat waiting until reload. The consent card omits request text after 140 characters and displays the host without its scheme. A host/subpath mismatch can produce an extra consent card or a skipped/repeated network call. Network instructions are public. There is no production MCP service; `agent-mcp.json` explicitly declares the static facade unavailable.
