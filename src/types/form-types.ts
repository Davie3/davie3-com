import { z } from 'zod';

import { CONTACT_FORM_CONSTRAINTS } from '@/constants/config/form-config';

/**
 * Contact form field definitions (without the cross-field refinement).
 *
 * The single source of truth for the form's field-level validation. The server
 * action (`src/app/contact/actions.ts`) validates with `CONTACT_FORM_SCHEMA`;
 * the form mirrors the same limits as HTML attributes via
 * `CONTACT_FORM_CONSTRAINTS`.
 */
const CONTACT_FORM_FIELDS = z.object({
  name: z
    .string()
    .min(CONTACT_FORM_CONSTRAINTS.NAME.MIN_LENGTH, 'Name must be at least 2 characters.')
    .max(CONTACT_FORM_CONSTRAINTS.NAME.MAX_LENGTH, 'Name must be less than 100 characters.'),
  email: z
    .email('Please enter a valid email address.')
    .max(CONTACT_FORM_CONSTRAINTS.EMAIL.MAX_LENGTH, 'Email address is too long.'),
  confirmEmail: z
    .email('Please enter a valid email address.')
    .max(CONTACT_FORM_CONSTRAINTS.EMAIL.MAX_LENGTH, 'Email address is too long.'),
  subject: z
    .string()
    .min(CONTACT_FORM_CONSTRAINTS.SUBJECT.MIN_LENGTH, 'Subject must be at least 3 characters.')
    .max(CONTACT_FORM_CONSTRAINTS.SUBJECT.MAX_LENGTH, 'Subject must be less than 200 characters.'),
  message: z
    .string()
    .min(CONTACT_FORM_CONSTRAINTS.MESSAGE.MIN_LENGTH, 'Message must be at least 10 characters.')
    .max(CONTACT_FORM_CONSTRAINTS.MESSAGE.MAX_LENGTH, 'Message must be less than 2000 characters.'),
});

/**
 * Contact form validation schema: the fields, plus the email and its
 * confirmation must match.
 */
export const CONTACT_FORM_SCHEMA = CONTACT_FORM_FIELDS.refine(
  (data) => data.email === data.confirmEmail,
  { error: 'Email addresses must match.', path: ['confirmEmail'] },
);

/**
 * Form-related type definitions.
 */
export type ContactFormValues = z.infer<typeof CONTACT_FORM_SCHEMA>;

export type ContactFormField = keyof ContactFormValues;

/**
 * Result of the contact server action, read by `useActionState`. Failed
 * submissions echo the values back, because React resets the form after
 * every action.
 */
export type ContactFormState =
  | { readonly status: 'idle' }
  | { readonly status: 'success' }
  | {
      readonly status: 'invalid' | 'captcha' | 'error';
      readonly values: Readonly<Record<ContactFormField, string>>;
      readonly fieldErrors?: Readonly<Partial<Record<ContactFormField, string[]>>>;
    };
