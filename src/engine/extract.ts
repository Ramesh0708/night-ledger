import type { DeskFacts, FactId, GuestSituation, IncidentClassId } from './types';

interface NamedEntry {
  name: string;
  pattern: RegExp;
}

const PROPERTIES: Array<NamedEntry & { code: string }> = [
  { name: 'The Marlowe', code: 'MAR-01', pattern: /the marlowe|\bMAR-01\b/i },
  { name: 'Harbor & Pine', code: 'HBR-014', pattern: /harbor\s*&\s*pine|\bHBR-014\b/i },
  { name: 'Cedar House', code: 'CED-7', pattern: /cedar house|\bCED-7\b/i },
  { name: 'Glass Wharf Inn', code: 'GLW-2', pattern: /glass wharf|\bGLW-2\b/i },
];

const CHANNELS: NamedEntry[] = [
  { name: 'Northstar', pattern: /\bnorthstar\b/i },
  { name: 'Coastline', pattern: /\bcoastline\b/i },
  { name: 'Staywell', pattern: /\bstaywell\b/i },
  { name: 'Wharfbook', pattern: /\bwharfbook\b/i },
];

const ROOM_TYPES: NamedEntry[] = [
  { name: 'Deluxe King', pattern: /deluxe king/i },
  { name: 'Harbor Suite', pattern: /harbor suite/i },
  { name: 'Standard Queen', pattern: /standard queen/i },
  { name: 'Loft', pattern: /\bloft room\b/i },
  { name: 'Standard rooms', pattern: /standard rooms/i },
];

const RATE_PLANS: NamedEntry[] = [
  { name: 'BAR', pattern: /\bBAR\b/ },
  { name: 'CORP', pattern: /\bCORP\b|\bcorporate rate\b/i },
  { name: 'LFT-NR', pattern: /\bLFT-NR\b/ },
];

const STAY_PATTERNS: RegExp[] = [
  /\b\d{4}-\d{2}-\d{2}(?:\s*(?:to|through|-|–)\s*\d{4}-\d{2}-\d{2})?\b/,
  /\b\d{1,2}\s*[-–]\s*\d{1,2}\s+December\b/i,
  /\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:\s*[-–]\s*\d{1,2})?\b/i,
  /\barriving tonight\b/i,
  /\barriving today\b/i,
  /\bnext 14 days\b/i,
  /\bthis weekend\b/i,
  /\b(?:tonight|today|Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday)\b/i,
];

function firstNamed(text: string, entries: NamedEntry[]): string | null {
  let best: { name: string; index: number } | null = null;
  for (const entry of entries) {
    const found = new RegExp(entry.pattern.source, entry.pattern.flags.replace('g', '')).exec(text);
    if (!found) continue;
    if (!best || found.index < best.index) best = { name: entry.name, index: found.index };
  }
  return best?.name ?? null;
}

function extractProperty(text: string): string | null {
  const named = PROPERTIES.find((entry) => entry.pattern.test(text));
  if (named) return `${named.name} (${named.code})`;
  const explicit = text.match(/\bproperty(?:\s+code)?[:\s]+([A-Z][A-Z0-9-]{1,14})\b/);
  if (explicit) return explicit[1];
  return null;
}

function extractStay(text: string): string | null {
  for (const pattern of STAY_PATTERNS) {
    const found = new RegExp(pattern.source, pattern.flags.replace('g', '')).exec(text);
    if (found) return found[0];
  }
  return null;
}

function extractConfirmation(text: string): string | null {
  const found = text.match(/\bconfirmation\s+([A-Z]{2,4}-\d{3,})\b/);
  return found ? found[1] : null;
}

function extractBlock(text: string): string | null {
  const found = text.match(/\bgroup block\s+([A-Z0-9-]{3,14})\b/i);
  return found ? found[1].toUpperCase() : null;
}

export function extractGuest(text: string): GuestSituation {
  if (/\bat the desk\b|\bcheck-?in\b|\bchecking in\b/i.test(text)) return 'at-desk';
  if (/\bin-house\b|\bin house\b|\bchecked in\b/i.test(text)) return 'in-house';
  if (/\barriving (tonight|today)\b|\bdue (tonight|today)\b/i.test(text)) return 'arriving';
  if (/\bnext 14 days\b|\bthis weekend\b|\bfuture stay\b/i.test(text)) return 'future';
  return 'unknown';
}

const GUEST_LABEL: Record<GuestSituation, string | null> = {
  'in-house': 'Guest is in house',
  arriving: 'Guest is arriving',
  'at-desk': 'Guest is at the desk',
  future: 'Future dates, no guest named at the desk',
  unknown: null,
};

export function extractFacts(text: string): DeskFacts {
  return {
    property: extractProperty(text),
    channel: firstNamed(text, CHANNELS),
    stay: extractStay(text),
    roomType: firstNamed(text, ROOM_TYPES),
    ratePlan: firstNamed(text, RATE_PLANS),
    confirmation: extractConfirmation(text),
    blockCode: extractBlock(text),
    guest: extractGuest(text),
  };
}

export function guestLabel(guest: GuestSituation): string | null {
  return GUEST_LABEL[guest];
}

export const FACT_LABEL: Record<FactId, string> = {
  property: 'Property',
  channel: 'Channel',
  stay: 'Stay',
  roomType: 'Room type',
  ratePlan: 'Rate plan',
  confirmation: 'Confirmation',
  blockCode: 'Group block',
};

export const REQUIRED_FACTS: Record<IncidentClassId, FactId[]> = {
  'rate-parity': ['property', 'channel', 'stay', 'roomType', 'ratePlan'],
  'ari-push': ['property', 'channel', 'stay'],
  restriction: ['property', 'channel', 'stay', 'ratePlan'],
  'reservation-delivery': ['property', 'channel', 'stay', 'confirmation'],
  oversell: ['property', 'stay'],
  'group-block': ['property', 'stay', 'blockCode'],
  mapping: ['property', 'channel', 'roomType'],
  'payment-folio': ['property', 'stay'],
};

export const FACT_QUESTION: Record<FactId, string> = {
  property: 'Which property is this, and what property code does the revenue system use?',
  channel: 'Which channel is showing the problem, or is it the property’s own booking engine?',
  stay: 'Which stay dates, or which arrival date, should be checked?',
  roomType: 'Which room type?',
  ratePlan: 'Which rate plan (BAR, a derived plan, or a corporate plan)?',
  confirmation: 'What confirmation or locator did the channel give the guest?',
  blockCode: 'What is the group block code, and what was the cutoff date?',
};
