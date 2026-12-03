export function adfToText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const current = node as { type?: string; text?: string; content?: unknown[] };
  if (current.type === 'text' && typeof current.text === 'string') return current.text;
  if (current.type === 'hardBreak') return '\n';
  const inner = Array.isArray(current.content) ? current.content.map((child) => adfToText(child)).join('') : '';
  if (
    current.type === 'paragraph' ||
    current.type === 'heading' ||
    current.type === 'listItem' ||
    current.type === 'codeBlock' ||
    current.type === 'blockquote'
  ) {
    return `${inner}\n`;
  }
  return inner;
}

export function textToAdf(text: string): { type: 'doc'; version: 1; content: Array<{ type: 'paragraph'; content: Array<{ type: 'text'; text: string }> }> } {
  const lines = text.split('\n');
  return {
    type: 'doc',
    version: 1,
    content: lines.map((line) => ({
      type: 'paragraph',
      content: [{ type: 'text', text: line.length > 0 ? line : ' ' }],
    })),
  };
}

export function fieldToText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (!value) return '';
  return adfToText(value).trim();
}
