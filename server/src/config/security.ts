import crypto from 'crypto';

// Generate a cryptographically strong ephemeral 256-bit fallback secret for local dev/test
// so no hardcoded weak JWT secret ever lives in source code.
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

export function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'SECURITY ERROR: JWT_SECRET environment variable (min 16 chars) is required in production.'
    );
  }
  return EPHEMERAL_DEV_SECRET;
}
