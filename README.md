# Campus Concierge

Two connected, browser-run assistants help newcomers to fictional **Harborview University** plan classes, meals and campus connections. Built for the Cognizant Open Agentic Web Challenge, with English interfaces, public manifests and strict bring-your-own-key inference. There is no application backend, account requirement or bundled AI key.

**Campus Concierge** (`site/`) offers course filters, prerequisite explanations, a semester draft, weekly timetable, conflict checks, dietary menus, key dates and arrival guides. **Campus Events Board** (`events/`) offers event discovery, saved events and confirmed demo registration. Ordinary page controls work without AI. All records are fictional Spring 2027 examples; locking a plan does not enroll anyone and registration does not reserve a real place.

## Run locally

Node.js 22+ is sufficient; no package installation or spec checkout is needed to serve the sites:

```sh
node scripts/serve_local.mjs
```

Open [Campus Concierge](http://[::1]:8090/) and [Campus Events Board](http://[::1]:8091/). The script serves both sites on their default ports, including public-file CORS, JavaScript MIME types and the sandbox worker's CSP. Use HTTP rather than opening `index.html` directly.

Drafts, prerequisite declarations, saved events and demo registrations reset on reload. Export a course draft's **sample week (January 25–29)** or any event as `.ics` to keep a calendar copy without a model call. Exports use floating campus local times, exclude asynchronous classes and do not enroll, register or lock anything.

## Set up your own model

The assistant appears before the catalog, with a setup panel and clickable suggested prompts. Suggestions fill the chat input and focus it; only Send submits them.

1. Open **AI model settings** below the chat.
2. Choose OpenRouter with base URL `https://openrouter.ai/api/v1`.
3. Enter your own provider key. For a new OpenRouter setup, the page suggests `nvidia/nemotron-3.5-lightning:free`. **Use recommended free model** fills the same model. Select **Save and start**, or enter another model first.
4. Review a suggested prompt and send it. The settings also allow other providers, including Otari; change both provider URL and model when switching.

A site-owned fetch hook retries OpenRouter `:free` chat requests on HTTP 429, 404, 502, 503 or 504 with at most the other two models among `nvidia/nemotron-3.5-lightning:free`, `particle-ai/particle-1:free` and `google/gemma-4-31b-it:free`. Each fallback must exist in the public model catalog with every pricing value zero (cached for 60 seconds); lookup failure disables fallback. A successful fallback is remembered in page memory for 90 seconds and shown in a status notice. This also covers partner calls in the caller’s browser. Paid models and other providers are never retried. Other free providers may have different data policies. Abort signals stop retries; no keys are logged or stored by the hook.

No key is embedded in code, manifests, production bundles or the workflow. Messages and tool results go directly from your browser to your chosen provider, which must support browser CORS. A chat turn can use several requests, especially with a partner. Budget for the free-model allowance of about 50 requests/day; use page controls for routine edits and exports.

The unmodified runtime can retain configuration and keys in browser storage and a loopback cookie. Clear saved keys on shared devices. The two local ports share a hostname, so a local cookie may cross ports. GitHub Pages paths also share an origin and key-storage boundary. Separate production origins provide stronger isolation; see [HOSTING.md](HOSTING.md).

## Try both directions

- **Concierge → Events:** “Ask Campus Events for Global Table on 2027-01-27, then find vegetarian dining and classes around it.” Approve the partner card on separate origins. Events supplies its public listing; Concierge's single `get_first_week_context` read bundles that day's classes, event-time overlaps, dietary menus, key dates and arrival essentials. It reads the public catalog, not your selected plan, and makes no edits.
- **Events → Concierge:** “Find Global Table and ask Campus Concierge for vegetarian dining and classes around it.” The Events assistant passes only the public date/time and dietary criteria. Concierge can return the combined context through its read-only bridge. Replies should cite and link both owning sites.
- **Confirmed local action:** “Add ART110 and COM140 to my draft, then review and lock it.” Inspect the actual courses and credits in the browser dialog; Cancel or Escape changes nothing. A stale, empty, conflicting, over-18-credit or prerequisite-incomplete draft remains blocked.
- **Without AI:** filter 3-credit electives avoiding CS201, add ART110 and COM140, inspect the timetable, export the sample week, and review the lock dialog. On Events, save Global Table, export its calendar entry and review a demo registration.

Each site runs one front agent. Simple requests do not go through specialists. Short Markdown replies and the bundled day-context read reduce unnecessary calls. Partner calls are limited by the runtime, and reciprocal calls in the same chain are stopped to avoid loops. Declined or failed partner calls must be reported honestly.

## How the open network works

```mermaid
flowchart LR
  V[Visitor browser + own provider key] --> C[Concierge front agent]
  V --> E[Events front agent]
  C --> CA[Local page actions: catalog + draft]
  E --> EA[Local page actions: events + saved list]
  C -->|public request after consent| EB[Events read-only bridge]
  E -->|public request after consent| CB[Concierge read-only bridge]
  C --> L[Visitor-selected LLM provider]
  E --> L
```

Consent is shown before contacting a separate-origin partner. The supplied runtime skips this card for same-origin partners, including the two GitHub Pages paths. Each browser runs the partner network locally using the caller's model configuration; this is not a remote agent server.

| File | Purpose |
| --- | --- |
| `agent-manifest.json` | Public entry point: network name/front agent, router defaults, closed peer allowlist, actions, linking and deployment declarations. |
| `campus_concierge.hocon` / `campus_events.hocon` | Authored network configuration: model, lean prompts, named partner tools and allowed website actions. |
| `*.network.json` | Official builder's resolved, data-only network consumed by the browser. |
| `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json` | Generated public discovery documents. |
| `bridge/action-bridge.html`, `bridge/agent-manifest.json` | Generated iframe bridge host and its manifest. |
| `bridge/bridge-actions.js` | Authored public reads restricted to the exact partner origin. Imports public data only. |
| `site-actions.js` | Adapts local assistant tools to the same page methods used by ordinary controls. |
| `links.json`, `agent-mcp.json` | Browser-local linking map and explicit declaration that this static bundle has no public MCP facade. |

Concierge shares its public catalog, dates, menus, guides and combined day context. Events shares public listings and searches. Neither bridge exposes drafts, prerequisite declarations, saved events, registrations, versions or writes. Requests must contain only short public criteria, never personal details. Visible transparency sections on both pages link to all public manifests.

Reversible add/remove and save/remove tools update local state immediately. Irreversible plan locking and registration require a fresh version and a separate browser confirmation; execution repeats validation. The runtime's consent card previews only the first 140 characters of a partner request, so prompts instruct agents to keep requests short. This is a demonstration of public collaboration, not a university enrollment system.

## Build and test

Development builds and tests use the official, read-only sibling checkout `../spec-agentic-web`. The pinned CI builder revision is `c1083748806d7c1d84fea06e85142630c39f73cb` from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web). Both vendored `runtime/` directories stay unmodified.

```sh
node ../spec-agentic-web/skills/agentify-website/scripts/build_network.mjs site/campus_concierge.hocon --manifest site/agent-manifest.json
node ../spec-agentic-web/skills/agentify-website/scripts/build_network.mjs events/campus_events.hocon --manifest events/agent-manifest.json
node --test 'site/tests/*.test.mjs' 'events/tests/*.test.mjs' 'scripts/tests/*.test.mjs'
```

Add `--check` to either builder command to verify generated-file freshness. `CAMPUS_SPEC_ROOT` can point hosting tests/builds at another reviewed spec checkout. Do not hand-edit generated network, discovery or bridge-host files.

The tests cover action parity, schema validation, conflicts, prerequisite checks, stale versions, cancellation and dialog details, public-only bridges, the combined context, calendar encoding, suggested prompts, OpenRouter defaults, production URL rewriting and static response headers. Hosting tests build both variants and compare every vendored runtime file byte for byte. The official checker's argument sampler is also exercised against a valid prerequisite-free starter draft without bypassing any lock checks.

With both local servers running, `bash scripts/check_local.sh` runs scripted conformance, partner checks and screenshot capture. Scripted checks are not live-model judging evidence. Follow [HOSTING.md](HOSTING.md) for full live checks with your own OpenRouter key outside the repository.

### Recorded results

Live sites: [Campus Concierge](https://harborview-campus-concierge-2027.netlify.app/) and [Campus Events Board](https://harborview-campus-events-2027.netlify.app/).

Both local sites and both Netlify production sites passed the official conformance checker with a real free OpenRouter response, and live browser conversations succeeded in both directions. See [verification](verification/README.md) for the results and the local adjustments used because the checker's key preflight uses a paid model and the test machine uses synthetic DNS.

## Screenshots

![Campus Concierge](screenshots/site-top.png)

![Campus Events Board](screenshots/events-top.png)

![Live: Campus Concierge asks Campus Events Board](screenshots/live-concierge-to-events.png)

![Live: Campus Events Board asks Campus Concierge](screenshots/live-events-to-concierge.png)

Also available: [consent card](screenshots/live-consent.png), [course catalog](screenshots/site-catalog.png), and [mobile view](screenshots/site-mobile.png).

## Submission drafts

[Devpost description](DEVPOST.md) and [video script](VIDEO_SCRIPT.md). The video must be narrated by the entrant.

## Hosting and license

[HOSTING.md](HOSTING.md) covers production builds, the optional GitHub Pages build, recommended separate-origin hosting, headers and final verification. Nothing should be deployed before Jerry reviews it. Keep both sites online at least **January 11–18, 2027, inclusive**.

Application code is [MIT licensed](LICENSE). The vendored runtime retains its Apache-2.0 license and notices.
