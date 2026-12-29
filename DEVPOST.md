<!-- Draft for Jerry's review. Copy only the sections below into Devpost after publishing. Replace the placeholders with final public URLs. -->

# Campus Concierge

**Tagline:** Two connected campus websites help new and international students plan their classes, meals, and first connections.

**Links**
- Campus Concierge: https://harborview-campus-concierge-2027.netlify.app/
- Campus Events Board: https://harborview-campus-events-2027.netlify.app/
- Source code: https://github.com/dongzhiran39-bit/campus-concierge
- Demo video: [PUBLIC_YOUTUBE_URL]

## Inspiration

Starting at a new university means piecing together information from many separate websites: academic advising, dining, student services, and campus activities. For new and international students, even a simple question such as "What can I eat near this event, and does it overlap with a class?" can require several searches. I wanted to make those departments work together without building another central account or asking students to hand over personal data.

## What it does

Campus Concierge and Campus Events Board are two connected student-life websites for Harborview University, a fictional university used for this demonstration.

- **Plan a semester.** Search courses, check prerequisites, build a weekly timetable, and see scheduling conflicts and credit totals.
- **Settle into campus life.** Find important dates, dining options with dietary and allergen labels, and guides for getting a student ID, using the library, and finding international student support.
- **Meet people.** Filter events by date, category, and international-friendliness, save events, and try a demo registration.
- **Ask either assistant.** Each site has an assistant that can consult the other site after the visitor approves. Campus Concierge can look up an event on Campus Events Board, and Campus Events Board can ask Campus Concierge about courses, meals, or a given day.
- **Keep a copy.** Export a sample week of classes or an event to a calendar file.
- **Stay in control.** Locking a plan and registering for an event require confirmation. Both are simulations; the project does not enroll students or reserve places.

Every page also works manually, without an account or an AI key.

## How I built it

Both sites are static HTML, CSS, and JavaScript modules built on the Open Agentic Web specification and its unmodified browser runtime. Each publishes an `agent-manifest.json` describing its agent network, model settings, allowed partner sites, and available actions, together with a resolved `.network.json` file and discovery documents.

The assistant and the page controls use the same application methods. When one assistant needs information from the other site, the browser loads that site's public network and runs it locally, using the visitor's own model provider. A hidden action bridge exposes only public, read-only information. Draft plans, saved events, and registrations are never shared with the partner.

Visitors bring their own key. The default provider is OpenRouter with a free model, and visitors can switch to another compatible provider, including Otari. If a free model is rate-limited, the page can try another verified free model and tells the visitor which one it used. The sites contain no API keys and collect no personal information.

## How to try it

1. Open Campus Concierge and try the course filters and semester planner.
2. To use the assistant, open **AI model settings**, add your own OpenRouter key, and choose **Save and start**.
3. Ask: "Ask Campus Events which Culture events happen on 2027-01-27." Approve the request to contact Campus Events Board.
4. Open Campus Events Board, add your key there, and ask: "Ask Campus Concierge what prerequisites CS201 has and when the course meets."
5. To inspect the networks, open `agent-manifest.json` on either site.

## Challenges

The main challenge was making two independent websites cooperate while preserving a clear boundary between them. Both assistants can read public information from the other site, but only the site that owns a plan or a registration can change it, and only with the visitor's confirmation. Another challenge was keeping conversations reliable on free models: combining several related lookups into one read reduces model calls, and fallback between free models handles temporary rate limits.

## Accomplishments

A live browser test completed real conversations in both directions with a free OpenRouter model, including the consent cards and partner data reads. The project includes automated tests for page actions, consent, cross-site restrictions, and deployment builds.

## What I learned

An open agentic web does not require every organization to share a database. Publishing a small, standard manifest and a limited set of capabilities lets independently maintained sites help with the same task.

## What's next

Connect additional campus departments, such as libraries and housing offices, publish the deployment builder for other universities, and test the experience with new international students using real, institution-approved data.

## Built with

HTML, CSS, JavaScript, Open Agentic Web, OpenRouter

## Screenshots

- `screenshots/site-top.png` — Campus Concierge
- `screenshots/events-top.png` — Campus Events Board
- `screenshots/live-concierge-to-events.png` — Concierge consulting Events
- `screenshots/live-events-to-concierge.png` — Events consulting Concierge
- `screenshots/site-mobile.png` — Mobile view

## AI use

AI coding assistants were used during development. The campus data is fictional sample data.
