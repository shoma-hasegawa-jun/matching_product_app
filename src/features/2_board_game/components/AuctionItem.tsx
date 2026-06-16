"use client";

import React from 'react';
import { AuctionItem as AuctionItemType, AuctionStatus } from '../logic/auction-system';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';
import Image from 'next/image';
import { Timer, Users, Heart, Bell } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PriceAlertDialog } from './PriceAlertDialog';
import { type NotificationPriority } from '../logic/auction-system';
import { cn } from '@/lib/utils';

interface AuctionItemProps {
  item: AuctionItemType;
  currentUserId: string;
  isFavorite?: boolean;
  hasPriceAlert?: boolean;
  onBid?: (amount: number) => void;
  onEnd?: () => void;
  onCancel?: () => void;
  onToggleFavorite?: () => void;
  onSetPriceAlert?: (data: {
    targetPrice: number;
    isAbove: boolean;
    priority: NotificationPriority;
  }) => void;
  onRemovePriceAlert?: () => void;
}

const statusColors: Record<AuctionStatus, string> = {
  active: "bg-green-500",
  ended: "bg-gray-500",
  cancelled: "bg-red-500",
};

const statusLabels: Record<AuctionStatus, string> = {
  active: "入札受付中",
  ended: "終了",
  cancelled: "キャンセル",
};

export const AuctionItem: React.FC<AuctionItemProps> = ({
  item,
  currentUserId,
  isFavorite = false,
  hasPriceAlert = false,
  onBid,
  onEnd,
  onCancel,
  onToggleFavorite,
  onSetPriceAlert,
  onRemovePriceAlert,
}) => {
  const [bidAmount, setBidAmount] = React.useState(
    item.currentPrice + item.minimumBidIncrement
  );
  const [showPriceAlertDialog, setShowPriceAlertDialog] = React.useState(false);
  const [targetPrice, setTargetPrice] = React.useState(item.currentPrice);
  const [isAbove, setIsAbove] = React.useState(true);
  const isSeller = item.sellerId === currentUserId;
  const canBid = item.status === "active" && !isSeller;
  const canManage = item.status === "active" && isSeller;

  const handleBid = () => {
    if (bidAmount > item.currentPrice) {
      onBid?.(bidAmount);
      setBidAmount(item.currentPrice + item.minimumBidIncrement);
    }
  };

  const handleSetPriceAlert = () => {
    onSetPriceAlert?.({ targetPrice, isAbove, priority: 'low' });
    setShowPriceAlertDialog(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>{item.name}</CardTitle>
            <p className="text-sm text-muted-foreground">
              出品者: {item.sellerName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onSetPriceAlert && (
              <PriceAlertDialog
                currentPrice={item.currentPrice}
                onSetPriceAlert={onSetPriceAlert}
              />
            )}
            {onToggleFavorite && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggleFavorite}
              >
                <Heart
                  className={cn("h-5 w-5", {
                    "fill-red-500 text-red-500": isFavorite,
                  })}
                />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {item.imageUrl && (
            <div className="relative h-48 w-full overflow-hidden rounded-lg">
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                className="object-cover"
              />
            </div>
          )}

          {item.description && (
            <p className="text-sm text-muted-foreground">
              {item.description}
            </p>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm font-medium">現在価格</div>
              <div className="text-2xl font-bold">
                ¥{item.currentPrice.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-sm font-medium">開始価格</div>
              <div className="text-lg">
                ¥{item.startingPrice.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Timer className="h-4 w-4" />
            <span>
              {item.status === "active"
                ? `残り${formatDistanceToNow(item.endTime, { locale: ja })}`
                : `終了: ${formatDistanceToNow(item.endTime, { addSuffix: true, locale: ja })}`}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{item.bids.length}件の入札</span>
          </div>

          {canBid && (
            <div className="flex gap-2">
              <Input
                type="number"
                min={item.currentPrice + item.minimumBidIncrement}
                step={item.minimumBidIncrement}
                value={bidAmount}
                onChange={(e) => setBidAmount(Number(e.target.value))}
                className="flex-1"
              />
              <Button onClick={handleBid}>
                入札する
              </Button>
            </div>
          )}

          {canManage && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={onCancel}
                className="text-destructive"
              >
                キャンセル
              </Button>
              <Button onClick={onEnd}>
                終了する
              </Button>
            </div>
          )}
        </div>
      </CardContent>

      {item.bids.length > 0 && (
        <CardFooter>
          <div className="w-full space-y-2">
            <div className="text-sm font-medium">入札履歴</div>
            <div className="space-y-1">
              {item.bids.slice(-3).reverse().map((bid) => (
                <div
                  key={bid.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span>{bid.bidderName}</span>
                  <span className="font-medium">
                    ¥{bid.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}; 