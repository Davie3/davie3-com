import { describe, expect, it } from 'vitest';

import { serializeJsonLd } from './json-ld-utils';

describe('serializeJsonLd', () => {
  it('escapes < so a value cannot close the script tag', () => {
    const output = serializeJsonLd({ description: '</script><script>alert(1)</script>' });
    expect(output).not.toContain('<');
    expect(output).toContain('\\u003c/script>');
  });

  it('parses back to the same document', () => {
    const document = { '@context': 'https://schema.org', name: 'a < b', list: [1, '<x>'] };
    expect(JSON.parse(serializeJsonLd(document))).toEqual(document);
  });
});
