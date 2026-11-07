const KNOWN_UNSAFE_JWT_DEFAULTS = new Set([
  'christmas-secret-key-2025',
  'christmas-super-tree-jwt-key-2026',
  'christmas-super-tree-refresh-key-2026',
  'christmas-super-secret-jwt-key-2026',
  'christmas-super-secret-refresh-key-2026',
]);

const DEV_FALLBACK_JWT_SECRET = 'christmas-super-tree-jwt-key-2026';
const DEV_FALLBACK_JWT_REFRESH_SECRET = 'christmas-super-tree-refresh-key-2026';

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CRITICAL: JWT_SECRET environment variable must be configured in production.');
  }
  return DEV_FALLBACK_JWT_SECRET;
}

export function getJwtRefreshSecret(): string {
  const secret = process.env.JWT_REFRESH_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CRITICAL: JWT_REFRESH_SECRET environment variable must be configured in production.');
  }
  return DEV_FALLBACK_JWT_REFRESH_SECRET;
}

export function assertProductionJwtSecrets(): void {
  if (process.env.NODE_ENV !== 'production') return;

  for (const key of ['JWT_SECRET', 'JWT_REFRESH_SECRET'] as const) {
    const val = process.env[key]?.trim();
    if (!val || val.length < 32 || KNOWN_UNSAFE_JWT_DEFAULTS.has(val)) {
      throw new Error(
        `CRITICAL SECURITY ERROR: ${key} is missing, shorter than 32 characters, or set to a known default placeholder in NODE_ENV=production.`,
      );
    }
  }
}

// Track active session version / logout revocation per userId and jti
const userActiveSessionId = new Map<string, string>();
const userLogoutAtMs = new Map<string, number>();

export function setActiveUserSession(userId: string, sessionId: string): void {
  if (!userId) return;
  userActiveSessionId.set(userId, sessionId);
}

export function revokeUserSessions(userId: string): void {
  if (!userId) return;
  userActiveSessionId.set(userId, '__LOGGED_OUT__');
  userLogoutAtMs.set(userId, Date.now());
}

export function isJwtPayloadRevoked(payload: any): boolean {
  const userId = payload?.sub || payload?.id;
  if (!userId) return true;

  const activeSid = userActiveSessionId.get(userId);
  if (activeSid === '__LOGGED_OUT__') {
    return true;
  }
  if (activeSid && payload?.sid && payload.sid !== activeSid) {
    return true;
  }

  const logoutMs = userLogoutAtMs.get(userId);
  if (logoutMs && typeof payload?.iat === 'number' && payload.iat * 1000 <= logoutMs) {
    return true;
  }
  return false;
}

