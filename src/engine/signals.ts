import type { IncidentClassId } from './types';

export interface Signal {
  pattern: RegExp;
  weight: number;
  label: string;
}

export interface SignalHit {
  points: number;
  signals: string[];
}

export const SIGNALS: Record<IncidentClassId, Signal[]> = {
  'rate-parity': [
    { pattern: /\bparity\b/i, weight: 5, label: 'parity' },
    {
      pattern: /\b(public price|priced rate|rate mismatch|wrong price|wrong rate)\b/i,
      weight: 3,
      label: 'price disagreement',
    },
    {
      pattern: /\b(does not match|do not match|doesn't match|don't match)\b/i,
      weight: 3,
      label: 'does not match',
    },
    { pattern: /\bbelow the priced\b/i, weight: 2, label: 'below the priced rate' },
    { pattern: /\bBAR\b/, weight: 1, label: 'BAR' },
  ],
  'ari-push': [
    { pattern: /\bARI\b/, weight: 4, label: 'ARI' },
    {
      pattern: /\b(not updated|not updating|hasn't updated|has not updated|did not sync|didn't sync|sync failed|push failed)\b/i,
      weight: 4,
      label: 'sync or push failed',
    },
    { pattern: /\b(not reaching|never reached)\b/i, weight: 3, label: 'not reaching the channel' },
    { pattern: /\bstale\b/i, weight: 2, label: 'stale' },
  ],
  restriction: [
    { pattern: /\b(min(?:imum)?[\s-]?stay|mlos)\b/i, weight: 4, label: 'minimum stay' },
    { pattern: /\b(closed to arrival|closed to departure|CTA|CTD)\b/i, weight: 4, label: 'closed to arrival or departure' },
    { pattern: /\brestriction\b/i, weight: 3, label: 'restriction' },
  ],
  'reservation-delivery': [
    {
      pattern: /\b(not in the pms|not in ledgerstay|never landed|missing reservation|booking never)\b/i,
      weight: 5,
      label: 'reservation did not land',
    },
    { pattern: /\bconfirmation\b/i, weight: 2, label: 'confirmation' },
  ],
  oversell: [
    { pattern: /\b(oversold|oversell|overbook(?:ed|ing)?)\b/i, weight: 5, label: 'oversold' },
    { pattern: /\b(walk|walked|walking)\b/i, weight: 4, label: 'walk' },
    { pattern: /\b(house count|negative availability)\b/i, weight: 3, label: 'house count' },
  ],
  'group-block': [
    { pattern: /\b(group block|allotment|rooming list)\b/i, weight: 4, label: 'group block' },
    { pattern: /\b(cutoff|pick[\s-]?up)\b/i, weight: 2, label: 'cutoff or pickup' },
    { pattern: /\breleased back\b/i, weight: 2, label: 'released back' },
  ],
  mapping: [
    { pattern: /\b(not mapped|unmapped|mapping)\b/i, weight: 4, label: 'mapping' },
    { pattern: /\b(wrong room|sells as the wrong)\b/i, weight: 3, label: 'wrong room' },
    { pattern: /\b(room type code|rate plan code)\b/i, weight: 2, label: 'code map' },
  ],
  'payment-folio': [
    { pattern: /\b(virtual card|folio|card declined)\b/i, weight: 4, label: 'card or folio' },
    { pattern: /\b(charged twice|authorization)\b/i, weight: 3, label: 'charge or authorization' },
    { pattern: /\bat the desk\b/i, weight: 1, label: 'at the desk' },
  ],
};

function matches(text: string, pattern: RegExp): RegExpExecArray | null {
  const flags = pattern.flags.replace('g', '');
  return new RegExp(pattern.source, flags).exec(text);
}

export function scoreSignals(text: string, signals: Signal[]): SignalHit {
  let points = 0;
  const found: string[] = [];
  for (const signal of signals) {
    const hit = matches(text, signal.pattern);
    if (!hit) continue;
    points += signal.weight;
    found.push(`${signal.label} ("${hit[0]}")`);
  }
  return { points, signals: found };
}
