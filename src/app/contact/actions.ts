'use server';

import sgMail from '@sendgrid/mail';
import { headers } from 'next/headers';
import { z } from 'zod';

import { EMAIL_CONFIG } from '@/constants/config/email-config';
import { CLOUDFLARE_API } from '@/constants/config/external-api-config';
import { TURNSTILE_RESPONSE_FIELD } from '@/constants/config/form-config';
import { getServerEnv } from '@/env';
import { formatEmailTimestamp } from '@/lib/utils/date-utils';
import { renderContactFormTemplate, generateContactFormText } from '@/lib/utils/email-template';
import { sanitizeToPlainText } from '@/lib/utils/sanitize';
import { CONTACT_FORM_SCHEMA } from '@/types/form-types';

import type { ContactFormField, ContactFormState } from '@/types/form-types';

const TurnstileResponseSchema = z.object({
  success: z.boolean(),
});

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

function readValues(formData: FormData): Record<ContactFormField, string> {
  return {
    name: readField(formData, 'name'),
    email: readField(formData, 'email'),
    confirmEmail: readField(formData, 'confirmEmail'),
    subject: readField(formData, 'subject'),
    message: readField(formData, 'message'),
  };
}

async function verifyTurnstile({
  secret,
  token,
  remoteIp,
}: {
  secret: string;
  token: string;
  remoteIp: string | null;
}): Promise<boolean> {
  const response = await fetch(CLOUDFLARE_API.TURNSTILE_VERIFY_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret,
      response: token,
      // Cloudflare proxies every request, so this is the visitor's address.
      ...(remoteIp && { remoteip: remoteIp }),
    }),
  });

  const body: unknown = await response.json();
  return TurnstileResponseSchema.parse(body).success;
}

/**
 * Contact form server action: validates the fields, verifies the Turnstile
 * token, and emails the message through SendGrid.
 */
export async function sendContactMessage(
  _previous: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const values = readValues(formData);

  const validation = CONTACT_FORM_SCHEMA.safeParse(values);
  if (!validation.success) {
    return {
      status: 'invalid',
      values,
      fieldErrors: z.flattenError(validation.error).fieldErrors,
    };
  }

  const token = readField(formData, TURNSTILE_RESPONSE_FIELD);
  if (!token) {
    return { status: 'captcha', values };
  }

  try {
    const serverEnv = getServerEnv();
    const requestHeaders = await headers();

    const verified = await verifyTurnstile({
      secret: serverEnv.TURNSTILE_SECRET_KEY,
      token,
      remoteIp: requestHeaders.get('cf-connecting-ip'),
    });
    if (!verified) {
      return { status: 'captcha', values };
    }

    // Strip markup to clean plain text. HTML-escaping happens later, only when
    // these values are interpolated into the HTML email template — escaping here
    // would corrupt the subject/replyTo headers and the plain-text body.
    const { name, email, subject, message } = validation.data;
    const templateData = {
      name: sanitizeToPlainText(name),
      email: sanitizeToPlainText(email),
      subject: sanitizeToPlainText(subject),
      message: sanitizeToPlainText(message),
      timestamp: formatEmailTimestamp(),
    };

    sgMail.setApiKey(serverEnv.SENDGRID_API_KEY);
    await sgMail.send({
      to: serverEnv.SENDGRID_TO_EMAIL,
      from: serverEnv.SENDGRID_FROM_EMAIL,
      replyTo: templateData.email,
      subject: EMAIL_CONFIG.CONTACT_FORM.SUBJECT_TEMPLATE(templateData.subject, templateData.name),
      text: generateContactFormText(templateData),
      html: renderContactFormTemplate(templateData),
    });

    return { status: 'success' };
  } catch (error) {
    console.error('Error sending contact message:', error);
    return { status: 'error', values };
  }
}
