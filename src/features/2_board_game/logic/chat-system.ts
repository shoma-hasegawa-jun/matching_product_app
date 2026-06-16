export type ChatType = 
  | "guild"      // ギルドチャット
  | "private"    // プライベートチャット
  | "global";    // グローバルチャット

export type MessageType =
  | "text"       // テキストメッセージ
  | "image"      // 画像メッセージ
  | "system";    // システムメッセージ

export interface ChatMessage {
  id: string;
  type: MessageType;
  content: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  timestamp: Date;
  isEdited: boolean;
  isDeleted: boolean;
  reactions: Array<{
    emoji: string;
    userIds: string[];
  }>;
}

export interface ChatChannel {
  id: string;
  type: ChatType;
  name: string;
  description?: string;
  members: string[];  // userId[]
  messages: ChatMessage[];
  lastMessageAt: Date;
  isMuted: boolean;
  unreadCount: number;
}

export interface ChatState {
  channels: Record<string, ChatChannel>;
  activeChannelId: string | null;
  userChannels: Record<string, string[]>;  // userId -> channelIds
}

// チャンネルの作成
export const createChannel = (
  state: ChatState,
  channel: ChatChannel
): ChatState => {
  return {
    ...state,
    channels: {
      ...state.channels,
      [channel.id]: channel
    },
    userChannels: {
      ...state.userChannels,
      ...channel.members.reduce((acc, userId) => ({
        ...acc,
        [userId]: [...(state.userChannels[userId] || []), channel.id]
      }), {})
    }
  };
};

// メッセージの送信
export const sendMessage = (
  state: ChatState,
  channelId: string,
  message: Omit<ChatMessage, "id" | "timestamp" | "isEdited" | "isDeleted" | "reactions">
): ChatState => {
  const channel = state.channels[channelId];
  if (!channel) return state;

  const newMessage: ChatMessage = {
    ...message,
    id: crypto.randomUUID(),
    timestamp: new Date(),
    isEdited: false,
    isDeleted: false,
    reactions: []
  };

  return {
    ...state,
    channels: {
      ...state.channels,
      [channelId]: {
        ...channel,
        messages: [...channel.messages, newMessage],
        lastMessageAt: new Date()
      }
    }
  };
};

// メッセージの編集
export const editMessage = (
  state: ChatState,
  channelId: string,
  messageId: string,
  newContent: string
): ChatState => {
  const channel = state.channels[channelId];
  if (!channel) return state;

  return {
    ...state,
    channels: {
      ...state.channels,
      [channelId]: {
        ...channel,
        messages: channel.messages.map(msg =>
          msg.id === messageId
            ? { ...msg, content: newContent, isEdited: true }
            : msg
        )
      }
    }
  };
};

// メッセージの削除
export const deleteMessage = (
  state: ChatState,
  channelId: string,
  messageId: string
): ChatState => {
  const channel = state.channels[channelId];
  if (!channel) return state;

  return {
    ...state,
    channels: {
      ...state.channels,
      [channelId]: {
        ...channel,
        messages: channel.messages.map(msg =>
          msg.id === messageId
            ? { ...msg, isDeleted: true, content: "このメッセージは削除されました" }
            : msg
        )
      }
    }
  };
};

// リアクションの追加/削除
export const toggleReaction = (
  state: ChatState,
  channelId: string,
  messageId: string,
  emoji: string,
  userId: string
): ChatState => {
  const channel = state.channels[channelId];
  if (!channel) return state;

  return {
    ...state,
    channels: {
      ...state.channels,
      [channelId]: {
        ...channel,
        messages: channel.messages.map(msg => {
          if (msg.id !== messageId) return msg;

          const reaction = msg.reactions.find(r => r.emoji === emoji);
          if (!reaction) {
            return {
              ...msg,
              reactions: [...msg.reactions, { emoji, userIds: [userId] }]
            };
          }

          const hasReacted = reaction.userIds.includes(userId);
          return {
            ...msg,
            reactions: msg.reactions.map(r =>
              r.emoji === emoji
                ? {
                    ...r,
                    userIds: hasReacted
                      ? r.userIds.filter(id => id !== userId)
                      : [...r.userIds, userId]
                  }
                : r
            )
          };
        })
      }
    }
  };
};

// チャンネルのミュート/ミュート解除
export const toggleMute = (
  state: ChatState,
  channelId: string
): ChatState => {
  const channel = state.channels[channelId];
  if (!channel) return state;

  return {
    ...state,
    channels: {
      ...state.channels,
      [channelId]: {
        ...channel,
        isMuted: !channel.isMuted
      }
    }
  };
};

// 初期状態を作成する関数
export const createInitialChatState = (): ChatState => {
  return {
    channels: {},
    activeChannelId: null,
    userChannels: {}
  };
}; 