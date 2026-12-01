# Alder Harbor · Product and engineering brief

## The decision this prototype supports

Can a small marketing team change a product campaign without a code release, while Risk controls what goes live and Engineering can explain what happened to each permitted inquiry? The demonstration follows a fictional seasonal-reserve campaign from copy selection through a simulated delivery failure. A reviewer can inspect each transition in the product.

A seasonal business may have a strong quarter followed by several quiet months. The customer experience gives that business two distinct paths: explore a savings reserve or express interest in financing a planned expense. The visitor can browse either product and inspect a separate example account before deciding whether to submit anything. The sample balance is deliberately independent of acquisition activity.

## People and jobs

| Person | Decision to make | Product support |
| --- | --- | --- |
| Business owner | Is this product relevant, and what am I permitting? | Read the product/disclosure, choose a sample business, review the summary, optionally allow measurement, explicitly permit an inquiry, retain or withdraw permission. |
| Campaign manager | Which approved message should run, and which entry channel produces inquiries? | Edit a revision using sample copy and product choices, send it for review, publish it, open channel links and compare funnel stages. |
| Risk reviewer | Does this exact revision match the intended audience, product and disclosure? | Inspect a read-only preview, return it to draft or approve it. The existing live edition remains available during review. |
| Integration engineer | Did the consented inquiry reach the mock CRM exactly once as a logical record? | Correlate the receipt with a queue entry and audit events, restore a failed adapter, and replay safely. |
| CRM owner | Can staff reconcile company, campaign edition, membership and suppression? | Inspect the object counts and member keys. Identify first accepted source and distinguish retry attempts from new business interest. |

## The business decision and the handoff

A business owner can start from a fictional statement closing balance, compare reserve or project funding scenarios, and test a missed contribution or a $3,000 repair. The planner exposes every monthly inflow, expense and ending balance. Saved comparisons retain distinct assumption sets. Starting an inquiry from a saved plan carries a snapshot into the permission review and the resulting case. Saving a scenario alone produces no lead or measurement event.

Risk reviews the case for completeness. A customer can fulfill a product-specific request with a generated sample worksheet or project outline. Risk can verify the packet or request a replacement. Marketing can record an internal handoff only after packet verification and successful CRM delivery. A failed delivery therefore has a visible business consequence. Engineering can replay that reference and return the operator to the affected case. The action records a local handoff without sending a message or making a credit decision.

The campaign manager can also model a budget allocation, attach it to a draft, and present the forecast for approval. The published edition preserves that model. A separate observed report shows which first-source inquiries progressed to CRM delivery, packet receipt and handoff. It includes only measured, permitted local inquiries. Fixed example cases and forecasts contribute no observed conversions.

## Campaign design

**Working proposition.** Help a seasonal business recognize when a cash reserve could matter. A message about a quieter season and a message about growth are both selectable, so Marketing can demonstrate a revision without introducing arbitrary text or personal data. The disclosure stays fixed through preview and publication. There are no rates, financial promises, eligibility promises, live offers or sales follow-ups.

**Distribution.** Newsletter, partner and direct links open the same published edition with different channel values. They simulate distribution inside the site. No email is created. Unknown sources normalize to direct. Product exploration outside the featured campaign uses a catalog source and its own membership key.

**Measurement decision.** A measured visit starts when a visitor explicitly opts in and continues from profile selection. Loading the public page alone creates no event. This makes consented funnel counts narrower than traffic. The operational queue answers a separate question: how many permitted inquiries still need delivery? An unmeasured inquiry can legitimately appear in Operations.

**Proposed experiment.** If this were piloted with real governance, Marketing could compare approved copy variants on unique permitted inquiries per consenting visit, segmented by source. Pre-register the metric, exposure assignment, minimum detectable effect and review window. Track permission rate, refusal, duplicate rate and delivery failures as guardrails. This prototype supports sequential revisions and observation. It supplies neither random assignment nor evidence of uplift.

## Ownership and acceptance matrix

| Decision or handoff | Accountable | Partner | Reviewer acceptance |
| --- | --- | --- | --- |
| Product message and CTA | Marketing | Product, Engineering | Edited copy appears in draft preview. Live copy changes only after Risk approval and Marketing publication. |
| Disclosure and revision review | Compliance/Risk | Marketing | Compare the draft and fixed disclosure, approve or return it. Marketing cannot approve its own revision through domain commands in its role. |
| Form and permission contract | Engineering | Risk, Marketing | A fabricated profile is selected from a fixed list. Unchecked submission fails. Measurement defaults off, independently of inquiry permission. |
| Attribution definition | Marketing analytics | Engineering, CRM | One eligible local journey adds one event per completed stage. Source totals reconcile to the displayed funnel. Repeat submissions preserve first accepted source. |
| Delivery and retry | Engineering | CRM owner | Simulate an outage and observe a pending failure. Restore and replay. Repeating a successful replay keeps object and attempt counts stable. |
| CRM identity and membership | CRM owner | Engineering | One fixture business maps to one mock Lead. A campaign edition plus business maps to one member. Catalog interests have a separate campaign key. |
| Withdrawal | Compliance/Risk | CRM owner, Engineering | After withdrawal, a queued job stays suppressed. Delivered members reflect suppression and events for the profile disappear from local analytics. |
| Release readiness | Engineering | All four owners | Repeat automated checks, review mobile and keyboard behavior, reconcile measurements and verify the published entry point. |
| Case readiness | Risk | Customer, Marketing, Engineering | A wrong packet is rejected. The correct packet moves the same case back to review. A failed CRM delivery blocks internal handoff until replay succeeds. |
| Channel outcome quality | Marketing analytics | CRM owner | An opted-in case completed by Marketing increments the handoff count for its first accepted source. An unmeasured case and the three example cases do not. |

## Scope and delivery choice

The interface, workflow and tests share one JavaScript domain implementation. Static hosting and a loopback server run the same code. Browser-tab storage makes it possible for each reviewer to try failure states and reset independently. The release contains one baseline, one editable campaign and a tiny fixture directory to make the entire workflow inspectable. A campaign can feature either product. Each publication archives the previous live edition. The current snapshot, attached channel model and inquiry edition keys support edition-level reporting.

A production pilot would require named owners for identity, role separation, lawful basis and retention, customer communications, institution-specific copy approval, CRM object configuration and incident response. Validate those decisions before connecting any actual systems. This is an independent fictional portfolio prototype. No institution supplied this architecture, and it is not evidence of past Salesforce implementation.

[Architecture and failure flows](ARCHITECTURE.md) · [Interview walkthroughs](WALKTHROUGH.md) · [Evidence](EVIDENCE.md)
