import sgMail from '@sendgrid/mail';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TURNSTILE_RESPONSE_FIELD } from '@/constants/config/form-config';

import { sendContactMessage } from './actions';

import type { ContactFormState } from '@/types/form-types';

// `@/env` validates the public variables on import, so set every variable
// before the action module loads.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'site-key';
  process.env.TURNSTILE_SECRET_KEY = 'turnstile-secret';
  process.env.SENDGRID_API_KEY = 'sendgrid-key';
  process.env.SENDGRID_TO_EMAIL = 'to@example.com';
  process.env.SENDGRID_FROM_EMAIL = 'from@example.com';
});

// `server-only` throws outside Next's server bundle; Vitest is plain Node.
vi.mock('server-only', () => ({}));

vi.mock('next/headers', () => ({
  headers: () => Promise.resolve(new Headers({ 'cf-connecting-ip': '203.0.113.7' })),
}));

vi.mock('@sendgrid/mail', () => ({
  default: { setApiKey: vi.fn(), send: vi.fn() },
}));

const IDLE: ContactFormState = { status: 'idle' };

const VALID = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  confirmEmail: 'ada@example.com',
  subject: 'Hello there',
  message: 'This is a message that is comfortably long enough to pass validation.',
};

function formData(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

function turnstileReplies(success: boolean): void {
  vi.mocked(fetch).mockResolvedValue(Response.json({ success }));
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
  vi.mocked(sgMail.send).mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('sendContactMessage', () => {
  it('returns field errors and echoes the values for invalid input', async () => {
    const fields = { ...VALID, name: 'A', [TURNSTILE_RESPONSE_FIELD]: 'token' };
    const state = await sendContactMessage(IDLE, formData(fields));

    expect(state.status).toBe('invalid');
    if (state.status !== 'invalid') return;
    expect(state.fieldErrors?.name?.length).toBeGreaterThan(0);
    expect(state.values.name).toBe('A');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('flags mismatched emails on confirmEmail', async () => {
    const fields = { ...VALID, confirmEmail: 'other@example.com' };
    const state = await sendContactMessage(IDLE, formData(fields));

    expect(state.status).toBe('invalid');
    if (state.status !== 'invalid') return;
    expect(state.fieldErrors?.confirmEmail).toBeDefined();
  });

  it('asks for the captcha when the token is missing', async () => {
    const state = await sendContactMessage(IDLE, formData(VALID));

    expect(state.status).toBe('captcha');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('rejects a failed Turnstile check and sends the visitor IP', async () => {
    turnstileReplies(false);
    const fields = { ...VALID, [TURNSTILE_RESPONSE_FIELD]: 'token' };
    const state = await sendContactMessage(IDLE, formData(fields));

    expect(state.status).toBe('captcha');
    expect(sgMail.send).not.toHaveBeenCalled();
    const body = vi.mocked(fetch).mock.calls[0]?.[1]?.body;
    expect(JSON.parse(typeof body === 'string' ? body : '{}')).toMatchObject({
      secret: 'turnstile-secret',
      response: 'token',
      remoteip: '203.0.113.7',
    });
  });

  it('sends the email when everything checks out', async () => {
    turnstileReplies(true);
    const fields = { ...VALID, [TURNSTILE_RESPONSE_FIELD]: 'token' };
    const state = await sendContactMessage(IDLE, formData(fields));

    expect(state).toEqual({ status: 'success' });
    expect(sgMail.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'to@example.com',
        from: 'from@example.com',
        replyTo: 'ada@example.com',
        subject: '[davie3.com] Hello there — Ada Lovelace',
      }),
    );
  });

  it('returns an error with the values when SendGrid fails', async () => {
    turnstileReplies(true);
    vi.mocked(sgMail.send).mockRejectedValue(new Error('SendGrid down'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const fields = { ...VALID, [TURNSTILE_RESPONSE_FIELD]: 'token' };
    const state = await sendContactMessage(IDLE, formData(fields));

    expect(state.status).toBe('error');
    if (state.status !== 'error') return;
    expect(state.values.message).toBe(VALID.message);
  });
});
