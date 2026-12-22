/** Browser storage key for the cookie choice: {"choice": "granted" | "denied", "at": <ms>}. */
export const CONSENT_KEY = "cookie-consent";
/** Ask again after 12 months (stated in the Cookie Policy). */
export const CONSENT_MAX_AGE = 365 * 24 * 60 * 60 * 1000;
