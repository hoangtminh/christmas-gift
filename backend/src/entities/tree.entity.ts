import { User } from './user.entity';
import { Wish } from './wish.entity';

export interface Tree {
  id: string;
  userId?: string | null;
  user?: User | null;
  title: string;
  slug: string;
  accessCode?: string;
  isPrivate?: boolean;
  privacyMode?: 'open' | 'approval_required';
  maxPlayers?: number;
  requireConsent?: boolean;
  treeStyle: string;
  starColor: string;
  lightColor: string;
  musicTrack: string;
  createdAt: string | Date;
  wishes?: Wish[];
}
