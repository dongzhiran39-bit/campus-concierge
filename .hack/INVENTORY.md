# Capability inventory and network design

The checkpoint was explicitly waived by the task. DESIGN.md authorizes both websites and their public cross-site reads. Bridge callers stay restricted to exact local partner origins.

| Kind | Campus Concierge source | Events Board source |
| --- | --- | --- |
| Public data | `site/data.js:2`: term; `:3`: six courses with credits, prerequisites, times, mode, category, location; `:11`: key dates; `:17`: dining with hours, menus, dietary labels and allergens; `:21`: guides | `events/data.js:2`: six event records with date/time, location, category, international-friendly and registration labels, free-entry and capacity facts |
| Visitor state | `site/script.js:6`: draft course IDs, completed prerequisites, version, locked flag; `:7`: detached state reader | `events/script.js:3`: saved IDs, registration IDs, version; `:4`: detached state reader |
| Reads | `site/script.js:7`: state; `:10`: search; `:15`: prerequisite check; `:16`: weekly dining by UTC date and diet | `events/script.js:4`: state; `:5`: search via public `events/data.js` |
| Reversible operations | `site/script.js:17`: self-declared prerequisites via page checkboxes only; `:18` add / `:19` remove course | `events/script.js:6` save / `:7` remove saved event |
| Irreversible operation | `site/script.js:20` preflight, `:21` lock; current version, nonempty, conflict/credit/prerequisite checks | `events/script.js:8` preflight, `:9` register; current version, known event, registration requirement, duplicate/past-date checks |
| Page controls | `site/script.js:28` onward binds catalog/plan/prerequisites/dining; ordinary controls work without a model key | `events/script.js:14` onward binds filters/save/remove/register; ordinary controls work without a model key |
| Adapter | `site/site-actions.js`: seven local-only actions | `events/site-actions.js`: five local-only actions |
| Confirmation | `site/site.js`: skill template review/consent/dialog implementation adapted for plan details | `events/site.js`: same template adapted for event/date/location/free fee and simulation policy |
| Shared reads | `site/bridge/bridge-actions.js`: public campus data only; caller `http://[::1]:8091` | `events/bridge/bridge-actions.js`: public state and event search only; caller `http://[::1]:8090` |
| Unsupported | Real enrollment, payments, immigration/legal advice, personal accounts, persistent storage | Real ticket sales, real registrations, payments, personal attendee records, persistent storage |
| External capability | Events network `http://[::1]:8091/campus_events`; BYOK model provider | Campus network `http://[::1]:8090/campus_concierge`; BYOK model provider |

One front agent on each site owns its small page workflow; the other website is a separately scoped partner agent network. Website actions have explicit per-agent tools. No AAOSA, demo-mode model, catalog facts in prompts, runtime patches, private bridge state or bridge writes. Draft generation uses existing course search/add/remove methods. Both partner calls use the skill's unchanged consent mechanism and exact-origin closed policy, with the official grounding/partner/CRUSE rules.

Tests for these capabilities are in each site's `tests/` directory. Generated network/discovery/bridge-host files come only from `scripts/build_network.mjs`; authored files are the HOCON, manifest, links map, action adapters and bridge action adapters.
