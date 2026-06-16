"use client";

import React, { useState } from 'react';
import { ChatChannel as ChatChannelComponent } from '../components/ChatChannel';
import { ChatState, ChatChannel, createInitialChatState, sendMessage, editMessage, deleteMessage, toggleReaction } from '../logic/chat-system';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Hash, Users, Volume2, VolumeX } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';

interface ChatScreenProps {
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  currentUserId,
  currentUserName,
  currentUserAvatar,
}) => {
  const [chatState, setChatState] = useState<ChatState>(createInitialChatState());
  const [newChannelName, setNewChannelName] = useState('');
  const [isCreatingChannel, setIsCreatingChannel] = useState(false);

  const handleCreateChannel = () => {
    if (!newChannelName.trim()) return;

    const newChannel: ChatChannel = {
      id: crypto.randomUUID(),
      type: 'guild',
      name: newChannelName,
      members: [currentUserId],
      messages: [],
      lastMessageAt: new Date(),
      isMuted: false,
      unreadCount: 0
    };

    setChatState(prev => ({
      ...prev,
      channels: {
        ...prev.channels,
        [newChannel.id]: newChannel
      },
      userChannels: {
        ...prev.userChannels,
        [currentUserId]: [...(prev.userChannels[currentUserId] || []), newChannel.id]
      },
      activeChannelId: newChannel.id
    }));

    setNewChannelName('');
    setIsCreatingChannel(false);
  };

  const handleSendMessage = (channelId: string, content: string) => {
    setChatState(prev => sendMessage(prev, channelId, {
      type: 'text',
      content,
      senderId: currentUserId,
      senderName: currentUserName,
      senderAvatar: currentUserAvatar
    }));
  };

  const handleEditMessage = (channelId: string, messageId: string, newContent: string) => {
    setChatState(prev => editMessage(prev, channelId, messageId, newContent));
  };

  const handleDeleteMessage = (channelId: string, messageId: string) => {
    setChatState(prev => deleteMessage(prev, channelId, messageId));
  };

  const handleReaction = (channelId: string, messageId: string, emoji: string) => {
    setChatState(prev => toggleReaction(prev, channelId, messageId, emoji, currentUserId));
  };

  const activeChannel = chatState.activeChannelId
    ? chatState.channels[chatState.activeChannelId]
    : null;

  return (
    <div className="flex h-full">
      {/* サイドバー */}
      <div className="w-64 border-r">
        <div className="p-4">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setIsCreatingChannel(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            チャンネルを作成
          </Button>
        </div>

        <ScrollArea className="h-[calc(100vh-8rem)]">
          <div className="space-y-1 p-2">
            {Object.values(chatState.channels)
              .filter(channel => channel.members.includes(currentUserId))
              .map(channel => (
                <Button
                  key={channel.id}
                  variant={chatState.activeChannelId === channel.id ? "secondary" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setChatState(prev => ({
                    ...prev,
                    activeChannelId: channel.id
                  }))}
                >
                  <Hash className="h-4 w-4 mr-2" />
                  {channel.name}
                  {channel.unreadCount > 0 && (
                    <span className="ml-auto bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs">
                      {channel.unreadCount}
                    </span>
                  )}
                </Button>
              ))}
          </div>
        </ScrollArea>
      </div>

      {/* メインコンテンツ */}
      <div className="flex-1">
        {activeChannel ? (
          <ChatChannelComponent
            channel={activeChannel}
            currentUserId={currentUserId}
            onSendMessage={(content) => handleSendMessage(activeChannel.id, content)}
            onEditMessage={(messageId, newContent) =>
              handleEditMessage(activeChannel.id, messageId, newContent)
            }
            onDeleteMessage={(messageId) =>
              handleDeleteMessage(activeChannel.id, messageId)
            }
            onReaction={(messageId, emoji) =>
              handleReaction(activeChannel.id, messageId, emoji)
            }
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            チャンネルを選択してください
          </div>
        )}
      </div>

      {/* チャンネル作成モーダル */}
      {isCreatingChannel && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm">
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="bg-background p-6 rounded-lg shadow-lg">
              <h2 className="text-lg font-semibold mb-4">チャンネルを作成</h2>
              <Input
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="チャンネル名を入力"
                className="mb-4"
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsCreatingChannel(false)}
                >
                  キャンセル
                </Button>
                <Button onClick={handleCreateChannel}>
                  作成
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 