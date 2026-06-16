"use client";

import React, { useState } from 'react';
import { TradeOffer as TradeOfferComponent } from '../components/TradeOffer';
import { TradeItem as TradeItemComponent } from '../components/TradeItem';
import {
  TradeState,
  TradeItem,
  createInitialTradeState,
  createTradeOffer,
  acceptTradeOffer,
  rejectTradeOffer,
  cancelTradeOffer,
  completeTrade,
} from '../logic/trade-system';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Send } from 'lucide-react';

interface TradeScreenProps {
  currentUserId: string;
  currentUserName: string;
  currentUserItems: TradeItem[];
  onTradeComplete: (offerId: string) => void;
}

export const TradeScreen: React.FC<TradeScreenProps> = ({
  currentUserId,
  currentUserName,
  currentUserItems,
  onTradeComplete,
}) => {
  const [tradeState, setTradeState] = useState<TradeState>(createInitialTradeState());
  const [selectedItems, setSelectedItems] = useState<TradeItem[]>([]);
  const [receiverId, setReceiverId] = useState('');
  const [message, setMessage] = useState('');
  const [isCreatingOffer, setIsCreatingOffer] = useState(false);

  const handleCreateOffer = () => {
    if (!receiverId || selectedItems.length === 0) return;

    setTradeState(prev =>
      createTradeOffer(prev, {
        senderId: currentUserId,
        receiverId,
        senderItems: selectedItems,
        receiverItems: [], // 相手の出品は空
        message,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24時間後に期限切れ
      })
    );

    setSelectedItems([]);
    setReceiverId('');
    setMessage('');
    setIsCreatingOffer(false);
  };

  const handleAcceptOffer = (offerId: string) => {
    setTradeState(prev => acceptTradeOffer(prev, offerId));
  };

  const handleRejectOffer = (offerId: string) => {
    setTradeState(prev => rejectTradeOffer(prev, offerId));
  };

  const handleCancelOffer = (offerId: string) => {
    setTradeState(prev => cancelTradeOffer(prev, offerId));
  };

  const handleCompleteTrade = (offerId: string) => {
    setTradeState(prev => completeTrade(prev, offerId));
    onTradeComplete(offerId);
  };

  const userOffers = tradeState.userOffers[currentUserId] || [];
  const pendingOffers = userOffers.filter(
    offerId => tradeState.offers[offerId].status === "pending"
  );
  const activeOffers = userOffers.filter(
    offerId => tradeState.offers[offerId].status === "accepted"
  );
  const completedOffers = userOffers.filter(
    offerId => tradeState.offers[offerId].status === "completed"
  );

  return (
    <div className="container mx-auto p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">トレード</h1>
        <Dialog open={isCreatingOffer} onOpenChange={setIsCreatingOffer}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              新しい取引
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>新しい取引を作成</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  相手のユーザーID
                </label>
                <Input
                  value={receiverId}
                  onChange={(e) => setReceiverId(e.target.value)}
                  placeholder="ユーザーIDを入力"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  出品するアイテム
                </label>
                <div className="space-y-2">
                  {currentUserItems.map((item) => (
                    <TradeItemComponent
                      key={item.id}
                      item={item}
                      isRemovable
                      onRemove={() =>
                        setSelectedItems(prev =>
                          prev.filter((i) => i.id !== item.id)
                        )
                      }
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  メッセージ
                </label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="取引に関するメッセージを入力"
                />
              </div>

              <Button onClick={handleCreateOffer} className="w-full">
                <Send className="mr-2 h-4 w-4" />
                取引を開始
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            取引待ち
            {pendingOffers.length > 0 && (
              <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                {pendingOffers.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="active">
            進行中
            {activeOffers.length > 0 && (
              <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                {activeOffers.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed">完了</TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <ScrollArea className="h-[calc(100vh-12rem)]">
            <div className="space-y-4 p-4">
              {pendingOffers.map((offerId) => (
                <TradeOfferComponent
                  key={offerId}
                  offer={tradeState.offers[offerId]}
                  currentUserId={currentUserId}
                  onAccept={() => handleAcceptOffer(offerId)}
                  onReject={() => handleRejectOffer(offerId)}
                  onCancel={() => handleCancelOffer(offerId)}
                />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="active">
          <ScrollArea className="h-[calc(100vh-12rem)]">
            <div className="space-y-4 p-4">
              {activeOffers.map((offerId) => (
                <TradeOfferComponent
                  key={offerId}
                  offer={tradeState.offers[offerId]}
                  currentUserId={currentUserId}
                  onComplete={() => handleCompleteTrade(offerId)}
                />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="completed">
          <ScrollArea className="h-[calc(100vh-12rem)]">
            <div className="space-y-4 p-4">
              {completedOffers.map((offerId) => (
                <TradeOfferComponent
                  key={offerId}
                  offer={tradeState.offers[offerId]}
                  currentUserId={currentUserId}
                />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}; 