import { Linking } from 'react-native';

/**
 * Native Android is consumption-only. The owner previously accepted the risk
 * of linking out, but the 31 Dec 2026 instruction prioritizes Play policy
 * compliance and supersedes that decision for this candidate. Existing
 * server entitlements still work; the website has its own payment adapter.
 * Do not re-enable without verified Play program enrolment and approval.
 */
export const LINK_OUT = false;
export const UNLOCK_URL = 'https://orbitmbbs.site/unlock';

/** Fail closed even when another caller invokes this helper directly. */
export function openUnlock(): void {
  if (LINK_OUT) Linking.openURL(UNLOCK_URL).catch(() => undefined);
}
