export interface User {
  id: string;
  email: string;
  username: string;
  passwordHash?: string;
  refreshTokenHash?: string | null;
  displayName: string;
  avatarUrl?: string | null;
  authProvider: string;
  emailVerified: boolean;
  createdAt: string | Date;
  trees?: any[];
  notifications?: any[];
}
