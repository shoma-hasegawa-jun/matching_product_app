export interface ReviewImage {
  url: string;
  description?: string;
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  content: string;
  images?: ReviewImage[];
  helpfulCount: number;
  unhelpfulCount: number;
  createdAt: Date;
  updatedAt: Date;
} 