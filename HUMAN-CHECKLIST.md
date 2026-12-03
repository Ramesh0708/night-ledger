# What you still have to do

The repo does not contain an Atlassian login, an app id you own, a YouTube video, or a Marketplace listing. Judges cannot install the app until the production installation link exists. Deadline on the rules page: **Tuesday 22 December 2026, 12:00 pm Pacific Time**, which is **1:30 am India Standard Time on Wednesday 23 December 2026**.

## Before you submit

- [ ] Read the rules at <https://codegeist2026.devpost.com/rules>, including eligibility. The excluded places listed there include Brazil, Quebec, Russia, Belarus, Crimea, Cuba, Iran, North Korea, Syria, Sudan, and Myanmar. Confirm you are at least the age of majority where you live. India is not in that excluded list. This checklist cannot confirm that for you.
- [ ] Join the hackathon on Devpost with your own account, as an individual entry unless you decide otherwise.
- [ ] Create an Atlassian API token: <https://id.atlassian.com/manage-profile/security/api-tokens>. Do not paste the token into Devpost, git, or chat.
- [ ] `forge login`
- [ ] `forge register night-ledger` once. Confirm `app.id` in `manifest.yml` is no longer the all-zero placeholder.
- [ ] `forge site provision` or use a cloud site you already administer.
- [ ] `forge deploy` then `forge install` as in the README. Accept `read:jira-work` and `write:jira-work`.
- [ ] On that site, create four work items from the paste blocks in the README: parity, reservation tonight, oversell, and the thin ticket "rates look weird". Put the text in the **description**.
- [ ] Open the Night Ledger project page, the Revenue desk context, and the Night Ledger issue panel. Post one shift note and confirm the comment appears.
- [ ] Open Rovo Chat from that work item, choose the Night Ledger agent, and ask it to triage the open work item. Then ask it not to post until you say so. Then agree, and confirm a second comment only if you meant to post again.
- [ ] `forge deploy --environment production`
- [ ] In the developer console (<https://developer.atlassian.com/console/myapps/>) set Distribution to **Sharing**, product **Jira only**, and copy the installation link. Do not choose "Sharing within organization". Do not add `app.licensing`.
- [ ] Install that production link on a site the way a judge will, or at least open the install screen and confirm it lists Jira and the two scopes.
- [ ] Leave Rovo available on the judge instructions. The Codegeist provisioned site includes Rovo. Say that in the Devpost testing instructions.

## Devpost form

- [ ] Project name: Night Ledger
- [ ] Paste `DEVPOST.md` into the inspiration, what it does, how you built it, challenges, accomplishments, what you learned, and what's next. Edit anything that is not how you want to say it. Do not add a time saved, a revenue figure, or a customer name. None of those were measured.
- [ ] Category: Apps for Specialized Industries
- [ ] Bonus: Best Agents — Rovo / Assignable agents
- [ ] Bonus: Best app with Atlassian MCP
- [ ] Technology requirement: the paragraph at the bottom of `DEVPOST.md`
- [ ] Testing instructions: the install link, plus "Install on Jira. Open a work item, open the Night Ledger panel, and use the fictional preview if the site has no hotel tickets. Rovo Chat → Browse agents → Night Ledger, from the work item."
- [ ] App id: the UUID in `app.id` after `forge register`. The Devpost form wants the installation link more than the id. Provide the id if a field asks for it.

## Demo video

Required. Public YouTube. Under five minutes. Judges are not required to watch past five. No copyrighted music. No third-party trademarks in the video. The sample hotels and channels are fictional for that reason. Do not show a real property, a real guest, or a real confirmation.

Shot list:

1. One sentence: hotel revenue tickets do not name the failure, and the next shift asks again. (About 20 seconds.)
2. The Night Ledger project page with the fictional work items. Point at walk risk versus need facts. (About 40 seconds.)
3. Open the parity work item. Show the Revenue desk lozenge, then the panel: class, facts, playbook, reply, shift note. Say the first check is not done. (About 70 seconds.)
4. Open "rates look weird". Show that it refuses to call a class. (About 30 seconds.)
5. Post the shift note on the parity work item and show the comment. (About 30 seconds.)
6. Rovo Chat, Night Ledger, "Triage the work item I have open." Then the playbook question with no claim that a check was already run. (About 60 seconds.)
7. Close on what it does not do: it does not change a rate, and it does not invent a number. (About 20 seconds.)

- [ ] Upload the video as public on YouTube.
- [ ] Paste the URL into the Devpost form.
- [ ] Watch it once with the sound off and confirm the product is visible.

## MCP, if you show it

You do not have to demo MCP for the module to be in the app. If you want it in the video or the testing notes:

- [ ] As a site admin, enable the app's tools under Atlassian Administration → Apps → Sites → your site → Connected apps → this app.
- [ ] The URL is `https://mcp.atlassian.com/forge/<uuid-from-app.id>`.
- [ ] Say that `post-shift-note` refuses unless `confirm` is true.

## Marketplace bonus — read this before you tick it

Atlassian's distribution docs say an app that has been submitted for Marketplace listing, or that has a license in the manifest, **cannot** be shared with an installation link. Judges must have an installation link. Losing that link can make the entry fail the main requirement, which is worth more than the bonus.

- [ ] Get the judge installation link working first, with licensing left off.
- [ ] Only then decide whether to submit for listing. If you do, keep a copy of the review ticket URL.
- [ ] Do not turn on `app.licensing` in the manifest.
- [ ] Partner and listing steps start at <https://developer.atlassian.com/platform/marketplace/listing-forge-apps/>. The contest bonus asks for the listing URL or the Marketplace review ticket. This repo cannot create either.

## Do not claim

- [ ] A measured time saved, a revenue impact, or a count of tickets from a real employer. Those numbers are not in this project.
- [ ] Teamwork Graph. It is not integrated.
- [ ] That a fictional preview wrote to Jira. It does not.
- [ ] A real hotel brand, channel vendor, or guest in the video or the Devpost text.
