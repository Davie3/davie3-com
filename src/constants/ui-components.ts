/**
 * UI component constants and configurations
 * Form messages and component-specific settings
 */

import { UI_MESSAGES } from './shared';

/**
 * Form messages configuration
 */
export const FORM_MESSAGES = {
  SUBMITTING: UI_MESSAGES.FORM_SUBMITTING,
  SUBMIT: UI_MESSAGES.FORM_SUBMIT,
} as const;

/**
 * Footer component configuration
 */
export const FOOTER_CONFIG = {
  STARTING_YEAR: 2025,
  ICON_SIZE: 24,
} as const;
