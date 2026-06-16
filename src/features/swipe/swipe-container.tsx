'use client';

import { useState } from 'react';
import { SwipeCard } from './swipe-card';
import { SwipeCard as SwipeCardType, SwipeAction } from '@/lib/types/swipe';

interface SwipeContainerProps {
  cards: SwipeCardType[];
  onSwipe: (action: SwipeAction) => void;
}

export function SwipeContainer({ cards, onSwipe }: SwipeContainerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeHistory, setSwipeHistory] = useState<SwipeAction[]>([]);

  const handleSwipe = (direction: 'left' | 'right') => {
    const currentCard = cards[currentIndex];
    const action: SwipeAction = {
      cardId: currentCard.id,
      direction,
      timestamp: new Date(),
    };

    onSwipe(action);
    setSwipeHistory([...swipeHistory, action]);
    setCurrentIndex(currentIndex + 1);
  };

  if (currentIndex >= cards.length) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <p className="text-lg text-gray-600">すべての商品を確認しました</p>
      </div>
    );
  }

  return (
    <div className="relative h-[500px]">
      {cards.slice(currentIndex, currentIndex + 3).map((card, index) => (
        <div
          key={card.id}
          className="absolute w-full"
          style={{
            zIndex: 3 - index,
            transform: `translateY(${index * 10}px)`,
          }}
        >
          <SwipeCard
            card={card}
            onSwipe={handleSwipe}
          />
        </div>
      ))}
    </div>
  );
} 