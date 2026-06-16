import React from 'react';
import { FriendRequest } from '../logic/friend-system';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

interface FriendRequestsProps {
  requests: FriendRequest[];
  onAccept: (request: FriendRequest) => void;
  onReject: (request: FriendRequest) => void;
  onBlock: (request: FriendRequest) => void;
}

export const FriendRequests: React.FC<FriendRequestsProps> = ({
  requests,
  onAccept,
  onReject,
  onBlock,
}) => {
  const pendingRequests = requests.filter(
    (request) => request.status === 'pending'
  );

  if (pendingRequests.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        保留中のフレンドリクエストはありません
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto bg-card rounded-lg shadow-lg">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">フレンドリクエスト</h2>
        <Badge variant="secondary" className="ml-2">
          {pendingRequests.length}
        </Badge>
      </div>
      <ScrollArea className="h-[300px]">
        <div className="p-4 space-y-4">
          {pendingRequests.map((request) => (
            <div
              key={request.id}
              className="flex items-center justify-between p-3 rounded-lg bg-accent/50"
            >
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback>
                    {request.fromUserId.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">ユーザーID: {request.fromUserId}</div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => onAccept(request)}
                >
                  承認
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onReject(request)}
                >
                  拒否
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onBlock(request)}
                >
                  ブロック
                </Button>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}; 