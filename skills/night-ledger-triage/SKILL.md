---
name: night-ledger-triage
description: Triage a hotel revenue-system incident on a Jira work item, or return the playbook for one of the eight incident classes, including the missing facts and the next check.
allowed-tools: triage-issue explain-playbook post-shift-note
---

# Night Ledger triage

Use this skill when someone needs a call on a hotel revenue-system incident, or the playbook for a class of incident. The classes and the exposure rules are in `references/classes.md`.

## Triage a work item

1. Call `triage-issue`. Pass `issueKey` when the user names one. Leave it empty when a Jira work item is already open.
2. Do not pass `sampleId` unless the user asked for a fictional preview.
3. If `ok` is false, tell the user the `error` and stop.
4. If `fictional` is true, say the result is a fictional preview and that nothing was written.
5. Read `triage.call`:
   - `insufficient`: say there is not enough to call a class. Ask the questions in the payload. Do not choose a class.
   - `split`: name both classes in `triage.scores`. Say the leading class is not settled.
   - `lean` or `firm`: name `triage.className`, `triage.exposureLabel`, and `triage.owner`.
6. Lead with `speech`. Then list `triage.playbook`. Then list `triage.missing`.
7. Do not add a price, confirmation number, property, channel, time saved, or revenue figure that is not in the payload. Signal points are phrase counts, not a probability.

## Explain a playbook without a work item

1. Call `explain-playbook` with `classId` set to the class the user named.
2. If `playbook.recognized` is false, show `playbook.speech` and do not guess a class.
3. Say this is the general playbook, not a call on a work item.

## Post the shift note

1. Do this only after the user explicitly agrees to post.
2. Call `post-shift-note` with the work item key and `confirm` true.
3. The comment body is the app's shift note. Do not send your own wording.
4. Tell the user the comment id from the result, and whether it was marked internal.
