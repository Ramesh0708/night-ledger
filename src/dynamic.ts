import { triageDocument } from './engine/triage';
import { toErrorMessage } from './errors';
import { fetchIssue } from './jira';

interface StatusPayload {
  extension?: {
    issue?: {
      key?: string;
    };
  };
}

function lozenge(label: string, type: string) {
  return {
    status: {
      type: 'lozenge',
      value: { label, type },
    },
  };
}

export async function issueContextStatus(payload?: StatusPayload) {
  const issueKey = payload?.extension?.issue?.key;
  if (!issueKey) return lozenge('Desk', 'default');
  try {
    const issue = await fetchIssue(issueKey);
    const triage = triageDocument({
      summary: issue.summary,
      description: issue.description,
      comments: issue.comments,
      source: 'work-item',
      sourceLabel: issue.key,
    });
    return lozenge(triage.exposureShort, triage.exposureAppearance);
  } catch (err) {
    console.error(toErrorMessage(err));
    return lozenge('Unread', 'default');
  }
}
