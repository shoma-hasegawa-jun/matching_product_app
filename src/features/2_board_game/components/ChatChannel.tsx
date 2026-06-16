"use client";

import React, { useState, useRef, useEffect } from 'react';
import { ChatChannel as ChatChannelType, ChatMessage } from '../logic/chat-system';
import { ChatMessage as ChatMessageComponent } from './ChatMessage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Smile } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';

interface ChatChannelProps {
  channel: ChatChannelType;
  currentUserId: string;
  onSendMessage: (content: string) => void;
  onEditMessage: (messageId: string, newContent: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onReaction: (messageId: string, emoji: string) => void;
}

export const ChatChannel: React.FC<ChatChannelProps> = ({
  channel,
  currentUserId,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onReaction,
}) => {
  const [message, setMessage] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [channel.messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    if (editingMessageId) {
      onEditMessage(editingMessageId, message);
      setEditingMessageId(null);
    } else {
      onSendMessage(message);
    }
    setMessage('');
  };

  const handleEdit = (messageId: string) => {
    const message = channel.messages.find(m => m.id === messageId);
    if (message) {
      setMessage(message.content);
      setEditingMessageId(messageId);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-4">
        <h2 className="text-lg font-semibold">{channel.name}</h2>
        {channel.description && (
          <p className="text-sm text-muted-foreground">{channel.description}</p>
        )}
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {channel.messages.map((msg) => (
            <ChatMessageComponent
              key={msg.id}
              message={msg}
              currentUserId={currentUserId}
              onEdit={handleEdit}
              onDelete={onDeleteMessage}
              onReaction={(emoji) => onReaction(msg.id, emoji)}
            />
          ))}
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="border-t p-4">
        <div className="flex gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={editingMessageId ? "メッセージを編集..." : "メッセージを入力..."}
            className="flex-1"
          />
          <Button type="submit" size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}; 