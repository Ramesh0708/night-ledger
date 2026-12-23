# Night Ledger

Night Ledger is a Forge app for the hotel revenue desk. A work item that says "rates look wrong" is not yet an incident. The app reads the summary, description, and latest comments, then returns a class, an exposure, the facts still missing, a playbook, a reply to the property, and a shift note. It does not change rates, inventory, or reservations. A comment is posted only when someone asks for it.

The properties, channels, and confirmation numbers in this repo are fictional. Do not paste a real hotel, a real guest, or a real confirmation into a demo.

## Category

Submit to **Apps for Specialized Industries**.

The brief asks that category to turn insider knowledge into a product for a field the builder knows. This one is hospitality revenue operations: rate parity, ARI pushes, restrictions, reservation delivery, oversells, group blocks, mapping, and payment or folio. Those are the incidents a revenue-system support desk actually sorts.

Apps for Software Teams is the category whose own examples are code review, deployment awareness, and generic issue triage. A general Jira triage app sits in that crowd. Night Ledger is the hospitality desk, not that app.

A submission can win one grand prize and one bonus prize. This app is eligible for:

- **Best Agents — Rovo / Assignable agents**, because it declares `rovo:agent` plus `action` modules, and a `rovo:skill` those actions implement.
- **Best app with Atlassian MCP**, because it declares `rovo:mcp` and exposes the same actions as tools.

It does not use the Teamwork Graph API. Do not tick that bonus. Do not tick the Marketplace bonus unless you have a listing link or a Marketplace review ticket, and read the warning in `HUMAN-CHECKLIST.md` first. A Marketplace submission can remove the installation link judges need.

Forge LLM APIs are not called. Codegeist does not provide LLM credits, and those APIs bill the app owner when used. Rovo supplies the conversation. The class, the exposure, and the playbook come from the app.

## What is installed

| Surface | Where it appears |
| --- | --- |
| Project page `Night Ledger` | Jira project navigation, and the left navigation in a Jira Service Management project |
| Issue context `Revenue desk` | Right side of a work item. The lozenge is the exposure. |
| Issue panel `Night Ledger` | The work-item apps menu. Atlassian shows this button to people who can edit the work item. |
| Rovo agent `Night Ledger` | Rovo Chat, Browse agents. Use it from a work item. |
| MCP tools | `https://mcp.atlassian.com/forge/<app-uuid>` after an admin enables them |

The project page reads the summary and description of the 12 most recently updated unresolved work items. The panel and the agent also read the latest comments. Put the incident in the description when you record the demo, or the page and the panel can disagree.

## Fictional gazetteer

These names are built in so a demo ticket can be read without a real property extract. Any other property is used only when the work item states a property code.

| Property | Code |
| --- | --- |
| The Marlowe | MAR-01 |
| Harbor & Pine | HBR-014 |
| Cedar House | CED-7 |
| Glass Wharf Inn | GLW-2 |

Channels: Northstar, Coastline, Staywell, Wharfbook. The fictional property system in the sample tickets is LedgerStay.

## Check the app on your machine

Node.js 20 or later. The `nodejs24.x` line in `manifest.yml` is the Forge runtime, not your laptop.

```bash
npm install
npm test
npm run lint
npm run demo
npm run forge:check
```

`npm test` runs the classifier against the fictional incidents. `npm run lint` is `tsc --noEmit`. `npm run demo` prints each sample's call. `npm run forge:check` validates `manifest.yml` with `@forge/manifest` and runs the Forge client-side linters.

`forge lint` and `forge deploy` on Forge CLI 16 also ask for `forge login`, because those commands are tied to an app id. Run them after the login step below. There is no Atlassian account in this repo, so those two commands were not run here.

## Register, deploy, and install

Use your own Atlassian account. Create an API token at <https://id.atlassian.com/manage-profile/security/api-tokens>. Name it something like `codegeist26`. The token is a secret. Do not commit it and do not put it in the Devpost form.

```bash
npm install -g @forge/cli
forge --version
forge login
```

`forge login` asks for your email and the token.

If the CLI stops and asks about usage analytics, either answer the prompt or set it once:

```bash
forge settings set usage-analytics false
```

Register this source tree as your app. Do this once. A second `forge register` creates a different app id and disconnects the first one.

```bash
forge register night-ledger
```

That rewrites `app.id` in `manifest.yml`. Keep that id.

Codegeist gives you a provisioned development site with Jira, Confluence, Jira Service Management, and Rovo. From the contest resources:

```bash
forge site provision
```

You can press Ctrl+C. Provisioning continues. Run `forge site provision` again to see the site URL. You can only have one provisioned site at a time.

Deploy, then install onto that site. Deploy before install. The first install is not an upgrade.

```bash
forge deploy
forge install --product jira --demo-site --confirm-scopes --non-interactive
```

`--confirm-scopes` accepts the `read:jira-work` and `write:jira-work` scopes for that install. If you prefer to confirm them yourself, drop `--confirm-scopes` and `--non-interactive` and answer the prompts.

If you are not using the provisioned site:

```bash
forge install --product jira --site your-site.atlassian.net
```

Replace `your-site.atlassian.net` with the site hostname only, not `https://`.

After you change the manifest, scopes, or modules:

```bash
forge deploy
forge install --upgrade --product jira --demo-site --confirm-scopes --non-interactive
```

Or, for your own site:

```bash
forge install --upgrade --product jira --site your-site.atlassian.net
```

`--upgrade` without a target upgrades the installation. Use it when the app is already installed. Do not use it for the first install.

Logs, if a function fails:

```bash
forge logs --environment development
```

## Use it

1. Open the Jira project and the **Night Ledger** page. Unresolved work items are listed with an exposure and the next check. Counts on that page are only for the rows shown. If Jira has more than 12 unresolved work items, the page says so.
2. Open a work item. **Revenue desk** on the right is the short call.
3. Open the **Night Ledger** issue panel for the facts, the playbook, the reply, and the shift note.
4. The selector **This work item** reads Jira. **Fictional preview** runs one of the built-in tickets and writes nothing.
5. **Post shift note** adds the note as a comment. On Jira Service Management the request is marked internal when Jira accepts that property. On Jira Software the same request is a normal comment. The button does nothing to rates or reservations. It is disabled during a fictional preview.
6. In Rovo Chat, choose **Browse agents**, then **Night Ledger**. Suggested prompts:
   - Triage the work item I have open
   - What should I check for a rate parity breach?
   - Draft the shift note and wait for me to confirm
7. The agent will not post until you agree. Posting from chat calls `post-shift-note` with `confirm` true. The comment text is the app's note, not a paragraph the model invented.

Atlassian has said some Rovo agents in this style only behave correctly from a work item, not from the board or project settings. Start the chat from the work item you want read.

## Work items to paste

Create a work item and paste one block into the description.

Parity, firm call:

```text
Northstar is showing Deluxe King BAR at The Marlowe (MAR-01) for 18-19 December below the priced rate. That weekend is a sell-out. The public price is lower than the rate plan in our system. This is a parity break.
```

Reservation missing, guest due, walk risk:

```text
Guest arriving tonight. Staywell confirmation NW-44198 is not in the PMS. The booking never landed in LedgerStay for Cedar House (CED-7). Guest is due at the desk.
```

Oversell:

```text
Saturday house count at Glass Wharf Inn (GLW-2) is oversold by the rooms we can see on the board. A walk is likely if we do not stop sale. Negative availability on the Harbor Suite.
```

Not enough to call:

```text
rates look weird
```

The issue panel's fictional preview list has these plus an ARI push, a restriction, a mapping failure, a virtual card at the desk, a split between parity and a failed push, and a group block that was not released.

## MCP

The `rovo:mcp` module exposes `triage-issue`, `explain-playbook`, and `post-shift-note`. External access is off until a site admin turns the tools on:

Atlassian Administration → Apps → Sites → your site → Connected apps → Night Ledger → enable the tools.

The client URL is:

```text
https://mcp.atlassian.com/forge/<uuid>
```

`<uuid>` is the part of `app.id` after `ari:cloud:ecosystem::app/`. Connecting opens an OAuth screen. The caller can only do what that user can do in Jira. `post-shift-note` still refuses unless `confirm` is true.

## Share an installation link with judges

Judges install from a production installation link, not from your development install. From Atlassian's distribution docs:

1. Deploy production.

   ```bash
   forge deploy --environment production
   ```

2. Open <https://developer.atlassian.com/console/myapps/> and select the app.
3. Open **Distribution**. Under distribution controls, choose **Edit**.
4. Choose **Sharing** (anyone with the link). **Sharing within organization** only works for people in an organization you belong to. Judges will not be in that organization. Do not choose it for the contest link.
5. Select **Jira** as the Atlassian app. This app does not install into Confluence. Do not require Confluence.
6. Save, and copy the installation link.

Leave licensing off. The manifest has no `app.licensing` block. Atlassian says an app with a license in the manifest, or an app already submitted for Marketplace listing, cannot be shared with an installation link.

There is a full judge checklist, a video shot list, and the Marketplace warning in `HUMAN-CHECKLIST.md`. The Devpost paste is `DEVPOST.md`.

## If a later CLI says `app.rovo` is required

Forge CLI 16.0.0, the current CLI when this was written, rejects `app.rovo` as an unknown property. Atlassian's docs say that from 5 January 2027 a deploy of an app with `rovo:skill` or `rovo:mcp` must include it. The contest deadline is before that date. Deploy with the manifest as it is.

If a newer CLI refuses the deploy because `app.rovo` is missing, add this under `app:` and deploy again:

```yaml
  rovo:
    tag: nledger
    description: Triage hotel revenue-system incidents in Jira
    keywords:
      - hotel
      - revenue
      - parity
      - oversell
```

`tag` is 7 characters (limit 8). The description is 45 characters (limit 100). The keywords together are 26 characters (limit 50).

## Layout

```text
manifest.yml                 Forge modules
src/index.ts                 function exports
src/resolver.ts              UI resolver
src/actions.ts               Rovo and MCP actions
src/jira.ts                  Jira reads, search, comments
src/engine/                  classifier, playbooks, fictional samples
src/frontend/                UI Kit issue panel, context, project page
skills/night-ledger-triage/  Rovo skill
resources/agent/prompts/     Rovo agent prompt
```

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
