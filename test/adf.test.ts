import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { adfToText, fieldToText, textToAdf } from '../src/adf';

describe('adf', () => {
  it('reads text out of paragraphs and lists', () => {
    const text = adfToText({
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'Rate is wrong' }] },
        {
          type: 'bulletList',
          content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Northstar' }] }] }],
        },
      ],
    });
    assert.match(text, /Rate is wrong/);
    assert.match(text, /Northstar/);
  });

  it('turns a shift note into paragraphs and back into the same lines', () => {
    const note = 'Night Ledger shift note\n\nCall: Firm';
    const restored = fieldToText(textToAdf(note));
    assert.match(restored, /Night Ledger shift note/);
    assert.match(restored, /Call: Firm/);
  });

  it('treats a plain string field as text', () => {
    assert.equal(fieldToText('already text'), 'already text');
    assert.equal(fieldToText(null), '');
  });
});
