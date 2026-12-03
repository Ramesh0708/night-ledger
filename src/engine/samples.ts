import type { SampleIncident } from './types';

export const SAMPLES: SampleIncident[] = [
  {
    id: 'parity-sellout',
    title: 'Parity on a sell-out weekend',
    summary: 'Northstar price is below the priced BAR at The Marlowe',
    description:
      'Northstar is showing Deluxe King BAR at The Marlowe (MAR-01) for 18-19 December below the priced rate. That weekend is a sell-out. The public price is lower than the rate plan in our system. This is a parity break.',
  },
  {
    id: 'ari-stuck',
    title: 'ARI push not reaching a channel',
    summary: 'Coastline availability has not updated at Harbor & Pine',
    description:
      'Coastline availability for standard rooms at Harbor & Pine (HBR-014) has not updated for the next 14 days. The last ARI push failed. Rates are not reaching the channel. Inventory still shows yesterday’s count.',
  },
  {
    id: 'reservation-tonight',
    title: 'Reservation missing, guest arriving tonight',
    summary: 'Staywell booking is not in the PMS at Cedar House',
    description:
      'Guest arriving tonight. Staywell confirmation NW-44198 is not in the PMS. The booking never landed in LedgerStay for Cedar House (CED-7). Guest is due at the desk.',
  },
  {
    id: 'oversell-walk',
    title: 'Oversell with a likely walk',
    summary: 'Saturday house count is oversold at Glass Wharf Inn',
    description:
      'Saturday house count at Glass Wharf Inn (GLW-2) is oversold by the rooms we can see on the board. A walk is likely if we do not stop sale. Negative availability on the Harbor Suite.',
  },
  {
    id: 'thin-ticket',
    title: 'Thin ticket',
    summary: 'rates look weird',
    description: 'Can someone look?',
  },
  {
    id: 'mapping-loft',
    title: 'Room type not mapped',
    summary: 'Loft room type is not mapped to Northstar',
    description:
      'The new loft room type at The Marlowe is not mapped to Northstar. It sells as the wrong room. Rate plan code LFT-NR is unmapped. Other room types are pushing fine.',
  },
  {
    id: 'restriction-corp',
    title: 'Minimum stay the property did not set',
    summary: 'Corporate rate shows a 3-night minimum on Coastline',
    description:
      'Corporate rate plan CORP at Harbor & Pine shows a 3-night minimum stay on Coastline for a one-night stay. Closed to arrival on Tuesday. The property says they did not set that restriction.',
  },
  {
    id: 'virtual-card',
    title: 'Virtual card declined at the desk',
    summary: 'Staywell virtual card declined at Cedar House check-in',
    description:
      'Virtual card declined at check-in for the in-house guest at Cedar House, tonight. Folio will not take the Staywell card. Guest is at the desk.',
  },
  {
    id: 'split-parity-push',
    title: 'Split between parity and a failed push',
    summary: 'Northstar price does not match and the ARI push failed',
    description:
      'Rates on Northstar do not match the priced rate, and the ARI push failed for the same dates at The Marlowe.',
  },
  {
    id: 'group-release',
    title: 'Group block not released',
    summary: 'Unsold allotment was not released at Cedar House',
    description:
      'Group block CED-GULL at Cedar House for arrivals this weekend. Cutoff was yesterday, pickup is short, and the unsold allotment was not released back to transient inventory.',
  },
];

const BY_ID = new Map(SAMPLES.map((sample) => [sample.id, sample]));

export function findSample(id: string | undefined | null): SampleIncident | null {
  if (!id) return null;
  return BY_ID.get(id.trim()) ?? null;
}

export function sampleOptions(): Array<{ id: string; title: string }> {
  return SAMPLES.map((sample) => ({ id: sample.id, title: sample.title }));
}
