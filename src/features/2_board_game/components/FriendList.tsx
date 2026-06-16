import React from 'react';
import { Friend, FriendStatus } from '../logic/friend-system';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Star, StarOff, MessageSquare, MoreVertical } from 'lucide-react';

interface FriendListProps {
  friends: Friend[];
  onFriendClick: (friend: Friend) => void;
  onMessageClick: (friend: Friend) => void;
  onFavoriteToggle: (friend: Friend) => void;
  onMoreClick: (friend: Friend) => void;
}

const getStatusColor = (status: FriendStatus): string => {
  switch (status) {
    case 'online':
      return 'bg-green-500';
    case 'offline':
      return 'bg-gray-500';
    case 'away':
      return 'bg-yellow-500';
    case 'busy':
      return 'bg-red-500';
    default:
      return 'bg-gray-500';
  }
};

export const FriendList: React.FC<FriendListProps> = ({
  friends,
  onFriendClick,
  onMessageClick,
  onFavoriteToggle,
  onMoreClick,
}) => {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredFriends = friends.filter(friend =>
    friend.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedFriends = [...filteredFriends].sort((a, b) => {
    // お気に入りを優先
    if (a.isFavorite !== b.isFavorite) {
      return a.isFavorite ? -1 : 1;
    }
    // オンライン状態を優先
    if (a.status === 'online' && b.status !== 'online') return -1;
    if (a.status !== 'online' && b.status === 'online') return 1;
    // ユーザー名でソート
    return a.username.localeCompare(b.username);
  });

  return (
    <div className="w-full max-w-md mx-auto bg-card rounded-lg shadow-lg">
      <div className="p-4 border-b">
        <Input
          type="text"
          placeholder="フレンドを検索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full"
        />
      </div>
      <ScrollArea className="h-[600px]">
        <div className="p-4 space-y-2">
          {sortedFriends.map((friend) => (
            <div
              key={friend.id}
              className="flex items-center justify-between p-3 rounded-lg hover:bg-accent cursor-pointer"
              onClick={() => onFriendClick(friend)}
            >
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Avatar>
                    <AvatarImage src={friend.avatarUrl} />
                    <AvatarFallback>
                      {friend.username.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background ${getStatusColor(
                      friend.status
                    )}`}
                  />
                </div>
                <div>
                  <div className="font-medium">{friend.username}</div>
                  <div className="text-sm text-muted-foreground">
                    Lv.{friend.level}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFavoriteToggle(friend);
                  }}
                >
                  {friend.isFavorite ? (
                    <Star className="h-4 w-4 text-yellow-500" />
                  ) : (
                    <StarOff className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMessageClick(friend);
                  }}
                >
                  <MessageSquare className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoreClick(friend);
                  }}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}; 