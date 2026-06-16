"use client";

import React from 'react';
import { Guild } from '../logic/guild-system';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Users, Crown, Star, Plus } from 'lucide-react';

interface GuildListProps {
  guilds: Guild[];
  onGuildClick: (guild: Guild) => void;
  onCreateGuild: () => void;
}

export const GuildList: React.FC<GuildListProps> = ({
  guilds,
  onGuildClick,
  onCreateGuild,
}) => {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredGuilds = guilds.filter(guild =>
    guild.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    guild.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedGuilds = [...filteredGuilds].sort((a, b) => {
    // レベルでソート
    if (a.level !== b.level) {
      return b.level - a.level;
    }
    // メンバー数でソート
    if (a.members.length !== b.members.length) {
      return b.members.length - a.members.length;
    }
    // 名前でソート
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="w-full max-w-4xl mx-auto bg-card rounded-lg shadow-lg">
      <div className="p-4 border-b flex justify-between items-center">
        <Input
          type="text"
          placeholder="ギルドを検索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-64"
        />
        <Button onClick={onCreateGuild}>
          <Plus className="h-4 w-4 mr-2" />
          ギルドを作成
        </Button>
      </div>
      <ScrollArea className="h-[600px]">
        <div className="p-4 space-y-4">
          {sortedGuilds.map((guild) => (
            <Card
              key={guild.id}
              className="cursor-pointer hover:bg-accent transition-colors"
              onClick={() => onGuildClick(guild)}
            >
              <CardHeader className="flex flex-row items-center space-x-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={guild.iconUrl} />
                  <AvatarFallback>
                    {guild.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2">
                    {guild.name}
                    <span className="text-sm text-muted-foreground">
                      Lv.{guild.level}
                    </span>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {guild.description}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{guild.members.length}/{guild.maxMembers}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Crown className="h-4 w-4 text-yellow-500" />
                    <span>
                      {guild.members.find(m => m.userId === guild.leaderId)?.username}
                    </span>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}; 