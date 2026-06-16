export type SwipeDirection = 'left' | 'right' | 'up' | 'down';

export interface SwipeCard {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  price: number;
  category: string;
  tags: string[];
}

export interface SwipeAction {
  cardId: string;
  direction: SwipeDirection;
  timestamp: Date;
}

export interface SwipeMatch {
  cardId: string;
  matched: boolean;
  timestamp: Date;
} 