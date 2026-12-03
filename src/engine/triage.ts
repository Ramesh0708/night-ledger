import { CALL_LABEL, CLASS_BY_ID, CLASSES, EXPOSURE } from './classes';
import { extractFacts, FACT_LABEL, guestLabel, REQUIRED_FACTS } from './extract';
import {
  buildReply,
  buildShiftNote,
  exposureReason,
  INTAKE_STEPS,
  playbookFor,
  questionsFor,
  summaryLine,
} from './playbooks';
import { scoreSignals, SIGNALS } from './signals';
import type {
  CallStrength,
  ClassScore,
  DeskFacts,
  ExposureId,
  FactField,
  FactId,
  IncidentClassId,
  TriageResult,
} from './types';

const MAX_TEXT = 8000;

export interface TriageInput {
  summary?: string;
  description?: string;
  comments?: string[];
  source: 'work-item' | 'fictional-preview';
  sourceLabel: string;
}

function corpus(input: TriageInput): { text: string; truncated: boolean } {
  const summary = (input.summary ?? '').trim();
  const description = (input.description ?? '').trim();
  const comments = (input.comments ?? [])
    .map((comment) => comment.trim())
    .filter((comment) => comment.length > 0)
    .slice(-6);
  const text = [
    `Summary: ${summary}`,
    `Description: ${description}`,
    ...comments.map((comment, index) => `Comment ${index + 1}: ${comment}`),
  ].join('\n\n');
  if (text.length <= MAX_TEXT) return { text, truncated: false };
  return { text: text.slice(0, MAX_TEXT), truncated: true };
}

function callStrength(top: number, second: number): CallStrength {
  if (top < 3) return 'insufficient';
  if (second >= top * 0.75) return 'split';
  if (second >= top * 0.45) return 'lean';
  return 'firm';
}

function chooseExposure(call: CallStrength, classId: IncidentClassId | null, text: string, facts: DeskFacts): ExposureId {
  if (call === 'insufficient' || !classId) return 'need-facts';
  const walkLanguage = /\b(walk|walked|oversold|overbooked|overbooking)\b/i.test(text);
  const guestHere = facts.guest === 'arriving' || facts.guest === 'in-house' || facts.guest === 'at-desk';
  if (classId === 'oversell' || walkLanguage) return 'walk-risk';
  if (classId === 'reservation-delivery' && guestHere) return 'walk-risk';
  if (classId === 'payment-folio' && guestHere) return 'guest-waiting';
  if (classId === 'rate-parity') return 'parity-exposure';
  if (classId === 'ari-push' || classId === 'restriction' || classId === 'mapping') return 'silent-loss';
  return 'routine';
}

function factFields(facts: DeskFacts, required: FactId[]): FactField[] {
  const ids: FactId[] = ['property', 'channel', 'stay', 'roomType', 'ratePlan', 'confirmation', 'blockCode'];
  const fields: FactField[] = ids.map((id) => ({
    id,
    label: FACT_LABEL[id],
    value: facts[id],
    required: required.includes(id),
  }));
  fields.push({
    id: 'guest',
    label: 'Guest',
    value: guestLabel(facts.guest),
    required: false,
  });
  return fields;
}

export function triageDocument(input: TriageInput): TriageResult {
  const { text, truncated } = corpus(input);
  const scores: ClassScore[] = CLASSES.map((info) => {
    const hit = scoreSignals(text, SIGNALS[info.id]);
    return { id: info.id, name: info.name, points: hit.points, signals: hit.signals };
  })
    .filter((score) => score.points > 0)
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));

  const call = callStrength(scores[0]?.points ?? 0, scores[1]?.points ?? 0);
  const classId = call === 'insufficient' ? null : scores[0].id;
  const facts = extractFacts(text);
  const exposure = chooseExposure(call, classId, text, facts);
  const exposureCopy = EXPOSURE[exposure];
  const required = classId ? REQUIRED_FACTS[classId] : (['property', 'channel', 'stay'] as FactId[]);
  const missingIds = required.filter((id) => !facts[id]);
  const missing = missingIds.map((id) => FACT_LABEL[id]);
  const playbook = classId ? playbookFor(classId, facts) : INTAKE_STEPS;
  const questions = classId ? questionsFor(classId, missingIds, facts.guest !== 'unknown') : [];
  const reason = exposureReason(call, exposure, call === 'split');

  const result: TriageResult = {
    source: input.source,
    sourceLabel: input.sourceLabel,
    truncated,
    call,
    callLabel: CALL_LABEL[call],
    classId,
    className: classId ? CLASS_BY_ID[classId].name : null,
    owner: classId ? CLASS_BY_ID[classId].owner : null,
    exposure,
    exposureLabel: exposureCopy.label,
    exposureShort: exposureCopy.short,
    exposureAppearance: exposureCopy.appearance,
    exposureReason: reason,
    scores: scores.slice(0, 4),
    facts: factFields(facts, required),
    missing,
    playbook,
    questions,
    propertyReply: '',
    shiftNote: '',
    summaryLine: '',
  };

  result.summaryLine = summaryLine(result);
  result.propertyReply = buildReply({ call, scores, classId, facts, missingLabels: missing, playbook });
  result.shiftNote = buildShiftNote({
    sourceLabel: input.sourceLabel,
    call,
    scores: result.scores,
    classId,
    exposureLabel: exposureCopy.label,
    exposureReason: reason,
    facts,
    missingLabels: missing,
    playbook,
  });
  return result;
}

export function emptyFacts(): DeskFacts {
  return {
    property: null,
    channel: null,
    stay: null,
    roomType: null,
    ratePlan: null,
    confirmation: null,
    blockCode: null,
    guest: 'unknown',
  };
}
