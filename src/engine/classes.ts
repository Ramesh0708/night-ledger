import type { ExposureId, IncidentClassId, LozengeAppearance } from './types';

export interface ClassInfo {
  id: IncidentClassId;
  name: string;
  owner: string;
  summary: string;
}

export const CLASSES: ClassInfo[] = [
  {
    id: 'rate-parity',
    name: 'Rate parity',
    owner: 'Revenue analyst',
    summary: 'The price a guest can see does not match the priced rate.',
  },
  {
    id: 'ari-push',
    name: 'ARI push',
    owner: 'Channel operations',
    summary: 'Availability, rates, or inventory are not reaching a channel.',
  },
  {
    id: 'restriction',
    name: 'Restriction',
    owner: 'Revenue analyst',
    summary:
      'A minimum stay, closed-to-arrival, or closed-to-departure is stopping a sale, or a channel ignored one.',
  },
  {
    id: 'reservation-delivery',
    name: 'Reservation delivery',
    owner: 'Property, then channel operations',
    summary: 'A channel booking never landed in the property system.',
  },
  {
    id: 'oversell',
    name: 'Oversell',
    owner: 'Property and revenue analyst',
    summary: 'More rooms are sold than the house can hold.',
  },
  {
    id: 'group-block',
    name: 'Group block',
    owner: 'Revenue analyst',
    summary: 'Allotment, cutoff, pickup, or the release back to transient inventory is wrong.',
  },
  {
    id: 'mapping',
    name: 'Mapping',
    owner: 'Channel operations',
    summary: 'A room type or rate plan code does not match the channel, so that product fails or sells as the wrong room.',
  },
  {
    id: 'payment-folio',
    name: 'Payment or folio',
    owner: 'Property front desk',
    summary: 'A card or a virtual card will not post, or the folio is wrong.',
  },
];

export const CLASS_BY_ID: Record<IncidentClassId, ClassInfo> = CLASSES.reduce(
  (acc, info) => {
    acc[info.id] = info;
    return acc;
  },
  {} as Record<IncidentClassId, ClassInfo>,
);

const ALIASES: Record<string, IncidentClassId> = {
  'rate-parity': 'rate-parity',
  parity: 'rate-parity',
  'rate parity': 'rate-parity',
  'ari-push': 'ari-push',
  ari: 'ari-push',
  'ari push': 'ari-push',
  sync: 'ari-push',
  restriction: 'restriction',
  'min stay': 'restriction',
  'minimum stay': 'restriction',
  'reservation-delivery': 'reservation-delivery',
  reservation: 'reservation-delivery',
  delivery: 'reservation-delivery',
  oversell: 'oversell',
  oversold: 'oversell',
  overbook: 'oversell',
  walk: 'oversell',
  'group-block': 'group-block',
  group: 'group-block',
  allotment: 'group-block',
  block: 'group-block',
  mapping: 'mapping',
  map: 'mapping',
  unmapped: 'mapping',
  'payment-folio': 'payment-folio',
  payment: 'payment-folio',
  folio: 'payment-folio',
  'virtual card': 'payment-folio',
};

export function resolveClassId(input: string | undefined | null): IncidentClassId | null {
  if (!input) return null;
  const key = input.trim().toLowerCase();
  return ALIASES[key] ?? null;
}

export interface ExposureCopy {
  id: ExposureId;
  label: string;
  short: string;
  appearance: LozengeAppearance;
}

export const EXPOSURE: Record<ExposureId, ExposureCopy> = {
  'walk-risk': { id: 'walk-risk', label: 'Walk risk', short: 'Walk risk', appearance: 'removed' },
  'guest-waiting': { id: 'guest-waiting', label: 'Guest waiting', short: 'At desk', appearance: 'moved' },
  'parity-exposure': { id: 'parity-exposure', label: 'Parity exposure', short: 'Parity', appearance: 'moved' },
  'silent-loss': { id: 'silent-loss', label: 'Silent loss', short: 'Silent', appearance: 'inprogress' },
  routine: { id: 'routine', label: 'Routine', short: 'Routine', appearance: 'success' },
  'need-facts': { id: 'need-facts', label: 'Need facts', short: 'Need facts', appearance: 'new' },
};

export const CALL_LABEL: Record<string, string> = {
  firm: 'Firm',
  lean: 'Leaning',
  split: 'Split',
  insufficient: 'Not enough to call',
};
