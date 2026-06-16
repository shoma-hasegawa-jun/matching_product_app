export type FriendStatus = 
  | "online"    // オンライン
  | "offline"   // オフライン
  | "away"      // 離席中
  | "busy";     // 忙しい

export type FriendRequestStatus =
  | "pending"   // 保留中
  | "accepted"  // 承認済み
  | "rejected"  // 拒否済み
  | "blocked";  // ブロック済み

export interface Friend {
  id: string;
  userId: string;
  username: string;
  status: FriendStatus;
  lastSeen?: Date;
  level: number;
  avatarUrl?: string;
  isFavorite: boolean;
  note?: string;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: FriendRequestStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface FriendState {
  friends: Friend[];
  friendRequests: FriendRequest[];
  blockedUsers: string[];
}

// フレンドの追加
export const addFriend = (
  state: FriendState,
  friend: Friend
): FriendState => {
  return {
    ...state,
    friends: [...state.friends, friend]
  };
};

// フレンドの削除
export const removeFriend = (
  state: FriendState,
  friendId: string
): FriendState => {
  return {
    ...state,
    friends: state.friends.filter(f => f.id !== friendId)
  };
};

// フレンドリクエストの送信
export const sendFriendRequest = (
  state: FriendState,
  request: FriendRequest
): FriendState => {
  return {
    ...state,
    friendRequests: [...state.friendRequests, request]
  };
};

// フレンドリクエストの承認
export const acceptFriendRequest = (
  state: FriendState,
  requestId: string,
  friend: Friend
): FriendState => {
  const updatedRequests = state.friendRequests.map(request => 
    request.id === requestId
      ? { ...request, status: "accepted" as const, updatedAt: new Date() }
      : request
  ) as FriendRequest[];

  return {
    ...state,
    friendRequests: updatedRequests,
    friends: [...state.friends, friend]
  };
};

// フレンドリクエストの拒否
export const rejectFriendRequest = (
  state: FriendState,
  requestId: string
): FriendState => {
  return {
    ...state,
    friendRequests: state.friendRequests.map(request =>
      request.id === requestId
        ? { ...request, status: "rejected", updatedAt: new Date() }
        : request
    )
  };
};

// ユーザーのブロック
export const blockUser = (
  state: FriendState,
  userId: string
): FriendState => {
  return {
    ...state,
    blockedUsers: [...state.blockedUsers, userId],
    friends: state.friends.filter(f => f.userId !== userId),
    friendRequests: state.friendRequests.filter(
      request => request.fromUserId !== userId && request.toUserId !== userId
    )
  };
};

// ユーザーのブロック解除
export const unblockUser = (
  state: FriendState,
  userId: string
): FriendState => {
  return {
    ...state,
    blockedUsers: state.blockedUsers.filter(id => id !== userId)
  };
};

// フレンドのステータス更新
export const updateFriendStatus = (
  state: FriendState,
  friendId: string,
  status: FriendStatus
): FriendState => {
  return {
    ...state,
    friends: state.friends.map(friend =>
      friend.id === friendId
        ? { ...friend, status, lastSeen: new Date() }
        : friend
    )
  };
};

// フレンドのお気に入り設定
export const toggleFavorite = (
  state: FriendState,
  friendId: string
): FriendState => {
  return {
    ...state,
    friends: state.friends.map(friend =>
      friend.id === friendId
        ? { ...friend, isFavorite: !friend.isFavorite }
        : friend
    )
  };
};

// フレンドのメモ更新
export const updateFriendNote = (
  state: FriendState,
  friendId: string,
  note: string
): FriendState => {
  return {
    ...state,
    friends: state.friends.map(friend =>
      friend.id === friendId
        ? { ...friend, note }
        : friend
    )
  };
};

// 初期状態を作成する関数
export const createInitialFriendState = (): FriendState => {
  return {
    friends: [],
    friendRequests: [],
    blockedUsers: []
  };
}; 