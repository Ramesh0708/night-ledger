import { CLASS_BY_ID, CLASSES, resolveClassId } from './classes';
import { emptyFacts } from './triage';
import { playbookFor } from './playbooks';
import type { IncidentClassId } from './types';

export interface PlaybookExplanation {
  recognized: boolean;
  classId: IncidentClassId | null;
  className: string | null;
  summary: string | null;
  owner: string | null;
  steps: string[];
  classes: Array<{ id: IncidentClassId; name: string; summary: string }>;
  speech: string;
}

export function explainClass(rawClassId: string | null | undefined): PlaybookExplanation {
  const classId = resolveClassId(rawClassId);
  const classes = CLASSES.map((info) => ({ id: info.id, name: info.name, summary: info.summary }));
  if (!classId) {
    const lines = classes.map((info) => `- ${info.name} (${info.id}): ${info.summary}`);
    return {
      recognized: false,
      classId: null,
      className: null,
      summary: null,
      owner: null,
      steps: [],
      classes,
      speech: [
        rawClassId
          ? `Night Ledger does not have a class called "${rawClassId.trim()}".`
          : 'Night Ledger has eight incident classes.',
        'This is the general list, not a call on a work item.',
        ...lines,
      ].join('\n'),
    };
  }

  const info = CLASS_BY_ID[classId];
  const steps = playbookFor(classId, emptyFacts());
  return {
    recognized: true,
    classId,
    className: info.name,
    summary: info.summary,
    owner: info.owner,
    steps,
    classes,
    speech: [
      `${info.name}: ${info.summary}`,
      `Owner: ${info.owner}`,
      'This is the general playbook, not a call on a work item. Facts that were not supplied are named as "the property" or "the channel".',
      ...steps.map((step, index) => `${index + 1}. ${step}`),
    ].join('\n'),
  };
}
