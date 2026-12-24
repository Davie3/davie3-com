import { describe, expect, it } from 'vitest';

import { readContactFormValues, readFormField } from './form-data-utils';

describe('readFormField', () => {
  it('turns CRLF and lone CR line breaks back into LF', () => {
    const data = new FormData();
    data.set('message', 'one\r\ntwo\rthree\nfour');
    expect(readFormField(data, 'message')).toBe('one\ntwo\nthree\nfour');
  });

  it('keeps the length the browser counted after a multipart round trip', async () => {
    const data = new FormData();
    data.set('message', 'a\nb\nc');
    const received = await new Request('http://localhost', {
      method: 'POST',
      body: data,
    }).formData();
    expect(readFormField(received, 'message')).toBe('a\nb\nc');
  });

  it('returns an empty string for missing or file fields', () => {
    const data = new FormData();
    data.set('upload', new Blob(['x']));
    expect(readFormField(data, 'missing')).toBe('');
    expect(readFormField(data, 'upload')).toBe('');
  });
});

describe('readContactFormValues', () => {
  it('reads every field, defaulting missing ones to empty strings', () => {
    const data = new FormData();
    data.set('name', 'Ada');
    data.set('message', 'Hi');
    expect(readContactFormValues(data)).toEqual({
      name: 'Ada',
      email: '',
      confirmEmail: '',
      subject: '',
      message: 'Hi',
    });
  });
});
