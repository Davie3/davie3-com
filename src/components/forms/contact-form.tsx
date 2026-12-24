'use client';

import { CircleCheck, Mail, MessageSquare, User } from 'lucide-react';
import { useActionState, useEffect, useRef, useState } from 'react';

import { sendContactMessage } from '@/app/contact/actions';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Turnstile } from '@/components/ui/turnstile-widget';
import { CONTACT_FORM_CONSTRAINTS } from '@/constants/config/form-config';
import { CONTACT_FORM } from '@/constants/pages/contact-page';
import { UI_MESSAGES } from '@/constants/shared';
import { CONTACT_FORM_FIELD_NAMES, readContactFormValues } from '@/lib/utils/form-data-utils';

import type { ContactFormField, ContactFormState } from '@/types/form-types';
import type { TurnstileInstance } from '@marsidev/react-turnstile';
import type { JSX } from 'react';

const INITIAL_STATE: ContactFormState = { status: 'idle' };

/**
 * Calls the server action, turning a failed request (rate limit, timeout,
 * offline) into the form's error state instead of an error page, so the
 * visitor keeps what they typed.
 */
async function submitContactForm(
  previous: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  try {
    return await sendContactMessage(previous, formData);
  } catch {
    return { status: 'error', values: readContactFormValues(formData) };
  }
}

type ContactFormBodyProps = {
  onReset: () => void;
};

function ContactFormBody({ onReset }: ContactFormBodyProps): JSX.Element {
  const [state, formAction, isPending] = useActionState(submitContactForm, INITIAL_STATE);
  const [messageLength, setMessageLength] = useState(0);
  const [dismissedState, setDismissedState] = useState<ContactFormState | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const turnstileRef = useRef<TurnstileInstance>(undefined);

  useEffect(() => {
    // A Turnstile token is single-use. Validation failures never reach
    // siteverify, so only a captcha or send failure needs a new one.
    if (state.status === 'captcha' || state.status === 'error') {
      turnstileRef.current?.reset();
    }

    // Errors only the server catches (e.g. mismatched emails): focus the first one.
    if (state.status === 'invalid') {
      const firstInvalid = CONTACT_FORM_FIELD_NAMES.find((field) => state.fieldErrors?.[field]);
      const element = firstInvalid && formRef.current?.elements.namedItem(firstInvalid);
      if (element instanceof HTMLElement) element.focus();
    }
  }, [state]);

  if (state.status === 'success') {
    return (
      <Card variant="elevated" className="animate-stagger-fade-in mx-auto max-w-3xl">
        <CardContent className="space-y-6 py-12 text-center">
          <div className="mx-auto flex-center h-20 w-20 rounded-lg border-2">
            <CircleCheck className="h-10 w-10" />
          </div>
          <div className="space-y-3">
            <h3 className="text-3xl">{CONTACT_FORM.SUCCESS_HEADING}</h3>
            <p className="text-lg">{CONTACT_FORM.SUCCESS_MESSAGE}</p>
          </div>
          <Button onClick={onReset} variant="outline" size="lg" className="mx-auto">
            {CONTACT_FORM.SUCCESS_BUTTON}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const values = state.status === 'idle' ? undefined : state.values;
  const fieldErrors = state.status === 'idle' ? undefined : state.fieldErrors;
  const errorFor = (field: ContactFormField): string | undefined => fieldErrors?.[field]?.[0];
  const showCaptchaError = state.status === 'captcha' && dismissedState !== state;

  return (
    <Card variant="glass" className="animate-stagger-fade-in mx-auto max-w-3xl">
      <CardContent>
        <form ref={formRef} action={formAction} className="space-y-6">
          {/* Locked while sending: React resets the fields to the echoed values afterwards, so edits made meanwhile would be lost */}
          <fieldset disabled={isPending} className="min-w-0 space-y-6">
            <FormField
              label={CONTACT_FORM.LABEL_NAME}
              name="name"
              error={errorFor('name')}
              required
            >
              <Input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                minLength={CONTACT_FORM_CONSTRAINTS.NAME.MIN_LENGTH}
                maxLength={CONTACT_FORM_CONSTRAINTS.NAME.MAX_LENGTH}
                defaultValue={values?.name}
                error={errorFor('name')}
                variant={errorFor('name') ? 'error' : 'default'}
                placeholder={CONTACT_FORM.PLACEHOLDER_NAME}
                icon={<User className="h-5 w-5" />}
                iconPosition="left"
              />
            </FormField>

            <FormField
              label={CONTACT_FORM.LABEL_EMAIL}
              name="email"
              error={errorFor('email')}
              required
            >
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={CONTACT_FORM_CONSTRAINTS.EMAIL.MAX_LENGTH}
                defaultValue={values?.email}
                error={errorFor('email')}
                variant={errorFor('email') ? 'error' : 'default'}
                placeholder={CONTACT_FORM.PLACEHOLDER_EMAIL}
                icon={<Mail className="h-5 w-5" />}
                iconPosition="left"
              />
            </FormField>

            <FormField
              label={CONTACT_FORM.LABEL_CONFIRM_EMAIL}
              name="confirmEmail"
              error={errorFor('confirmEmail')}
              required
            >
              <Input
                id="confirmEmail"
                name="confirmEmail"
                type="email"
                autoComplete="email"
                required
                maxLength={CONTACT_FORM_CONSTRAINTS.EMAIL.MAX_LENGTH}
                defaultValue={values?.confirmEmail}
                error={errorFor('confirmEmail')}
                variant={errorFor('confirmEmail') ? 'error' : 'default'}
                placeholder={CONTACT_FORM.PLACEHOLDER_CONFIRM_EMAIL}
                icon={<Mail className="h-5 w-5" />}
                iconPosition="left"
              />
            </FormField>

            <FormField
              label={CONTACT_FORM.LABEL_SUBJECT}
              name="subject"
              error={errorFor('subject')}
              required
            >
              <Input
                id="subject"
                name="subject"
                type="text"
                required
                minLength={CONTACT_FORM_CONSTRAINTS.SUBJECT.MIN_LENGTH}
                maxLength={CONTACT_FORM_CONSTRAINTS.SUBJECT.MAX_LENGTH}
                defaultValue={values?.subject}
                error={errorFor('subject')}
                variant={errorFor('subject') ? 'error' : 'default'}
                placeholder={CONTACT_FORM.PLACEHOLDER_SUBJECT}
                icon={<MessageSquare className="h-5 w-5" />}
                iconPosition="left"
              />
            </FormField>

            <FormField
              label={CONTACT_FORM.LABEL_MESSAGE}
              name="message"
              error={errorFor('message')}
              required
            >
              <Textarea
                id="message"
                name="message"
                required
                minLength={CONTACT_FORM_CONSTRAINTS.MESSAGE.MIN_LENGTH}
                maxLength={CONTACT_FORM_CONSTRAINTS.MESSAGE.MAX_LENGTH}
                defaultValue={values?.message}
                onChange={(event) => {
                  setMessageLength(event.target.value.length);
                }}
                charCount={messageLength}
                error={errorFor('message')}
                variant={errorFor('message') ? 'error' : 'default'}
                placeholder={CONTACT_FORM.PLACEHOLDER_MESSAGE}
                rows={6}
              />
            </FormField>
          </fieldset>

          {/* The widget is an iframe, not a labelable control, so a group names it instead of a <label> */}
          <div role="group" aria-labelledby="turnstile-captcha-label" className="space-y-2">
            <p id="turnstile-captcha-label" className="text-sm font-medium tracking-wide">
              {CONTACT_FORM.LABEL_CAPTCHA}
            </p>
            <div className="flex justify-center pt-2">
              <Turnstile ref={turnstileRef} />
            </div>
          </div>

          {showCaptchaError && (
            <Alert
              variant="error"
              onDismiss={() => {
                setDismissedState(state);
              }}
            >
              {CONTACT_FORM.CAPTCHA_ERROR}
            </Alert>
          )}

          <Button type="submit" variant="primary" size="lg" loading={isPending} className="w-full">
            {isPending ? UI_MESSAGES.FORM_SUBMITTING : UI_MESSAGES.FORM_SUBMIT}
          </Button>

          {state.status === 'error' && <Alert variant="error">{CONTACT_FORM.ERROR_MESSAGE}</Alert>}
        </form>
      </CardContent>
    </Card>
  );
}

/**
 * Contact form, submitted to the `sendContactMessage` server action.
 * "Send another message" remounts the body, which clears the action state.
 */
export function ContactForm(): JSX.Element {
  const [formKey, setFormKey] = useState(0);

  return (
    <ContactFormBody
      key={formKey}
      onReset={() => {
        setFormKey((key) => key + 1);
      }}
    />
  );
}
