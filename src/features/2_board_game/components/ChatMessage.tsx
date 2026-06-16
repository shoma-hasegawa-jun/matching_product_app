"use client";

import React from 'react';
import { ChatMessage as ChatMessageType } from '../logic/chat-system';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Smile } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';

interface ChatMessageProps {
  message: ChatMessageType;
  currentUserId: string;
  onEdit?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
  onReaction?: (emoji: string) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  currentUserId,
  onEdit,
  onDelete,
  onReaction,
}) => {
  const isOwnMessage = message.senderId === currentUserId;
  const canModify = isOwnMessage || message.type === 'system';

  return (
    <div className={`flex gap-2 ${isOwnMessage ? 'flex-row-reverse' : ''}`}>
      <Avatar className="h-8 w-8">
        <AvatarImage src={message.senderAvatar} />
        <AvatarFallback>
          {message.senderName.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className={`flex flex-col ${isOwnMessage ? 'items-end' : ''}`}>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{message.senderName}</span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(message.timestamp, { addSuffix: true, locale: ja })}
          </span>
        </div>

        <div className="group relative">
          <div className={`rounded-lg p-2 ${
            message.type === 'system'
              ? 'bg-muted text-muted-foreground'
              : isOwnMessage
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted'
          }`}>
            {message.isDeleted ? (
              <span className="italic text-muted-foreground">
                {message.content}
              </span>
            ) : (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            )}
          </div>

          {canModify && !message.isDeleted && (
            <div className={`absolute top-0 ${
              isOwnMessage ? 'left-0 -translate-x-full' : 'right-0 translate-x-full'
            } hidden group-hover:block`}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align={isOwnMessage ? 'end' : 'start'}>
                  {onEdit && (
                    <DropdownMenuItem onClick={() => onEdit(message.id)}>
                      編集
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem onClick={() => onDelete(message.id)}>
                      削除
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>

        {message.reactions.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {message.reactions.map((reaction) => (
              <Button
                key={reaction.emoji}
                variant="ghost"
                size="sm"
                className={`h-6 px-2 ${
                  reaction.userIds.includes(currentUserId)
                    ? 'bg-primary/10'
                    : ''
                }`}
                onClick={() => onReaction?.(reaction.emoji)}
              >
                <span className="mr-1">{reaction.emoji}</span>
                <span className="text-xs">{reaction.userIds.length}</span>
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}; 