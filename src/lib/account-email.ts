const PHONE_ACCOUNT_EMAIL_SUFFIX = "@phone.accounts.oilbar.local";

export function buildPhoneAccountEmail(normalizedPhone: string) {
  const digits = normalizedPhone.replace(/\D/g, "");
  return `phone-${digits}${PHONE_ACCOUNT_EMAIL_SUFFIX}`;
}

export function isPhoneAccountEmail(email: string | null | undefined) {
  return Boolean(email?.endsWith(PHONE_ACCOUNT_EMAIL_SUFFIX));
}

const GUEST_ACCOUNT_EMAIL_SUFFIX = "@guest.accounts.oilbar.local";

/** Placeholder email for the silent account a visitor gets on their first add-to-cart. */
export function buildGuestAccountEmail(token: string) {
  return `guest-${token}${GUEST_ACCOUNT_EMAIL_SUFFIX}`;
}

export function isGuestAccountEmail(email: string | null | undefined) {
  return Boolean(email?.endsWith(GUEST_ACCOUNT_EMAIL_SUFFIX));
}

/** True for emails the store generated itself, which must never be shown to customers. */
export function isPlaceholderAccountEmail(email: string | null | undefined) {
  return isPhoneAccountEmail(email) || isGuestAccountEmail(email);
}
