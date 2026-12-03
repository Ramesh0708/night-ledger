import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { explainClass } from '../src/engine/explain';
import { SAMPLES } from '../src/engine/samples';
import { triageDocument } from '../src/engine/triage';
import type { CallStrength, ExposureId, IncidentClassId } from '../src/engine/types';
import { NightLedgerError, normalizeIssueKey, normalizeProjectKey } from '../src/errors';

const BANNED = [
  'booking.com',
  'expedia',
  'hotels.com',
  'airbnb',
  'marriott',
  'hilton',
  'hyatt',
  'accor',
  'amadeus',
  'sabre',
  'synxis',
  'travelclick',
  'siteminder',
];

function triageSample(id: string) {
  const sample = SAMPLES.find((item) => item.id === id);
  assert.ok(sample, id);
  return triageDocument({
    summary: sample.summary,
    description: sample.description,
    comments: sample.comments,
    source: 'fictional-preview',
    sourceLabel: sample.title,
  });
}

describe('fictional incidents', () => {
  const expected: Record<string, { call: CallStrength; classId: IncidentClassId | null; exposure: ExposureId }> = {
    'parity-sellout': { call: 'firm', classId: 'rate-parity', exposure: 'parity-exposure' },
    'ari-stuck': { call: 'firm', classId: 'ari-push', exposure: 'silent-loss' },
    'reservation-tonight': { call: 'firm', classId: 'reservation-delivery', exposure: 'walk-risk' },
    'oversell-walk': { call: 'firm', classId: 'oversell', exposure: 'walk-risk' },
    'thin-ticket': { call: 'insufficient', classId: null, exposure: 'need-facts' },
    'mapping-loft': { call: 'firm', classId: 'mapping', exposure: 'silent-loss' },
    'restriction-corp': { call: 'firm', classId: 'restriction', exposure: 'silent-loss' },
    'virtual-card': { call: 'firm', classId: 'payment-folio', exposure: 'guest-waiting' },
    'split-parity-push': { call: 'split', classId: 'ari-push', exposure: 'silent-loss' },
    'group-release': { call: 'firm', classId: 'group-block', exposure: 'routine' },
  };

  for (const [id, want] of Object.entries(expected)) {
    it(id, () => {
      const result = triageSample(id);
      assert.equal(result.call, want.call, JSON.stringify(result.scores));
      assert.equal(result.classId, want.classId);
      assert.equal(result.exposure, want.exposure);
      assert.match(result.shiftNote, /Night Ledger did not change rates, inventory, or reservations/);
      assert.doesNotMatch(result.shiftNote, /\$\d/);
      assert.doesNotMatch(result.propertyReply, /\$\d/);
    });
  }

  it('quotes only phrases that are in the work item', () => {
    const sample = SAMPLES.find((item) => item.id === 'parity-sellout');
    assert.ok(sample);
    const result = triageSample('parity-sellout');
    const source = `${sample.summary}\n${sample.description}`.toLowerCase();
    for (const score of result.scores) {
      for (const signal of score.signals) {
        const quoted = signal.match(/\("(.+)"\)/);
        assert.ok(quoted, signal);
        assert.ok(source.includes(quoted[1].toLowerCase()), quoted[1]);
      }
    }
  });

  it('keeps a firm parity call when the required facts are present', () => {
    const result = triageSample('parity-sellout');
    assert.deepEqual(result.missing, []);
    assert.match(result.propertyReply, /The Marlowe/);
    assert.match(result.propertyReply, /not done yet/i);
    assert.match(result.shiftNote, /Northstar/);
  });

  it('does not invent a confirmation on a thin ticket', () => {
    const result = triageSample('thin-ticket');
    assert.equal(result.classId, null);
    assert.doesNotMatch(result.propertyReply, /\b[A-Z]{2,4}-\d{3,}\b/);
    assert.ok(result.playbook.length >= 4);
  });

  it('lets a later comment change the call', () => {
    const result = triageDocument({
      summary: 'Please look at this',
      description: 'The property called and was upset.',
      comments: ['Update: Saturday is oversold and we may have to walk a guest at Glass Wharf Inn.'],
      source: 'work-item',
      sourceLabel: 'SUP-9',
    });
    assert.equal(result.classId, 'oversell');
    assert.equal(result.exposure, 'walk-risk');
    assert.match(result.shiftNote, /SUP-9/);
  });

  it('leans when a second class is close but not tied', () => {
    const result = triageDocument({
      summary: 'parity break and a restriction on the same date at The Marlowe',
      description: 'Northstar BAR for 18-19 December.',
      source: 'work-item',
      sourceLabel: 'SUP-3',
    });
    assert.equal(result.call, 'lean');
    assert.equal(result.classId, 'rate-parity');
  });
});

describe('playbook lookup', () => {
  it('recognizes a class alias', () => {
    const explained = explainClass('parity');
    assert.equal(explained.recognized, true);
    assert.equal(explained.classId, 'rate-parity');
    assert.ok(explained.steps.length >= 3);
    assert.match(explained.speech, /not a call on a work item/i);
  });

  it('refuses an unknown class instead of guessing', () => {
    const explained = explainClass('weather');
    assert.equal(explained.recognized, false);
    assert.equal(explained.steps.length, 0);
    assert.match(explained.speech, /does not have a class/);
  });
});

describe('fictional copy stays fictional', () => {
  it('does not name real hotel brands or channel vendors', () => {
    const blobs = [
      ...SAMPLES.flatMap((sample) => [sample.summary, sample.description]),
      ...SAMPLES.map((sample) => triageSample(sample.id).shiftNote),
      ...SAMPLES.map((sample) => triageSample(sample.id).propertyReply),
      explainClass(null).speech,
    ];
    const haystack = blobs.join('\n').toLowerCase();
    for (const banned of BANNED) {
      assert.equal(haystack.includes(banned), false, banned);
    }
  });
});

describe('keys', () => {
  it('normalizes a work item key', () => {
    assert.equal(normalizeIssueKey(' sup-12 '), 'SUP-12');
    assert.equal(normalizeProjectKey('rev'), 'REV');
  });

  it('rejects a key that cannot be queried safely', () => {
    assert.throws(() => normalizeIssueKey('DROP TABLE'), NightLedgerError);
    assert.throws(() => normalizeProjectKey('REV" OR 1=1'), NightLedgerError);
  });
});
