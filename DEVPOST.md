# Devpost paste

Project name: **Night Ledger**

Tagline: **The shift desk for hotel revenue-system incidents in Jira.**

Category: **Apps for Specialized Industries**

Bonus prizes to select:

- Best Agents — Rovo / Assignable agents
- Best app with Atlassian MCP

Do not select Teamwork Graph. Select the Marketplace bonus only if `HUMAN-CHECKLIST.md` is done and you have a listing link or a review ticket.

Built with: Atlassian Forge, UI Kit, TypeScript, Jira Cloud REST API, Rovo.

## Inspiration

I have spent the last few years on a support desk for hotel revenue-management software. The work arrives as Jira tickets, and the ticket almost never names the failure. It says the rates look wrong, or a guest cannot book, or a reservation is missing. Before anyone can help the property, someone has to reconstruct the property, the channel, the stay dates, the room type, the rate plan, and whether a guest is already at the desk. The next person on shift then asks the same questions again.

A generic "triage this issue" bot does not know that a parity break on a sell-out weekend is a different job from an ARI push, a minimum stay the property did not set, a booking that never landed, an oversell, a group block that was not released, a bad room-type map, or a virtual card the folio will not take. That is the job. Night Ledger is the desk I wanted on the work item.

## What it does

Night Ledger is a Forge app on Jira. On a work item it reads the summary, the description, and the latest comments. It returns:

- one of eight classes, or an explicit "not enough to call" when the text does not support one
- an exposure label: walk risk, guest waiting, parity exposure, silent loss, routine, or need facts
- the facts it could read and the facts still missing
- the next checks for that class, filled in with the property, channel, and dates when they are present
- a reply the analyst can send to the property, which says the first check is not done yet
- a shift note, posted as a comment only when the analyst asks

A project page lists the unresolved work items it can see, with the same call, so a shift lead can scan a queue. A Rovo agent, Night Ledger, can triage the open work item, explain a playbook with no work item in front of it, and post the shift note after the person agrees. The same three actions are a Rovo skill and are exposed as MCP tools.

The classifier is deterministic. The same text produces the same call. Signal points are counts of phrases in the work item. They are not a probability, and the app does not invent a price, a confirmation number, or a time saved. If two classes are both supported, the call is split and the note says so. Fictional previews are labeled as fictional and are not written back to Jira.

It does not change rates, inventory, or reservations.

## How we built it

TypeScript on Forge, UI Kit (`render: native`) for the issue panel, the issue context, and the project page. The resolver and the Rovo actions call the Jira REST API with `@forge/api` as the current user: get issue, the enhanced JQL search, and add comment. Search requests the summary, description, and status fields explicitly, because the current search resource returns ids only when fields are omitted.

The classifier, the playbooks, and the fictional samples live in `src/engine` and are covered by tests. The agent prompt tells Rovo to call `triage-issue` before naming a class, to stop when the call is insufficient, and to pass `confirm: true` only after the person agrees to post. `post-shift-note` ignores any wording the model might want to add. The comment body is the shift note the app composed.

No Forge LLM API is called. Rovo is the conversation. The app is the call.

The manifest declares `rovo:agent`, `action`, `rovo:skill`, and `rovo:mcp`, which is the technology requirement for the two bonus prizes above, on top of the Jira modules required to be a Forge app.

## Challenges

The useful failure mode was the thin ticket. A model will happily invent a class for "rates look weird". The action returns "not enough to call", and the prompt tells the agent to stop there. That was harder to hold than the happy path.

Jira's comment API is not the same on Jira Software and Jira Service Management. The post tries the service-desk internal flag, and if Jira rejects it, posts a normal comment and says which one happened.

The enhanced issue search returns ids only unless the request names fields. A desk that forgot that would render blank rows and look like it had loaded.

Forge LLM calls are optional, off by default, and billed to the app owner. Codegeist does not provide credits. The playbooks had to stand on their own.

`app.rovo` is documented as required from 5 January 2027 for skill and MCP modules, and the Forge CLI current at build time rejects that property as unknown. The manifest matches the CLI that ships today. The README has the block to add if a later CLI demands it. The contest deadline is before that enforcement date.

## Accomplishments that we're proud of

A work item with no incident language stays unclassified. A work item that supports two classes is reported as a split, not smoothed into one. The shift note says what is already known so the next person does not ask for it again, and it says the checks are not done. The fictional previews let a judge see every class without a real hotel on the site.

## What we learned

The first useful thing on a revenue-system ticket is not a summary. It is the missing fact. A playbook that names "the channel" when the channel was not in the ticket is more honest than one that fills the gap.

## What's next

- A per-customer map of property codes and channel codes, so the gazetteer is not the four fictional hotels in the demo.
- Jira Service Management request types, so the desk can sit on the queue the hotel already uses.
- Writing a label or a field only after a person confirms the call. The app does not write those today.
- Not the Teamwork Graph, until there is a real object in the customer's graph worth connecting. Connecting a demo object for the bonus would not help the desk.

## Technology requirement

This is a Forge app. `manifest.yml` declares Jira modules (`jira:issuePanel`, `jira:issueContext`, `jira:projectPage`) and Rovo modules (`rovo:agent`, `action`, `rovo:skill`, `rovo:mcp`). Functions are TypeScript handlers. The UI is Forge UI Kit. Jira is read and written only through `@forge/api` and the Jira Cloud REST API, as the user who is looking at the work item, with the `read:jira-work` and `write:jira-work` scopes.
