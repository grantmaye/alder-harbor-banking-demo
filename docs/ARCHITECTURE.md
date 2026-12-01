# Architecture, data contracts and recovery

## Runtime

A static HTML entry point loads local CSS, artwork, a shared domain module and a browser adapter. The hash router chooses customer and staff views. Each mutating UI action clones the current state, validates the command, applies all related domain changes and saves the result under one versioned session-storage key. Failed validation discards the working copy. The local Node server serves an explicit asset allowlist on loopback. The browser uses no backend API. A Content Security Policy disables runtime connections, remote scripts and form posting. Hosting the static files naturally exposes ordinary HTTP requests to the chosen host.

The tab is the transaction and demonstration boundary. Domain commands run synchronously, so repeat clicks can be checked against the stored logical identity. Roles share the same state in that tab. Reload restores it, and the role selector defaults to Marketing. Independent sessions are isolated. Some browsers copy session storage when duplicating a tab and then let the copies diverge. If storage is unavailable the UI announces in-memory mode. Reset overwrites this demo key only. Source inspection and developer tools can change client state; production authorization and durability require a trusted server.

## Release flow

```text
Marketing draft → request review → Risk inspects preview
                                  ├─ return → draft
                                  └─ approve → Marketing publishes → live edition
                                                                     └─ next draft
```

Product and copy choices are allowlisted. The working edition is separate from the live snapshot. Preview has no inquiry CTA. Once a revision is in review, the editor locks its content. Publication binds the approved fields to the new live version. Entry links resolve the current live edition. From the point a visitor opens inquiry setup, the version must still match when the profile is accepted. The journey then retains that version even if a later edition goes live.

## Data dictionary

| Record | Identity and minimum fields | Lifecycle |
| --- | --- | --- |
| Campaign | Live version, product key, sample headline; draft also has review status | Seed live edition 1 and draft edition 2. Publishing copies fields and opening the next draft advances the version. |
| Journey | Tab-local J-number, fixture business, product, channel, edition, measurement boolean, stage | Created on setup continuation, including unmeasured operational navigation. Event recording is separately gated. |
| Inquiry | AH-reference; profile × product × edition, original source, permission boolean, notice version and timestamp | Created only upon affirmative inquiry permission. Same logical inquiry reuses the reference. |
| Delivery job | Inquiry reference, state, attempt count | Initial attempt during submission. Engineering manually replays. A successful replay on a delivered job is a no-op. |
| Suppression | Fixture business key | Withdrawal applies to all of that business’s inquiries. Fresh submissions and measurement for it are blocked until demo reset. |
| Audit entry | Monotonic sequence, ISO timestamp, simulated actor, fixed action, reference | Operational trace for review, permission, adapter and replay effects. Excludes names, full payloads, URLs and contact information. |
| Sample ledger | Three contiguous monthly statements and eight synthetic entries | Read-only. Accessible without joining the lead-capture path. |

## Planning and case lifecycle

The planning and case domain is in `bank.js`. The browser runs it alongside the campaign and adapter domain. A versioned migration adds example records and a timeline to older tab data. EX references identify fixtures. AH references retain their original numbering independently of how many fixtures exist. Reset recreates three example cases, two delivered memberships and one retryable job. No example contributes measurement events.

For each month, projected balance equals prior balance plus the selected contribution minus the modeled expense. The missed-contribution scenario skips month one. The repair deducts $3,000 in month two. The funding gap is the positive shortfall to target at the selected horizon. The monthly schedule and time to first target share the same calculation. Project financing estimates a funding gap without rates or underwriting. A saved plan’s identity includes product, size, opening balance, contribution, horizon and event. The accepted inquiry retains a copy and repeat submissions preserve that first snapshot.

| Current stage | Actor and command | Result |
| --- | --- | --- |
| Received | Risk starts review | In review |
| In review | Risk requests a packet or replacement | Awaiting sample packet; previous packet cleared |
| Awaiting sample packet | Customer selects matching product fixture | In review; packet recorded |
| In review | Risk verifies a matching packet | Ready for handoff |
| Ready for handoff | Marketing confirms internal handoff with delivered CRM job | Handoff complete |
| Any permitted case | Customer withdraws permission | Withdrawn; subsequent case actions blocked |

The channel model uses the fixed newsletter and partner conversion ratios, assumed per-visit costs, and a selectable budget split. It rounds projected inquiries per channel. Only Marketing can attach the model to an editable draft. Publication retains the approved model and archives the previous edition. The actual inquiry-to-handoff report joins unique measurement submit events to their accepted cases and jobs. Without measurement, the case remains operationally visible but is excluded from this channel report.

## Events and attribution

| Event | Emitted when | Dedupe and eligibility |
| --- | --- | --- |
| visit | User selects a fixture business and affirmatively allows measurement, then continues | Once per new journey. A page view by itself is unmeasured. |
| start | User continues from the inquiry summary | Once per measured journey. |
| submit | First valid permitted inquiry is accepted locally | Once per fixture, product and edition. A CRM outage does not reverse locally accepted interest. |

Each measurement event stores a journey key, event type, normalized source, product and edition. Unknown channels map to direct. Invalid products and unknown businesses are rejected. Boolean permission must be strictly true. First accepted attribution remains on a deduped inquiry. Later journeys can add visits and starts without adding submissions. Withdrawal removes all local measurement events for that fixture and disables future recording. The illustrative aggregate baseline has no individual identities and stays fixed. The funnel reports stage count divided by measured visits. Channel conversion uses that channel’s own visit denominator.

## Simulated Salesforce mapping

These are illustrative mappings to familiar Salesforce concepts. The running adapter writes only JavaScript objects. Schema, required fields, duplicate rules, security and campaign-member statuses would need validation in the implementing organization.

| Concept | Local record / proposed key | Proposed production work |
| --- | --- | --- |
| Lead | One business fixture becomes one mock Lead keyed by fixture ID. Includes synthetic company label, logical lead ID and opt-out flag. | Agree on identity matching, person vs. business representation, required names, consent source, duplicate policy and external ID. Demo records lack the required information for a real insert. |
| Campaign | CAM-edition for campaign inquiries or CAT-product for catalog interest. Created lazily upon successful delivery. | Map approved campaign editions to the organization’s Campaign model or a version field. Validate new versus existing campaign ownership. |
| CampaignMember | Campaign key × lead key. Status is Responded, then Suppressed on withdrawal. | Configure approved statuses and unique membership strategy. Suppression must reach every downstream activation system. |
| Delivery metadata | AH-reference joins permission, job and redacted audit. | Durable outbox, unique constraint, external upsert keys, per-object response tracking, retry policy and reconciliation. |

## Failure paths and operator runbook

1. **Missing permission.** Submission raises a validation error and focuses the permission control. No inquiry or job is created. A journey that independently opted in to measurement may already have visit/start events.
2. **Adapter outage.** A permitted submission records the inquiry and creates a job. Its initial delivery attempt fails into *Retry needed*. The receipt and audit show the same AH-reference. The mock CRM is untouched.
3. **Restore and replay.** An Engineering actor restores the adapter and replays the reference. Replay re-reads suppression, then upserts Lead, Campaign and CampaignMember, increments attempts and marks Delivered. Replaying a delivered job adds nothing.
4. **Duplicate arrival.** Sending the same journey again or a second equivalent inquiry reuses the original reference and job. Additional campaign editions can add membership without duplicating the Lead.
5. **Withdrawal.** The receipt suppresses the profile, scrubs its local measurement events and marks related jobs Suppressed. Existing mock Leads and members reflect withdrawal immediately. The demo treats suppression as local authoritative policy even during an outage. A production CRM would need an independently durable propagation-and-acknowledgment flow.
6. **Recovery verification.** Compare the receipt ID, job state, attempts and member key. Reconcile the local analytics delta separately. An unmeasured inquiry and a failed delivery are both valid reasons for metrics to differ.

## Observability, accessibility and production gaps

The operations screen shows queue state, attempt count, adapter availability, object counts, member relationships and a redacted audit. Production telemetry would add queue age, retries by error class, suppression latency, delivery latency percentiles and alert routing. Use bounded retention and access controls for logs. A debug log is not a durable consent ledger.

The interface uses labeled native controls, visible focus, a skip link, keyboard activation, status announcements, responsive cards and text status alongside color. Layout and keyboard checks are in the [evidence table](EVIDENCE.md). Screen-reader usability, contrast across all states and formal accessibility conformance still need specialist testing.

Before production: enforce authentication and independent human identities server-side, add fine-grained authorization, persist revision approvals, model consent scope and verified withdrawal, isolate tenant data, encrypt and lifecycle records, add database transactions and uniqueness constraints, establish retention and erasure policy, implement timeouts/backoff/dead-letter handling, and test real adapter partial failures and multi-user concurrency. Obtain institution-specific product, marketing, security and legal review. The demo has no underwriting, account opening, transfers, outbound marketing or real customer identity intake.
