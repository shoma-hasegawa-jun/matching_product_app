"use client";

import React from 'react';
import { TradeOffer as TradeOfferType, TradeStatus } from '../logic/trade-system';
import { TradeItem } from './TradeItem';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';
import { ArrowRight, Check, X } from 'lucide-react';

interface TradeOfferProps {
  offer: TradeOfferType;
  currentUserId: string;
  onAccept?: () => void;
  onReject?: () => void;
  onCancel?: () => void;
  onComplete?: () => void;
}

const statusColors: Record<TradeStatus, string> = {
  pending: "bg-yellow-500",
  accepted: "bg-green-500",
  rejected: "bg-red-500",
  cancelled: "bg-gray-500",
  completed: "bg-blue-500"
};

const statusLabels: Record<TradeStatus, string> = {
  pending: "取引待ち",
  accepted: "取引成立",
  rejected: "取引拒否",
  cancelled: "取引キャンセル",
  completed: "取引完了"
};

export const TradeOffer: React.FC<TradeOfferProps> = ({
  offer,
  currentUserId,
  onAccept,
  onReject,
  onCancel,
  onComplete,
}) => {
  const isSender = offer.senderId === currentUserId;
  const canInteract = offer.status === "pending";
  const showCompleteButton = offer.status === "accepted";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            {isSender ? "送信した取引" : "受け取った取引"}
          </CardTitle>
          <Badge
            className={`${statusColors[offer.status]} text-white`}
          >
            {statusLabels[offer.status]}
          </Badge>
        </div>
        <div className="text-sm text-muted-foreground">
          {formatDistanceToNow(offer.createdAt, { addSuffix: true, locale: ja })}
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          <div>
            <h3 className="mb-2 font-medium">あなたの出品</h3>
            <div className="space-y-2">
              {(isSender ? offer.senderItems : offer.receiverItems).map((item) => (
                <TradeItem key={item.id} item={item} />
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <ArrowRight className="h-6 w-6 text-muted-foreground" />
          </div>

          <div>
            <h3 className="mb-2 font-medium">相手の出品</h3>
            <div className="space-y-2">
              {(isSender ? offer.receiverItems : offer.senderItems).map((item) => (
                <TradeItem key={item.id} item={item} />
              ))}
            </div>
          </div>

          {offer.message && (
            <div className="rounded-lg bg-muted p-3 text-sm">
              {offer.message}
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex justify-end gap-2">
        {canInteract && !isSender && (
          <>
            <Button
              variant="outline"
              onClick={onReject}
              className="text-destructive"
            >
              <X className="mr-2 h-4 w-4" />
              拒否
            </Button>
            <Button onClick={onAccept}>
              <Check className="mr-2 h-4 w-4" />
              承認
            </Button>
          </>
        )}

        {canInteract && isSender && (
          <Button
            variant="outline"
            onClick={onCancel}
            className="text-destructive"
          >
            <X className="mr-2 h-4 w-4" />
            キャンセル
          </Button>
        )}

        {showCompleteButton && (
          <Button onClick={onComplete}>
            <Check className="mr-2 h-4 w-4" />
            取引完了
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}; 