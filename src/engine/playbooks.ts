import { CLASS_BY_ID } from './classes';
import { FACT_QUESTION, guestLabel } from './extract';
import type { CallStrength, ClassScore, DeskFacts, ExposureId, FactId, IncidentClassId, TriageResult } from './types';

function named(value: string | null, fallback: string): string {
  return value ?? fallback;
}

export function playbookFor(classId: IncidentClassId, facts: DeskFacts): string[] {
  const property = named(facts.property, 'the property');
  const channel = named(facts.channel, 'the channel');
  const stay = named(facts.stay, 'the stay dates');
  const room = named(facts.roomType, 'the room type');
  const rate = named(facts.ratePlan, 'the rate plan');
  const confirmation = named(facts.confirmation, 'the channel confirmation');
  const block = named(facts.blockCode, 'the group block');

  switch (classId) {
    case 'rate-parity':
      return [
        `Compare the priced ${rate} for ${room} at ${property} on ${stay} with the price ${channel} is showing. Check whether tax is included on one side and not the other before calling it a mismatch.`,
        `Look for a promotion, a length-of-stay adjustment, or a derived rate sitting on that plan for those dates. A derived rate that was not meant to be public is a different fix from a wrong base price.`,
        `Find the last update ${channel} accepted for that plan. If the priced rate is right and the channel is behind, treat the rest of the ticket as a push problem.`,
        `If those dates are a sell-out or a compression night, decide with the property whether to correct ${channel} or close the plan until the price guests see matches the priced rate.`,
      ];
    case 'ari-push':
      return [
        `Confirm the outbound connection from ${property} to ${channel} is enabled, and read the last acknowledgment for ${stay}.`,
        `Compare one room type and one date in the revenue system with what ${channel} is showing. A single failed room type is a mapping problem, not an outage of the whole connection.`,
        `Look for a rejected message: a code the channel does not know, a currency, an occupancy, or a restriction the channel will not accept.`,
        `When the rejection is fixed, push one date as a test before sending the full range.`,
      ];
    case 'restriction':
      return [
        `Read minimum stay, closed-to-arrival, and closed-to-departure on ${stay} for ${rate} at ${property}.`,
        `Ask the property whether that restriction was intended. It may have been inherited from a parent rate.`,
        `Check whether ${channel} accepted the restriction. Some channels ignore closed-to-arrival and still show the rate as bookable.`,
        `Do not clear a restriction that the property set on purpose for an event or a length-of-stay floor.`,
      ];
    case 'reservation-delivery':
      return [
        `Take ${confirmation} and the time the channel says the booking was made. Search the property system and the revenue system at ${property} for that locator.`,
        `No record means the message never landed or was rejected. Capture the rejection if there is one.`,
        `If the guest is in house or arriving today, the property creates the reservation by hand now. Do not wait on a replay while the guest is standing there.`,
        `Note whether a card was already authorized on ${channel}, so the property does not charge the guest twice.`,
      ];
    case 'oversell':
      return [
        `Build the house count at ${property} for ${stay}: rooms the house can sell, out of order, group pickup, and transient sold.`,
        `Find the sale that crossed the line. Either a channel was still open after the last room sold, or a block was released back too early.`,
        `If arrival is today, the property decides who is walked and who pays for it. Write that decision on the work item before the shift ends.`,
        `Close the dates on every channel still selling them. Do that before the next push, or the house count gets worse.`,
      ];
    case 'group-block':
      return [
        `Open ${block} at ${property}: agreed room count, cutoff, pickup, and whether unsold rooms were released to transient inventory.`,
        `Compare that pickup with what ${channel} still has on sale for ${stay}.`,
        `A wash that did not release inventory looks like “no availability” to transient bookers. A release that did not come out of the block looks like an oversell.`,
        `Write the cutoff and the release decision on the work item so the next shift does not re-count the block.`,
      ];
    case 'mapping':
      return [
        `Match the room type and rate plan codes ${channel} has for ${property} with the codes in the revenue system. Start with ${room}.`,
        `A new room type or a renamed rate plan often sells as the wrong room, or fails the push for that code only.`,
        `Do not rebuild the whole connection. Fix the one map, then push a single date as a test.`,
        `Check the other room types only if that test push fails for a reason other than the code you just fixed.`,
      ];
    case 'payment-folio':
      return [
        `Separate a channel virtual card from a guest card at the desk. The next step is different.`,
        `Confirm whether ${stay} at ${property} is charged to ${channel} or to the guest.`,
        `If the guest is at the desk, give the property a way to post the stay by hand and mark the work item as guest waiting. Do not leave them without a posting path.`,
        `If the card was already authorized on the channel, say so, so the property does not take a second payment.`,
      ];
    default:
      return [];
  }
}

export const INTAKE_STEPS: string[] = [
  'Ask which property this is, and the property code in the revenue system.',
  'Ask which channel is involved, or whether it is the property’s own booking engine.',
  'Ask the stay dates or the arrival date.',
  'Ask whether a guest is in house, arriving today, or whether this is a future date with nobody waiting.',
  'Ask what the property sees that the system does not: a price, a missing reservation, a closed date, or a room they cannot sell.',
];

export function questionsFor(classId: IncidentClassId | null, missing: FactId[], guestKnown: boolean): string[] {
  const questions = missing.map((id) => FACT_QUESTION[id]);
  if (!guestKnown && (classId === 'reservation-delivery' || classId === 'oversell' || classId === 'payment-folio' || classId === null)) {
    questions.push('Is a guest in house, arriving today, or is this a future date with nobody at the desk?');
  }
  return questions;
}

function factLines(facts: DeskFacts): string[] {
  const rows: Array<[string, string | null]> = [
    ['Property', facts.property],
    ['Channel', facts.channel],
    ['Stay', facts.stay],
    ['Room type', facts.roomType],
    ['Rate plan', facts.ratePlan],
    ['Confirmation', facts.confirmation],
    ['Group block', facts.blockCode],
    ['Guest', guestLabel(facts.guest)],
  ];
  return rows.filter((row): row is [string, string] => Boolean(row[1])).map(([label, value]) => `- ${label}: ${value}`);
}

function callSentence(call: CallStrength, scores: ClassScore[]): string {
  const leading = scores[0];
  const second = scores[1];
  if (call === 'insufficient' || !leading) {
    return 'Not enough to call a class.';
  }
  if (call === 'split' && second) {
    return `Split — ${leading.name} and ${second.name} are both supported by the text. Do not treat one as settled.`;
  }
  if (call === 'lean') {
    return `Leaning — ${leading.name}. Another class scored close enough that the signals should be read before anyone acts.`;
  }
  return `Firm — ${leading.name}.`;
}

export function buildShiftNote(input: {
  sourceLabel: string;
  call: CallStrength;
  scores: ClassScore[];
  classId: IncidentClassId | null;
  exposureLabel: string;
  exposureReason: string;
  facts: DeskFacts;
  missingLabels: string[];
  playbook: string[];
}): string {
  const owner = input.classId ? CLASS_BY_ID[input.classId].owner : 'Unassigned until the class is known';
  const signalLines =
    input.scores.length > 0
      ? input.scores.map((score) => `- ${score.name}: ${score.points} — ${score.signals.join('; ')}`)
      : ['- No incident language matched.'];
  const known = factLines(input.facts);
  const missing = input.missingLabels.length > 0 ? input.missingLabels.map((label) => `- ${label}`) : ['- None'];
  const next = input.playbook.length > 0 ? input.playbook.map((step, index) => `${index + 1}. ${step}`) : ['- None'];

  return [
    'Night Ledger shift note',
    `Work item: ${input.sourceLabel}`,
    `Call: ${callSentence(input.call, input.scores)}`,
    `Exposure: ${input.exposureLabel}`,
    `Owner: ${owner}`,
    `Why this exposure: ${input.exposureReason}`,
    '',
    'Facts already in the work item',
    ...(known.length > 0 ? known : ['- None yet']),
    '',
    'Still missing',
    ...missing,
    '',
    'Signal points from the words in the work item. These are not a probability.',
    ...signalLines,
    '',
    'Next checks',
    ...next,
    '',
    'Do not re-ask the facts listed above.',
    'Night Ledger did not change rates, inventory, or reservations.',
  ].join('\n');
}

export function buildReply(input: {
  call: CallStrength;
  scores: ClassScore[];
  classId: IncidentClassId | null;
  facts: DeskFacts;
  missingLabels: string[];
  playbook: string[];
}): string {
  const property = input.facts.property ?? 'your property';
  const known = factLines(input.facts);
  const missing = input.missingLabels.length > 0 ? input.missingLabels.map((label) => `- ${label}`) : ['- Nothing further from the list we use for this class'];
  const first = input.playbook[0] ?? 'Read the work item with the property and name the channel, the dates, and what they can see.';

  if (input.call === 'insufficient' || !input.classId) {
    return [
      'Hello,',
      '',
      `We have the work item for ${property}, and there is not enough in it yet to say what kind of revenue-system incident this is.`,
      '',
      'Please send:',
      ...INTAKE_STEPS.map((step) => `- ${step.replace(/^Ask /, '')}`),
      '',
      'We have not changed any rates, inventory, or reservations.',
    ].join('\n');
  }

  const className = CLASS_BY_ID[input.classId].name;
  const caution =
    input.call === 'split'
      ? `The wording also supports ${input.scores[1]?.name ?? 'a second class'}, so this is not a settled call.`
      : input.call === 'lean'
        ? 'The wording leans this way, and a second reading is still worth doing before a fix.'
        : 'This is the reading of the work item, not a completed check.';

  return [
    'Hello,',
    '',
    `We have the work item for ${property}. We read it as ${className}: ${CLASS_BY_ID[input.classId].summary} ${caution}`,
    '',
    'What we already have:',
    ...(known.length > 0 ? known : ['- The summary only']),
    '',
    'What we still need:',
    ...missing,
    '',
    `The first check is not done yet: ${first}`,
    '',
    'We will write the result on this work item when that check is finished. We have not changed any rates, inventory, or reservations.',
  ].join('\n');
}

export function exposureReason(call: CallStrength, exposure: ExposureId, split: boolean): string {
  const provisional = split
    ? ' This exposure follows the leading class only. The call is split, so confirm the class before treating the exposure as settled.'
    : '';
  if (call === 'insufficient' || exposure === 'need-facts') {
    return 'The work item does not contain enough of the incident language to choose a class.';
  }
  switch (exposure) {
    case 'walk-risk':
      return `The text describes an oversell, a walk, or a reservation that never landed while a guest is due or already here.${provisional}`;
    case 'guest-waiting':
      return `A guest is at the desk or in house and payment will not post. The stay still needs a way to be recorded.${provisional}`;
    case 'parity-exposure':
      return `The public price and the priced rate disagree. A guest can see the wrong price.${provisional}`;
    case 'silent-loss':
      return `Sale can be hidden or mis-stated on a channel without a guest standing at the desk.${provisional}`;
    case 'routine':
      return `The class is clear enough to start the playbook, and the text does not describe a guest waiting or a walk.${provisional}`;
    default:
      return provisional.trim();
  }
}

export function summaryLine(result: Pick<TriageResult, 'call' | 'className' | 'exposureLabel' | 'scores'>): string {
  if (result.call === 'insufficient' || !result.className) {
    return 'Not enough in the work item to call a class.';
  }
  if (result.call === 'split') {
    const second = result.scores[1]?.name;
    return second ? `Split between ${result.className} and ${second}.` : `Split on ${result.className}.`;
  }
  if (result.call === 'lean') {
    return `Leaning ${result.className}. ${result.exposureLabel}.`;
  }
  return `${result.className}. ${result.exposureLabel}.`;
}
