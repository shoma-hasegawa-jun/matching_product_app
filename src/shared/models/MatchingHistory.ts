import { MatchingHistory as PrismaMatchingHistory } from "@prisma/client";

export type MatchingHistory = Omit<PrismaMatchingHistory, 'product'> & {
  product: {
    id: string;
    name: string;
    description: string;
    tags: string[];
    category: string;
    price: number;
    imageUrl: string;
  };
};

export interface MatchingHistoryResponse {
  id: string;
  userId: string;
  productId: string;
  product: {
    id: string;
    name: string;
    description: string;
    tags: string[];
    category: string;
    price: number;
    imageUrl: string;
  };
  user: {
    id: string;
    name: string;
    level: number;
  };
  action: {
    id: string;
    name: string;
    description: string;
  };
  createdAt: Date;
  updatedAt: Date;
  matched: boolean;
  timestamp: Date;
  feedback?: {
    rating: number;
    comment?: string;
  };
}

export interface MatchingStats {
  totalMatches: number;
  likes: number;
  dislikes: number;
  matchRate: number;
  recentMatches: MatchingHistory[];
  categoryStats: {
    category: string;
    count: number;
    percentage: number;
  }[];
  tagStats: {
    tag: string;
    count: number;
    percentage: number;
  }[];
} 