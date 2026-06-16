import React from 'react';
import { FriendList } from '../components/FriendList';
import { FriendRequests } from '../components/FriendRequests';
import {
  Friend,
  FriendRequest,
  FriendState,
  createInitialFriendState,
  addFriend,
  removeFriend,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  blockUser,
  unblockUser,
  updateFriendStatus,
  toggleFavorite,
  updateFriendNote,
} from '../logic/friend-system';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { UserPlus, Users } from 'lucide-react';

export const FriendScreen: React.FC = () => {
  const [state, setState] = React.useState<FriendState>(createInitialFriendState());
  const [selectedTab, setSelectedTab] = React.useState('friends');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isAddFriendDialogOpen, setIsAddFriendDialogOpen] = React.useState(false);
  const [newFriendId, setNewFriendId] = React.useState('');

  // フレンドの追加
  const handleAddFriend = () => {
    if (!newFriendId) return;

    const newFriend: Friend = {
      id: Math.random().toString(36).substr(2, 9),
      userId: newFriendId,
      username: `User${newFriendId.slice(0, 4)}`,
      status: 'offline',
      level: 1,
      isFavorite: false,
    };

    setState((prev) => addFriend(prev, newFriend));
    setNewFriendId('');
    setIsAddFriendDialogOpen(false);
  };

  // フレンドの削除
  const handleRemoveFriend = (friend: Friend) => {
    setState((prev) => removeFriend(prev, friend.id));
  };

  // フレンドリクエストの送信
  const handleSendFriendRequest = (toUserId: string) => {
    const newRequest: FriendRequest = {
      id: Math.random().toString(36).substr(2, 9),
      fromUserId: 'current-user-id', // 実際の実装では現在のユーザーIDを使用
      toUserId,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setState((prev) => sendFriendRequest(prev, newRequest));
  };

  // フレンドリクエストの承認
  const handleAcceptRequest = (request: FriendRequest) => {
    const newFriend: Friend = {
      id: Math.random().toString(36).substr(2, 9),
      userId: request.fromUserId,
      username: `User${request.fromUserId.slice(0, 4)}`,
      status: 'offline',
      level: 1,
      isFavorite: false,
    };

    setState((prev) => acceptFriendRequest(prev, request.id, newFriend));
  };

  // フレンドリクエストの拒否
  const handleRejectRequest = (request: FriendRequest) => {
    setState((prev) => rejectFriendRequest(prev, request.id));
  };

  // ユーザーのブロック
  const handleBlockUser = (request: FriendRequest) => {
    setState((prev) => blockUser(prev, request.fromUserId));
  };

  // フレンドのステータス更新
  const handleUpdateStatus = (friend: Friend, status: Friend['status']) => {
    setState((prev) => updateFriendStatus(prev, friend.id, status));
  };

  // フレンドのお気に入り設定
  const handleToggleFavorite = (friend: Friend) => {
    setState((prev) => toggleFavorite(prev, friend.id));
  };

  // フレンドのメモ更新
  const handleUpdateNote = (friend: Friend, note: string) => {
    setState((prev) => updateFriendNote(prev, friend.id, note));
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">フレンド</h1>
        <Dialog open={isAddFriendDialogOpen} onOpenChange={setIsAddFriendDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              フレンドを追加
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>フレンドを追加</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="friendId">ユーザーID</Label>
                <Input
                  id="friendId"
                  value={newFriendId}
                  onChange={(e) => setNewFriendId(e.target.value)}
                  placeholder="フレンドのユーザーIDを入力"
                />
              </div>
              <Button onClick={handleAddFriend} className="w-full">
                追加
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="friends">
            <Users className="mr-2 h-4 w-4" />
            フレンドリスト
          </TabsTrigger>
          <TabsTrigger value="requests">
            フレンドリクエスト
            {state.friendRequests.filter((r) => r.status === 'pending').length > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                {state.friendRequests.filter((r) => r.status === 'pending').length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="friends">
          <FriendList
            friends={state.friends}
            onFriendClick={(friend) => {
              // フレンドの詳細表示やチャット開始などの処理
              console.log('Friend clicked:', friend);
            }}
            onMessageClick={(friend) => {
              // メッセージ送信画面への遷移
              console.log('Message clicked:', friend);
            }}
            onFavoriteToggle={handleToggleFavorite}
            onMoreClick={(friend) => {
              // その他のアクション（ブロック、削除など）
              console.log('More clicked:', friend);
            }}
          />
        </TabsContent>

        <TabsContent value="requests">
          <FriendRequests
            requests={state.friendRequests}
            onAccept={handleAcceptRequest}
            onReject={handleRejectRequest}
            onBlock={handleBlockUser}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}; 