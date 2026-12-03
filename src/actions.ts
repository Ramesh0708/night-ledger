import { explainClass, type PlaybookExplanation } from './engine/explain';
import { findSample } from './engine/samples';
import { triageDocument } from './engine/triage';
import type { TriageResult } from './engine/types';
import { toErrorMessage } from './errors';
import { fetchIssue, postShiftComment } from './jira';

export interface ActionPayload {
  issueKey?: string;
  sampleId?: string;
  classId?: string;
  confirm?: boolean | string;
  context?: {
    jira?: {
      issueKey?: string;
    };
  };
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  fictional?: boolean;
  speech?: string;
  triage?: TriageResult;
  commentId?: string;
  internal?: boolean;
  playbook?: PlaybookExplanation;
}

function speechFor(triage: TriageResult): string {
  const preamble =
    triage.source === 'fictional-preview'
      ? 'This is a fictional preview. Nothing was read from Jira and nothing was written.'
      : `Work item ${triage.sourceLabel}.`;
  const missing = triage.missing.length > 0 ? `Still missing: ${triage.missing.join(', ')}.` : 'No required fact is missing for this class.';
  return [
    preamble,
    triage.summaryLine,
    triage.exposureReason,
    triage.owner ? `Owner: ${triage.owner}` : 'No owner until the class is known.',
    missing,
    `First check: ${triage.playbook[0] ?? 'Ask the property what they can see.'}`,
    'Do not add prices, confirmation numbers, properties, or time saved that are not in this payload.',
  ].join('\n');
}

function issueKeyFrom(payload: ActionPayload): string {
  return payload.issueKey || payload.context?.jira?.issueKey || '';
}

export async function triageIssue(payload: ActionPayload = {}): Promise<ActionResult> {
  try {
    if (payload.sampleId && payload.sampleId.trim().length > 0) {
      const sample = findSample(payload.sampleId);
      if (!sample) {
        return { ok: false, error: 'That fictional preview id is not one of the built-in samples.' };
      }
      const triage = triageDocument({
        summary: sample.summary,
        description: sample.description,
        comments: sample.comments,
        source: 'fictional-preview',
        sourceLabel: `Fictional preview: ${sample.title}`,
      });
      return { ok: true, fictional: true, speech: speechFor(triage), triage };
    }
    const issueKey = issueKeyFrom(payload);
    if (!issueKey) {
      return { ok: false, error: 'Pass a work item key, or call this from an open Jira work item.' };
    }
    const issue = await fetchIssue(issueKey);
    const triage = triageDocument({
      summary: issue.summary,
      description: issue.description,
      comments: issue.comments,
      source: 'work-item',
      sourceLabel: issue.key,
    });
    return { ok: true, fictional: false, speech: speechFor(triage), triage };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function explainPlaybook(payload: ActionPayload = {}): Promise<ActionResult> {
  try {
    const playbook = explainClass(payload.classId);
    return { ok: true, fictional: false, speech: playbook.speech, playbook };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function postShiftNote(payload: ActionPayload = {}): Promise<ActionResult> {
  try {
    const confirmed = payload.confirm === true || payload.confirm === 'true';
    if (!confirmed) {
      return {
        ok: false,
        error: 'Refused. Ask the user to agree, then call again with confirm set to true. Night Ledger will not post a comment without that.',
      };
    }
    const issueKey = issueKeyFrom(payload);
    if (!issueKey) {
      return { ok: false, error: 'Pass the work item key to post on.' };
    }
    const issue = await fetchIssue(issueKey);
    const triage = triageDocument({
      summary: issue.summary,
      description: issue.description,
      comments: issue.comments,
      source: 'work-item',
      sourceLabel: issue.key,
    });
    const posted = await postShiftComment(issue.key, triage.shiftNote);
    const where = posted.internal
      ? 'The comment was marked internal for Jira Service Management.'
      : 'The comment is a normal Jira comment. This request did not keep an internal flag, which is what happens on Jira Software.';
    return {
      ok: true,
      fictional: false,
      commentId: posted.id,
      internal: posted.internal,
      triage,
      speech: `Posted the shift note on ${issue.key} as comment ${posted.id}. ${where} Rates, inventory, and reservations were not changed.`,
    };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}
