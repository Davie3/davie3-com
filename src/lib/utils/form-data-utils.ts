import type { ContactFormField } from '@/types/form-types';

/**
 * Contact form fields in on-screen order, so focus can move to the first
 * invalid one.
 */
export const CONTACT_FORM_FIELD_NAMES = [
  'name',
  'email',
  'confirmEmail',
  'subject',
  'message',
] as const satisfies readonly ContactFormField[];

/**
 * A text field from submitted form data, or `''`. Multipart encoding turns
 * every line break into CRLF; they're turned back into `\n` so lengths match
 * what the browser counted against `maxLength`.
 */
export function readFormField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value.replace(/\r\n?/g, '\n') : '';
}

/**
 * Every contact form field from submitted form data.
 */
export function readContactFormValues(formData: FormData): Record<ContactFormField, string> {
  return {
    name: readFormField(formData, 'name'),
    email: readFormField(formData, 'email'),
    confirmEmail: readFormField(formData, 'confirmEmail'),
    subject: readFormField(formData, 'subject'),
    message: readFormField(formData, 'message'),
  };
}
