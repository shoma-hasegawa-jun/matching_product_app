'use client';

import { motion, PanInfo } from 'framer-motion';
import Image from 'next/image';
import { SwipeCard as SwipeCardType } from '@/lib/types/swipe';
import { Card, CardContent } from '@/components/ui/card';

interface SwipeCardProps {
  card: SwipeCardType;
  onSwipe: (direction: 'left' | 'right') => void;
}

export function SwipeCard({ card, onSwipe }: SwipeCardProps) {
  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 100;
    if (Math.abs(info.offset.x) > threshold) {
      onSwipe(info.offset.x > 0 ? 'right' : 'left');
    }
  };

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      className="w-full max-w-sm mx-auto"
    >
      <Card className="overflow-hidden">
        <div className="relative h-64">
          <Image
            src={card.imageUrl}
            alt={card.title}
            fill
            className="object-cover"
            priority
          />
        </div>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold">{card.title}</h3>
          <p className="text-sm text-gray-600 mt-2">{card.description}</p>
          <div className="mt-4 flex justify-between items-center">
            <span className="text-lg font-bold">¥{card.price.toLocaleString()}</span>
            <div className="flex gap-2">
              {card.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-gray-100 rounded-full text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
} 