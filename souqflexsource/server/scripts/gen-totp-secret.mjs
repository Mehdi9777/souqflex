// Generate an ADMIN_TOTP_SECRET (base32) and an otpauth:// URL to enrol it in
// an authenticator app (Google Authenticator, Aegis, 1Password, ...).
// Usage: node server/scripts/gen-totp-secret.mjs
import { generateTotpSecret } from '../security.mjs';

const { secret, otpauth } = generateTotpSecret('SouqFlex Admin', 'SouqFlex');

console.log(`ADMIN_TOTP_SECRET=${secret}`);
console.log('');
console.log('Add this to your authenticator app (scan as "otpauth" / manual entry):');
console.log(otpauth);
