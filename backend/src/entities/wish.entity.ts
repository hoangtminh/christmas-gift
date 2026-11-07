import { Tree } from './tree.entity';

export interface Wish {
  id: string;
  treeId: string;
  tree?: Tree;
  userId?: string | null;
  author: string;
  isAnonymous: boolean;
  message: string;
  cardImageUrl?: string | null;
  theme: string;
  icon: string;
  positionX: number;
  positionY: number;
  positionZ: number;
  normalX: number;
  normalY: number;
  normalZ: number;
  likes: number;
  createdAt: string | Date;
}
