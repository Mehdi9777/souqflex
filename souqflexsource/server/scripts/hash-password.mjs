// Generate an ADMIN_PASSWORD_HASH (scrypt) from a plaintext password.
// Usage: node server/scripts/hash-password.mjs "your-strong-password"
import { hashPassword } from '../security.mjs';

const password = process.argv[2];
if (!password) {
  console.error('Usage: node server/scripts/hash-password.mjs "<password>"');
  process.exit(1);
}

console.log(hashPassword(password));
