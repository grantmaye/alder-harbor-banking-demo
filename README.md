# Alder Harbor

An independent, fictional small-business banking demo. Model a business decision, carry its assumptions into an inquiry, and work the same case across customer, Marketing, Risk and Engineering views.

**[Open the live banking demo on Vercel](https://alder-harbor-banking-demo.vercel.app/)** · [Product brief](docs/BRIEF.md) · [Interview walkthroughs](docs/WALKTHROUGH.md)

![Alder Harbor banking home](docs/screenshots/banking.jpg)

## Start with a working case

- **[Customer case EX-101](https://alder-harbor-banking-demo.vercel.app/#case?id=EX-101)** opens a fictional ceramics workshop’s equipment project. Supply the generated outline, open team review, verify it as Risk and complete an internal handoff as Marketing. Its timeline follows every action.
- **[Case pipeline](https://alder-harbor-banking-demo.vercel.app/#cases)** opens three actionable examples. EX-103 has a verified packet and a failed delivery. Attempt the handoff, recover its job in Operations, and return to the same case.
- **[Business planner](https://alder-harbor-banking-demo.vercel.app/#planner)** compares a steady reserve, a missed contribution and an equipment repair. Inspect the monthly schedule, save two scenarios and submit one with a sample inquiry.
- **[Channel planner](https://alder-harbor-banking-demo.vercel.app/#media)** models a campaign budget. Attach a mix to the draft and review the expected channel outcomes before publishing. Analytics connects measured local submissions to actual demo handoffs.
- **[Sample account](https://alder-harbor-banking-demo.vercel.app/#sample)** has three reconciled statements. Filter credits or debits, export the filtered CSV, or start a reserve scenario from a month’s closing balance.

## Run locally

From the project folder, run **`npm start`** with Node.js 18 or later, then open **http://127.0.0.1:4173**. No package installation, configuration, API key, or database is required. A static server also works: `python3 -m http.server 4173 --bind 127.0.0.1`.

1. Open **Team workspace → Campaign studio**. As Marketing, select a sample headline, save, and request review.
2. Switch to **Risk**, preview, return, and approve. As **Marketing**, publish the revision.
3. Open **Operations**, switch to **Engineering**, and simulate an outage. Return to Campaign studio and open **Newsletter**.
4. Start a sample inquiry. Enable local measurement to see all three funnel stages move. Grant inquiry permission on the last step.
5. From the receipt, inspect Analytics and Operations. Restore the adapter and replay twice. Look for one additional mock lead, one additional member, and two delivery attempts for that inquiry.
6. Open the receipt from the queue and withdraw permission. The profile is suppressed and its local measurement events disappear.

Use one tab for the walkthrough. Reload preserves its data. A new independent browsing session begins with the seed. The footer’s **Reset demo** restores the initial state after confirmation. A published revision is shared among the roles in that tab only. The public static site never stores visitor submissions on a server.

## Deployment

Vercel serves one static application for both the customer and team experiences. The build runs `npm test` before copying seven runtime assets into `dist/`. Both views share the tab’s store on this origin. A separate [GitHub Pages mirror](https://grantmaye.github.io/alder-harbor-banking-demo/) runs the same workflow with its own tab state.

## Review materials

- [Full product and engineering brief](docs/BRIEF.md) — problem, scope, role ownership, acceptance, and rollout questions.
- [Architecture and data contracts](docs/ARCHITECTURE.md) — event definitions, Salesforce mapping, deduplication, failure paths, privacy, and production gaps.
- [Two-minute and five-minute walkthroughs](docs/WALKTHROUGH.md) — a timed demonstration with expected screen changes.
- [Evidence and limitations](docs/EVIDENCE.md) — measured results, fixture math, screenshots, and hypotheses.

## Verify

- **Domain and integration checks** — `npm test` runs Node’s built-in test runner.
- **Browser acceptance** — with Python 3.10+ and Node installed, run `python -m pip install -r tests/requirements.txt && python -m playwright install chromium && python tests/browser.py` in a virtual environment. On a minimal Linux image, Playwright may require system libraries. The runner starts and stops its own loopback server. Use `--url` to check an existing deployment, `--chromium` for an installed binary, or `--screenshots DIRECTORY` to capture the desktop, mobile, analytics, operations, planning and pipeline views.
- **Source** — [domain](domain.js), [case and planner rules](bank.js), [banking views](desk.js), [browser adapter](app.js), [local static server](server.cjs), [domain tests](tests/workflow.test.cjs), [browser test](tests/browser.py).

All organizations, account activity, campaign performance and customer profiles shown in the demo are fictional. The prototype contains no sign-in, contact details, financial transactions, credit decisions, analytics tags, or live Salesforce connection. It demonstrates a proposed collaboration model and makes no claim about prior Salesforce work, bank affiliation, or any institution’s architecture.
