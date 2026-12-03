import api, { route } from '@forge/api';

import { fieldToText } from './adf';
import { NightLedgerError, normalizeIssueKey, normalizeProjectKey } from './errors';
import { triageDocument } from './engine/triage';
import type { DeskRow } from './engine/types';

interface IssueFields {
  summary?: string;
  description?: unknown;
  status?: { name?: string };
  comment?: { comments?: Array<{ body?: unknown }> };
}

interface IssueBody {
  key?: string;
  fields?: IssueFields;
}

interface SearchBody {
  issues?: IssueBody[];
  isLast?: boolean;
}

export interface LoadedIssue {
  key: string;
  summary: string;
  description: string;
  status: string;
  comments: string[];
}

async function send(
  path: ReturnType<typeof route>,
  init: { method?: string; body?: string },
): Promise<{ ok: boolean; status: number; text: string; json: unknown }> {
  const response = await api.asUser().requestJira(path, {
    method: init.method ?? 'GET',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: init.body,
  });
  const text = await response.text();
  let json: unknown = null;
  if (text) {
    try {
      json = JSON.parse(text) as unknown;
    } catch {
      json = null;
    }
  }
  return { ok: response.ok, status: response.status, text, json };
}

function failureMessage(status: number, text: string, json: unknown): string {
  const record =
    json && typeof json === 'object'
      ? (json as { errorMessages?: unknown; message?: unknown })
      : null;
  const messages = Array.isArray(record?.errorMessages)
    ? record.errorMessages.filter((item): item is string => typeof item === 'string').join(' ')
    : '';
  const message = typeof record?.message === 'string' ? record.message : '';
  const detail = (messages || message || text).replace(/\s+/g, ' ').trim().slice(0, 300);
  if (status === 401 || status === 403) {
    return `Night Ledger cannot use Jira with this account (${status}). Reinstall the app and accept the Jira read and write scopes. ${detail}`.trim();
  }
  if (status === 404) {
    return 'Night Ledger cannot see that work item. Check the key, and that you can browse the project.';
  }
  return `Jira returned ${status}. ${detail}`.trim();
}

function commentsFrom(fields: IssueFields | undefined): string[] {
  const comments = fields?.comment?.comments ?? [];
  return comments
    .map((comment) => fieldToText(comment.body))
    .map((comment) => comment.trim())
    .filter((comment) => comment.length > 0)
    .slice(-6);
}

export async function fetchIssue(issueKey: string): Promise<LoadedIssue> {
  const key = normalizeIssueKey(issueKey);
  const response = await send(route`/rest/api/3/issue/${key}?fields=summary,description,comment,status`, {});
  if (!response.ok) throw new NightLedgerError(failureMessage(response.status, response.text, response.json));
  const body = response.json as IssueBody | null;
  return {
    key,
    summary: body?.fields?.summary ?? '',
    description: fieldToText(body?.fields?.description),
    status: body?.fields?.status?.name ?? 'Unknown',
    comments: commentsFrom(body?.fields),
  };
}

export async function loadDesk(projectKey: string): Promise<{ projectKey: string; capped: boolean; rows: DeskRow[] }> {
  const key = normalizeProjectKey(projectKey);
  const response = await send(route`/rest/api/3/search/jql`, {
    method: 'POST',
    body: JSON.stringify({
      jql: `project = "${key}" AND resolution = Unresolved ORDER BY updated DESC`,
      maxResults: 12,
      fields: ['summary', 'description', 'status'],
    }),
  });
  if (!response.ok) throw new NightLedgerError(failureMessage(response.status, response.text, response.json));
  const body = (response.json ?? {}) as SearchBody;
  const issues = body.issues ?? [];
  const rows = issues
    .filter((issue): issue is IssueBody & { key: string } => typeof issue.key === 'string' && issue.key.length > 0)
    .map((issue) => {
      const summary = issue.fields?.summary ?? '';
      const description = fieldToText(issue.fields?.description).slice(0, 6000);
      const triage = triageDocument({
        summary,
        description,
        source: 'work-item',
        sourceLabel: issue.key,
      });
      return {
        key: issue.key,
        summary: summary || '(no summary)',
        status: issue.fields?.status?.name ?? 'Unknown',
        call: triage.call,
        callLabel: triage.callLabel,
        className: triage.className,
        exposure: triage.exposure,
        exposureLabel: triage.exposureLabel,
        exposureShort: triage.exposureShort,
        exposureAppearance: triage.exposureAppearance,
        summaryLine: triage.summaryLine,
        missingCount: triage.missing.length,
        nextCheck: triage.playbook[0] ?? '',
      };
    });
  return {
    projectKey: key,
    capped: body.isLast === false,
    rows,
  };
}

export async function postShiftComment(issueKey: string, text: string): Promise<{ id: string; internal: boolean }> {
  const key = normalizeIssueKey(issueKey);
  const adf = {
    body: {
      type: 'doc',
      version: 1,
      content: text.split('\n').map((line) => ({
        type: 'paragraph',
        content: [{ type: 'text', text: line.length > 0 ? line : ' ' }],
      })),
    },
  };
  const internal = await send(route`/rest/api/3/issue/${key}/comment`, {
    method: 'POST',
    body: JSON.stringify({
      ...adf,
      properties: [{ key: 'sd.public.comment', value: { internal: true } }],
    }),
  });
  if (internal.ok) return { id: commentId(internal.json), internal: true };
  if (internal.status === 400) {
    const plain = await send(route`/rest/api/3/issue/${key}/comment`, {
      method: 'POST',
      body: JSON.stringify(adf),
    });
    if (plain.ok) return { id: commentId(plain.json), internal: false };
    throw new NightLedgerError(failureMessage(plain.status, plain.text, plain.json));
  }
  throw new NightLedgerError(failureMessage(internal.status, internal.text, internal.json));
}

function commentId(json: unknown): string {
  const id = json && typeof json === 'object' ? (json as { id?: unknown }).id : undefined;
  if (typeof id !== 'string' || id.length === 0) {
    throw new NightLedgerError('Jira did not return a comment id.');
  }
  return id;
}
