# Evidence and limits

## Observed in the automated review

The domain suite ran with Node.js 24.22.3. The browser run used Python Playwright 1.62.0 and Chromium 158 on Linux. The acceptance test exercised the normal UI from a fresh local HTTP origin.

| Question | Observation | Reproduce |
| --- | --- | --- |
| Is the workflow executable? | 20 domain/integration cases passed, including state transitions, strict permission checks, normalization, duplicate matching, withdrawal and adapter replay. | `npm test` |
| Does a change reach the customer? | Risk preview was read-only. Risk approved, Marketing published edition 2, and Newsletter opened the selected live headline. The domain test also verifies live content remains fixed before publication. | Browser acceptance and revision case |
| What moved in the funnel? | Seed 120 visits / 48 starts / 22 inquiries became 121 / 49 / 23 after one measured journey. A second equivalent journey from Partner reached 122 / 50 / 23. | Browser acceptance, Analytics view |
| What happened during the outage? | First delivery failed. Restoring and replaying created one member for LEAD-loom / CAM-2. A second replay left attempts at two. Domain coverage also replayed during an ongoing outage. | Browser acceptance and replay case |
| Can someone decline measurement? | With measurement off, a permitted financing inquiry reached the operational workflow while the funnel remained at baseline. With final inquiry permission unchecked, submission showed an error. | Browser acceptance and consent case |
| What did withdrawal do? | The measured profile’s events were removed, restoring the seed. Domain tests verified suppression before first delivery and marking an already-delivered member suppressed. | Browser acceptance and withdrawal cases |
| Are entry paths usable? | Desktop at 1360 × 900 and thirteen views at 375 × 812 without body overflow. Tab/Enter activated the skip link. ArrowDown, Tab, Space and Enter selected a profile, enabled measurement and advanced the mobile form. | `python tests/browser.py` |
| Is the sample account separate? | Its closing balance remained $18,450 after inquiry activity. Reload retained an inquiry, and reset removed local deliveries and restored the seeded revision. | Browser acceptance and reset case |
| Did the app call a third party? | Zero cross-origin requests and zero uncaught page errors during the local walkthrough. Art, scripts and styles are local project assets. | Browser request/error listeners and HTML content policy |

## Expanded workflow checks

| Interaction tested | Observed result |
| --- | --- |
| Reserve comparison | A $24,000 target, $6,000 opening and $1,500 monthly contribution had a $9,000 six-month gap. A $3,000 repair increased it to $12,000. Twelve steady contributions closed the gap. The chosen scenario remained on the submitted case. |
| Case management | The wrong packet failed validation. The requested worksheet moved the same case back to review. Risk verified it, Marketing completed the handoff, and the first-source report showed 1 accepted / 1 delivered / 1 packet / 1 handoff. |
| Blocked handoff | EX-103 could not complete its handoff while the adapter job needed retry. Engineering replayed it, then Marketing completed the handoff. |
| Budget model | A $2,400 partner-led allocation projected 113 synthetic inquiries. The saved model appeared in Risk preview and the approved edition. This is a modeled number only. |
| Account statement | Filtering January to debits produced one row and a one-transaction CSV. January’s $14,200 closing balance became the starting reserve in the planner. |
| Source and consent | The channel outcome domain test excluded unmeasured and seeded cases, and removed the measured case from results after withdrawal. |

## Earlier release verification

The primary [Vercel production app](https://alder-harbor-banking-demo.vercel.app/) reported READY for the same GitHub [runtime and deployment configuration](https://github.com/grantmaye/alder-harbor-banking-demo/commit/ac1840cba16a7b2900b3e39d12b00852c3019f58). The hosted browser check approved and published edition 2, rejected submission without permission, and placed AH-0001 in Retry needed during the simulated outage. Restore and two replay clicks produced a delivered member with two attempts. Withdrawal returned all funnel stages to baseline. A different fictitious business submitted a financing inquiry with measurement off; AH-0002 was delivered and the funnel remained 120 / 48 / 22. The reviewer session was reset after testing.

The [GitHub Pages demo](https://grantmaye.github.io/alder-harbor-banking-demo/) was opened in a separate cloud browser after Pages reported successful deployment of [the application commit](https://github.com/grantmaye/alder-harbor-banking-demo/commit/acfced1465edb6b627456674f9e4a7f1ed3d8f0f). The live UI published revision 2 after review, rejected an unchecked permission, issued AH-0001 with Retry needed, and showed 121 / 49 / 23. Restore plus two replay clicks left attempts at two and one visible member. Withdrawal returned the funnel to 120 / 48 / 22. Reset returned the site to its starting state. Mobile viewport and cross-origin-request assertions were run locally.

## Seeded, hypothetical and unverified

| Item | Classification | Interpretation |
| --- | --- | --- |
| 120 / 48 / 22 and channel breakdown | Fixed synthetic baseline | Arithmetic fixture. The seeded inquiry ratio is 22 / 120, or 18.3% rounded. It represents no observed visitors. |
| Sample ledger | Fixed synthetic arithmetic | $16,000 opening balance + $3,200 reserve − $750 equipment repair = $18,450. |
| Better conversion, shorter campaign cycles or fewer lost leads | Hypotheses | No real traffic, randomized experiment, cost savings, time savings or conversion lift was measured. |
| Adapter delivery and role enforcement | Executed simulation | In-process records and domain gates. No Salesforce org, verified customer, authenticated staff identity or independent approval evidence. |
| Accessibility, load and production resilience | Unverified | Screen-reader usability, other browser engines, production load, multi-user concurrency and actual provider responses remain outside the observed test. |

## Screenshots

Captured from the acceptance flow using only project fixtures.

- [Desktop banking entry](screenshots/banking.jpg)
- [Mobile banking entry](screenshots/mobile.jpg)
- [Analytics after the measured inquiry](screenshots/analytics.jpg)
- [Operations after successful replay](screenshots/operations.jpg)
- [Saved scenario comparison](screenshots/planner.jpg)
- [Case pipeline](screenshots/pipeline.jpg)

[Run the checks](../README.md#verify) · [Review the contracts](ARCHITECTURE.md)
