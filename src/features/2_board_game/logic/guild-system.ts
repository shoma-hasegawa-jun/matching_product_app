export type GuildRank = 
  | "leader"     // ギルドマスター
  | "officer"    // 幹部
  | "veteran"    // ベテラン
  | "member"     // 一般メンバー
  | "recruit";   // 新規メンバー

export type GuildPermission =
  | "invite"     // メンバー招待
  | "kick"       // メンバー追放
  | "promote"    // 昇格
  | "demote"     // 降格
  | "chat"       // チャット権限
  | "bank"       // ギルドバンク権限
  | "event";     // イベント開催権限

export interface GuildMember {
  userId: string;
  username: string;
  rank: GuildRank;
  joinedAt: Date;
  lastActive: Date;
  contribution: number;
  avatarUrl?: string;
}

export interface Guild {
  id: string;
  name: string;
  description: string;
  level: number;
  experience: number;
  members: GuildMember[];
  maxMembers: number;
  createdAt: Date;
  leaderId: string;
  iconUrl?: string;
  bannerUrl?: string;
  bank: {
    gold: number;
    items: Array<{
      id: string;
      quantity: number;
    }>;
  };
  announcements: Array<{
    id: string;
    title: string;
    content: string;
    createdAt: Date;
    createdBy: string;
  }>;
}

export interface GuildState {
  guilds: Record<string, Guild>;
  userGuilds: Record<string, string | undefined>; // userId -> guildId
  pendingInvites: Array<{
    id: string;
    guildId: string;
    userId: string;
    invitedBy: string;
    createdAt: Date;
  }>;
}

// ギルドの作成
export const createGuild = (
  state: GuildState,
  guild: Guild,
  leaderId: string
): GuildState => {
  return {
    ...state,
    guilds: {
      ...state.guilds,
      [guild.id]: guild
    },
    userGuilds: {
      ...state.userGuilds,
      [leaderId]: guild.id
    }
  };
};

// メンバーの追加
export const addMember = (
  state: GuildState,
  guildId: string,
  member: GuildMember
): GuildState => {
  const guild = state.guilds[guildId];
  if (!guild || guild.members.length >= guild.maxMembers) return state;

  return {
    ...state,
    guilds: {
      ...state.guilds,
      [guildId]: {
        ...guild,
        members: [...guild.members, member]
      }
    },
    userGuilds: {
      ...state.userGuilds,
      [member.userId]: guildId
    }
  };
};

// メンバーの削除
export const removeMember = (
  state: GuildState,
  guildId: string,
  userId: string
): GuildState => {
  const guild = state.guilds[guildId];
  if (!guild) return state;

  return {
    ...state,
    guilds: {
      ...state.guilds,
      [guildId]: {
        ...guild,
        members: guild.members.filter(m => m.userId !== userId)
      }
    },
    userGuilds: {
      ...state.userGuilds,
      [userId]: undefined
    }
  };
};

// メンバーのランク変更
export const changeMemberRank = (
  state: GuildState,
  guildId: string,
  userId: string,
  newRank: GuildRank
): GuildState => {
  const guild = state.guilds[guildId];
  if (!guild) return state;

  return {
    ...state,
    guilds: {
      ...state.guilds,
      [guildId]: {
        ...guild,
        members: guild.members.map(member =>
          member.userId === userId
            ? { ...member, rank: newRank }
            : member
        )
      }
    }
  };
};

// ギルドのレベルアップ
export const levelUpGuild = (
  state: GuildState,
  guildId: string
): GuildState => {
  const guild = state.guilds[guildId];
  if (!guild) return state;

  const newLevel = guild.level + 1;
  const newMaxMembers = Math.min(50, 10 + (newLevel - 1) * 2);

  return {
    ...state,
    guilds: {
      ...state.guilds,
      [guildId]: {
        ...guild,
        level: newLevel,
        maxMembers: newMaxMembers
      }
    }
  };
};

// 初期状態を作成する関数
export const createInitialGuildState = (): GuildState => {
  return {
    guilds: {},
    userGuilds: {},
    pendingInvites: []
  };
}; 