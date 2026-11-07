import { User } from './user.entity';

export interface Notification {
  id: string;
  userId: string;
  user?: User;
  treeId?: string | null;
  wishId?: string | null;
  title: string;
  message: string;
  senderName: string;
  isRead: boolean;
  createdAt: string | Date;
}
