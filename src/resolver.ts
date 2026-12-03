import Resolver from '@forge/resolver';

import { findSample, sampleOptions } from './engine/samples';
import { triageDocument } from './engine/triage';
import type { TriageResult } from './engine/types';
import { toErrorMessage } from './errors';
import { fetchIssue, loadDesk, postShiftComment } from './jira';

const resolver = new Resolver();

function issueKeyFrom(context: { extension?: { issue?: { key?: string } }; issueKey?: string } | undefined): string {
  return context?.extension?.issue?.key || context?.issueKey || '';
}

function projectKeyFrom(context: { extension?: { project?: { key?: string } }; projectKey?: string } | undefined): string {
  return context?.extension?.project?.key || context?.projectKey || '';
}

resolver.define('listSamples', () => ({
  ok: true as const,
  samples: sampleOptions(),
}));

resolver.define('triage', async ({ payload, context }) => {
  try {
    const sampleId = typeof payload?.sampleId === 'string' ? payload.sampleId.trim() : '';
    if (sampleId) {
      const sample = findSample(sampleId);
      if (!sample) return { ok: false as const, error: 'That fictional preview is not one of the built-in samples.' };
      const triage: TriageResult = triageDocument({
        summary: sample.summary,
        description: sample.description,
        comments: sample.comments,
        source: 'fictional-preview',
        sourceLabel: `Fictional preview: ${sample.title}`,
      });
      return { ok: true as const, triage };
    }
    const issueKey = issueKeyFrom(context);
    if (!issueKey) return { ok: false as const, error: 'Open a Jira work item, or pick a fictional preview.' };
    const issue = await fetchIssue(issueKey);
    const triage = triageDocument({
      summary: issue.summary,
      description: issue.description,
      comments: issue.comments,
      source: 'work-item',
      sourceLabel: issue.key,
    });
    return { ok: true as const, triage };
  } catch (err) {
    return { ok: false as const, error: toErrorMessage(err) };
  }
});

resolver.define('postShiftNote', async ({ context }) => {
  try {
    const issueKey = issueKeyFrom(context);
    if (!issueKey) return { ok: false as const, error: 'Open a Jira work item before posting the shift note.' };
    const issue = await fetchIssue(issueKey);
    const triage = triageDocument({
      summary: issue.summary,
      description: issue.description,
      comments: issue.comments,
      source: 'work-item',
      sourceLabel: issue.key,
    });
    const posted = await postShiftComment(issue.key, triage.shiftNote);
    const detail = posted.internal
      ? `Comment ${posted.id} was marked internal for Jira Service Management.`
      : `Comment ${posted.id} is a normal Jira comment. Jira Software keeps it visible to people who can see the work item.`;
    return { ok: true as const, commentId: posted.id, internal: posted.internal, detail };
  } catch (err) {
    return { ok: false as const, error: toErrorMessage(err) };
  }
});

resolver.define('desk', async ({ context }) => {
  try {
    const projectKey = projectKeyFrom(context);
    if (!projectKey) return { ok: false as const, error: 'Open Night Ledger from a Jira project.' };
    const desk = await loadDesk(projectKey);
    return { ok: true as const, ...desk };
  } catch (err) {
    return { ok: false as const, error: toErrorMessage(err) };
  }
});

export const handler = resolver.getDefinitions();
