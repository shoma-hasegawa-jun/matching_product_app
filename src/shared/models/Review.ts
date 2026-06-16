export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  content: string;
  images?: string[];
  createdAt: string;
  updatedAt: string;
  helpfulCount: number;
  isVerifiedPurchase: boolean;
}

export interface CreateReviewInput {
  productId: string;
  rating: number;
  title: string;
  content: string;
  images?: string[];
}

export interface UpdateReviewInput {
  rating?: number;
  title?: string;
  content?: string;
  images?: string[];
} 