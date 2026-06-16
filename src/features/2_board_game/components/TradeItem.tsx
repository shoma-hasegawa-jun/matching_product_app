"use client";

import React from 'react';
import { TradeItem as TradeItemType } from '../logic/trade-system';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

interface TradeItemProps {
  item: TradeItemType;
  onRemove?: () => void;
  isRemovable?: boolean;
}

export const TradeItem: React.FC<TradeItemProps> = ({
  item,
  onRemove,
  isRemovable = false,
}) => {
  return (
    <Card className="relative">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {item.imageUrl && (
            <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md">
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                className="object-cover"
              />
            </div>
          )}
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-medium">{item.name}</h3>
                {item.description && (
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </div>
              <Badge variant="outline">
                {item.type === 'currency' ? '通貨' : '商品'}
              </Badge>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-medium">
                数量: {item.amount}
              </span>
              {isRemovable && onRemove && (
                <button
                  onClick={onRemove}
                  className="text-sm text-destructive hover:underline"
                >
                  削除
                </button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}; 