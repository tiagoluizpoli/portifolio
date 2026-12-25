// Email and WhatsApp number are build settings, never written in this public repo. Errors name the setting and
// never its value, because build logs are public.
export const LINKEDIN_URL = 'https://www.linkedin.com/in/tiago-seuaciuc';
export const GITHUB_URL = 'https://github.com/tiagoluizpoli';

/** A `mailto:` or wa.me link that opens with `text` already written; with no text it is the plain link. */
export function withMessage(base: string, text: string, subject = ''): string {
  if (!text) return base;
  if (!base.startsWith('mailto:')) return `${base}?text=${encodeURIComponent(text)}`;
  // Email apps expect CRLF line breaks.
  const body = text.replace(/\r?\n/g, '\r\n');
  return `${base}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export interface ContactSettings {
  email: string;
  /** Digits only, the form wa.me expects. */
  whatsapp: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// People type numbers with +, spaces, dashes or brackets; only digits reach the link.
const PHONE_CHARACTERS = /^\+?[\d\s\-()]+$/;
// E.164 allows at most 15 digits; fewer than 8 can't be a country code plus a number.
const MIN_PHONE_DIGITS = 8;
const MAX_PHONE_DIGITS = 15;

// Obvious stand-ins for builds that never deploy: the reserved example.com domain and an all-zero number.
const STAND_IN_EMAIL = /@example\.com$/i;
const STAND_IN_PHONE = /^0+$/;

export function readContactSettings(env: Record<string, string | undefined>): ContactSettings {
  const { CONTACT_EMAIL, WHATSAPP_NUMBER, CONTACT_STAND_INS } = env;
  const email = CONTACT_EMAIL?.trim() ?? '';
  const typed = WHATSAPP_NUMBER?.trim() ?? '';
  const whatsapp = typed.replace(/\D/g, '');

  if (!email) throw new Error('CONTACT_EMAIL is missing or empty. Set it to build the site.');
  if (!EMAIL.test(email)) throw new Error('CONTACT_EMAIL is not an email address.');
  if (!typed) throw new Error('WHATSAPP_NUMBER is missing or empty. Set it to build the site.');
  const digitsInRange = whatsapp.length >= MIN_PHONE_DIGITS && whatsapp.length <= MAX_PHONE_DIGITS;
  if (!PHONE_CHARACTERS.test(typed) || !digitsInRange)
    throw new Error(
      `WHATSAPP_NUMBER is not a phone number: use ${MIN_PHONE_DIGITS} to ${MAX_PHONE_DIGITS} digits with the country code; +, spaces, dashes and brackets are allowed.`,
    );

  // Refused unless the build says so, so a deployed build can never ship a stand-in.
  const standIn = STAND_IN_EMAIL.test(email) || STAND_IN_PHONE.test(whatsapp);
  if (standIn && CONTACT_STAND_INS !== 'allow')
    throw new Error(
      'CONTACT_EMAIL or WHATSAPP_NUMBER is a stand-in. Set the real values, or CONTACT_STAND_INS=allow for a build that is never deployed.',
    );

  return { email, whatsapp };
}
