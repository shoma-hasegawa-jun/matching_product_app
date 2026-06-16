"use client";

import React from 'react';
import { Guild, GuildMember, GuildRank } from '../logic/guild-system';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Users, Crown, Star, Settings, MessageSquare, Wallet, Calendar } from 'lucide-react';

interface GuildDetailProps {
  guild: Guild;
  currentUserId: string;
  onMemberClick: (member: GuildMember) => void;
  onSettingsClick: () => void;
  onLeaveGuild: () => void;
}

const getRankColor = (rank: GuildRank): string => {
  switch (rank) {
    case 'leader':
      return 'text-yellow-500';
    case 'officer':
      return 'text-purple-500';
    case 'veteran':
      return 'text-blue-500';
    case 'member':
      return 'text-green-500';
    case 'recruit':
      return 'text-gray-500';
    default:
      return 'text-gray-500';
  }
};

export const GuildDetail: React.FC<GuildDetailProps> = ({
  guild,
  currentUserId,
  onMemberClick,
  onSettingsClick,
  onLeaveGuild,
}) => {
  const isLeader = guild.leaderId === currentUserId;
  const currentMember = guild.members.find(m => m.userId === currentUserId);

  return (
    <div className="w-full max-w-4xl mx-auto bg-card rounded-lg shadow-lg">
      <div className="p-6 border-b">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={guild.iconUrl} />
            <AvatarFallback>
              {guild.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              {guild.name}
              <span className="text-sm text-muted-foreground">
                Lv.{guild.level}
              </span>
            </h1>
            <p className="text-muted-foreground">{guild.description}</p>
          </div>
          <div className="flex gap-2">
            {isLeader && (
              <Button variant="outline" onClick={onSettingsClick}>
                <Settings className="h-4 w-4 mr-2" />
                設定
              </Button>
            )}
            {!isLeader && (
              <Button variant="destructive" onClick={onLeaveGuild}>
                脱退
              </Button>
            )}
          </div>
        </div>
      </div>

      <Tabs defaultValue="members" className="p-4">
        <TabsList>
          <TabsTrigger value="members">
            <Users className="h-4 w-4 mr-2" />
            メンバー
          </TabsTrigger>
          <TabsTrigger value="chat">
            <MessageSquare className="h-4 w-4 mr-2" />
            チャット
          </TabsTrigger>
          <TabsTrigger value="bank">
            <Wallet className="h-4 w-4 mr-2" />
            バンク
          </TabsTrigger>
          <TabsTrigger value="events">
            <Calendar className="h-4 w-4 mr-2" />
            イベント
          </TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="mt-4">
          <ScrollArea className="h-[400px]">
            <div className="space-y-2">
              {guild.members.map((member) => (
                <Card
                  key={member.userId}
                  className="cursor-pointer hover:bg-accent transition-colors"
                  onClick={() => onMemberClick(member)}
                >
                  <CardContent className="p-4 flex items-center gap-4">
                    <Avatar>
                      <AvatarImage src={member.avatarUrl} />
                      <AvatarFallback>
                        {member.username.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{member.username}</span>
                        <span className={`text-sm ${getRankColor(member.rank)}`}>
                          {member.rank}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        貢献度: {member.contribution}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(member.lastActive).toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="chat" className="mt-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-muted-foreground">チャット機能は準備中です...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bank" className="mt-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">ギルドバンク</h3>
                <div className="text-xl font-bold">
                  {guild.bank.gold} ゴールド
                </div>
              </div>
              <p className="text-muted-foreground">アイテム一覧は準備中です...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="mt-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-muted-foreground">イベント機能は準備中です...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}; 