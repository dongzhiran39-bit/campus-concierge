#!/usr/bin/env bash
# Run from any directory after starting both servers as documented in README.md.
set -u
cd "$(dirname "$0")/.." || exit 1
mkdir -p .hack screenshots
skill=../spec-agentic-web/skills/agentify-website
status=0
node "$skill/scripts/build_network.mjs" site/campus_concierge.hocon --manifest site/agent-manifest.json --check > .hack/build_site.txt 2>&1 || status=1
node "$skill/scripts/build_network.mjs" events/campus_events.hocon --manifest events/agent-manifest.json --check > .hack/build_events.txt 2>&1 || status=1
node --test 'site/tests/*.test.mjs' 'events/tests/*.test.mjs' 'scripts/tests/*.test.mjs' > .hack/node_tests.txt 2>&1 || status=1
# Direct execution also exposes individual test results when child-process IPC is restricted.
node site/tests/agentified.test.mjs > .hack/site_integration.txt 2>&1 || status=1
node events/tests/agentified.test.mjs > .hack/events_integration.txt 2>&1 || status=1
node site/tests/campus.test.mjs > .hack/site_actions.txt 2>&1 || status=1
node events/tests/events.test.mjs > .hack/events_actions.txt 2>&1 || status=1
node "$skill/scripts/check_partner.mjs" 'http://[::1]:8091/campus_events' --origin 'http://[::1]:8090' > .hack/partner_events.txt 2>&1 || status=1
node "$skill/scripts/check_partner.mjs" 'http://[::1]:8090/campus_concierge' --origin 'http://[::1]:8091' > .hack/partner_site.txt 2>&1 || status=1
node "$skill/scripts/check_partner.mjs" 'http://[::1]:8091/campus_events' > .hack/caller_events.txt 2>&1 || status=1
node "$skill/scripts/check_partner.mjs" 'http://[::1]:8090/campus_concierge' > .hack/caller_site.txt 2>&1 || status=1
node ../spec-agentic-web/conformance/check_site.mjs 'http://[::1]:8090/' --local-site --scripted-only > .hack/conformance_site.txt 2>&1 || status=1
node ../spec-agentic-web/conformance/check_site.mjs 'http://[::1]:8091/' --local-site --scripted-only > .hack/conformance_events.txt 2>&1 || status=1
# A writable, fresh Chrome profile avoids using any personal browser profile.
chrome_profile=$(mktemp -d /tmp/campus-chrome.XXXXXX)
trap 'rm -rf "$chrome_profile"' EXIT
google-chrome --headless --disable-gpu --user-data-dir="$chrome_profile" --screenshot=screenshots/site-home.png --window-size=1280,900 --timeout=15000 'http://[::1]:8090/' > .hack/chrome_site.txt 2>&1 || status=1
google-chrome --headless --disable-gpu --user-data-dir="$chrome_profile" --screenshot=screenshots/events-home.png --window-size=1280,900 --timeout=15000 'http://[::1]:8091/' > .hack/chrome_events.txt 2>&1 || status=1
google-chrome --headless --disable-gpu --user-data-dir="$chrome_profile" --screenshot=screenshots/site-mobile.png --window-size=390,844 --timeout=15000 'http://[::1]:8090/' > .hack/chrome_mobile.txt 2>&1 || status=1
printf 'Local checks finished with status %s. Inspect .hack/ and screenshots/.\n' "$status"
exit "$status"
