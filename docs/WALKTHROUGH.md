# Interview walkthroughs

Use one browser tab. Begin with **Reset demo → Reset this demo** if the reviewer has explored already. The footer’s **Reviewer guide** also provides directions inside the product.

## Two minutes · demonstrate the handoff

| Time | Do | Say |
| --- | --- | --- |
| 0:00–0:20 | Open Team workspace. Select and save a different sample headline, then request review. | “Marketing can change the message. The live page still shows the previous edition.” |
| 0:20–0:40 | Switch to Risk, preview the copy and disclosure, return, and approve. Switch to Marketing and publish. | “These are simulated roles. The workflow checks the role and the revision state before publication.” |
| 0:40–1:10 | Open Newsletter. Try a sample inquiry, select a business, enable measurement, continue twice, grant inquiry permission and submit. | “Measurement and inquiry permission are separate choices. This receipt identifies one accepted expression of interest.” |
| 1:10–1:35 | Inspect Analytics. Show the three local increments and Newsletter’s row. | “The baseline is illustrative. This interaction added one measured visit, one start and one unique inquiry.” |
| 1:35–2:00 | Open Operations. Show the receipt reference, delivered job and member. | “The same action produced a mock Lead and campaign membership. The reference connects the screens without putting a customer payload in the audit.” |

## Five minutes · demonstrate recovery

| Time | Do | Discussion point |
| --- | --- | --- |
| 0:00–0:35 | Show the banking home, savings and financing choices, and sample account. | “I started with the business owner’s decision. Browsing and viewing a sample balance require no lead capture.” |
| 0:35–1:30 | Edit a headline, request review, preview as Risk, approve and publish as Marketing. | Ask which copy changes Marketing should own and which require approval. True separation of duties requires independent authenticated people. |
| 1:30–1:50 | In Operations switch to Engineering and select Simulate outage. Return to studio and follow Newsletter. | “Campaigns and inquiries can keep working when delivery is unavailable.” |
| 1:50–2:45 | Enable measurement, review the summary and try submitting without the final permission. Then check it and submit. | Show the validation message. The receipt now says Retry needed. The inquiry exists locally and the CRM has zero records. |
| 2:45–3:25 | Inspect Analytics and Operations. Restore the adapter and replay the job twice. | “The funnel counts accepted interest. Delivery is a separate outcome. Recovery produces one Lead and one CampaignMember. The second replay leaves attempts at two.” |
| 3:25–4:05 | Return through Partner. Repeat the same profile, product and edition with measurement. | The reference is reused. Newsletter retains first attribution. Visits and starts increase while unique inquiries and membership stay flat. |
| 4:05–4:40 | From the receipt, withdraw permission and check Analytics and Operations. | Local events for this profile disappear, the member is suppressed, and replay cannot reactivate it. The fixed baseline remains. |
| 4:40–5:00 | Show the brief and evidence table. | “This is a working synthetic prototype. For production, I would agree on the consent definition, independently enforced roles, durable delivery and organization-specific Salesforce mapping with Marketing, Risk and the CRM owner.” |

**Close with a working question.** Which decision should the funnel inform, and who owns reconciliation when a permitted inquiry reaches the website but fails delivery to CRM?
