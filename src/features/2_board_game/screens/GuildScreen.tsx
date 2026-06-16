"use client";

import React, { useState } from 'react';
import { Guild, GuildMember, GuildState, createInitialGuildState } from '../logic/guild-system';
import { GuildList } from '../components/GuildList';
import { GuildDetail } from '../components/GuildDetail';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface GuildScreenProps {
  currentUserId: string;
}

export const GuildScreen: React.FC<GuildScreenProps> = ({ currentUserId }) => {
  const [guildState, setGuildState] = useState<GuildState>(createInitialGuildState());
  const [selectedGuild, setSelectedGuild] = useState<Guild | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newGuildName, setNewGuildName] = useState('');
  const [newGuildDescription, setNewGuildDescription] = useState('');

  const handleCreateGuild = () => {
    if (!newGuildName.trim()) return;

    const newGuild: Guild = {
      id: crypto.randomUUID(),
      name: newGuildName,
      description: newGuildDescription,
      level: 1,
      experience: 0,
      members: [{
        userId: currentUserId,
        username: "ユーザー名", // TODO: 実際のユーザー名を取得
        rank: "leader",
        joinedAt: new Date(),
        lastActive: new Date(),
        contribution: 0
      }],
      maxMembers: 10,
      createdAt: new Date(),
      leaderId: currentUserId,
      bank: {
        gold: 0,
        items: []
      },
      announcements: []
    };

    setGuildState(prev => ({
      ...prev,
      guilds: {
        ...prev.guilds,
        [newGuild.id]: newGuild
      },
      userGuilds: {
        ...prev.userGuilds,
        [currentUserId]: newGuild.id
      }
    }));

    setNewGuildName('');
    setNewGuildDescription('');
    setIsCreateDialogOpen(false);
  };

  const handleGuildClick = (guild: Guild) => {
    setSelectedGuild(guild);
  };

  const handleMemberClick = (member: GuildMember) => {
    // TODO: メンバー詳細モーダルを表示
    console.log('Member clicked:', member);
  };

  const handleSettingsClick = () => {
    // TODO: ギルド設定モーダルを表示
    console.log('Settings clicked');
  };

  const handleLeaveGuild = () => {
    if (!selectedGuild) return;

    setGuildState(prev => ({
      ...prev,
      guilds: {
        ...prev.guilds,
        [selectedGuild.id]: {
          ...selectedGuild,
          members: selectedGuild.members.filter(m => m.userId !== currentUserId)
        }
      },
      userGuilds: {
        ...prev.userGuilds,
        [currentUserId]: undefined
      }
    }));

    setSelectedGuild(null);
  };

  return (
    <div className="container mx-auto p-4">
      {selectedGuild ? (
        <GuildDetail
          guild={selectedGuild}
          currentUserId={currentUserId}
          onMemberClick={handleMemberClick}
          onSettingsClick={handleSettingsClick}
          onLeaveGuild={handleLeaveGuild}
        />
      ) : (
        <GuildList
          guilds={Object.values(guildState.guilds)}
          onGuildClick={handleGuildClick}
          onCreateGuild={() => setIsCreateDialogOpen(true)}
        />
      )}

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ギルドを作成</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="guildName">ギルド名</Label>
              <Input
                id="guildName"
                value={newGuildName}
                onChange={(e) => setNewGuildName(e.target.value)}
                placeholder="ギルド名を入力"
              />
            </div>
            <div>
              <Label htmlFor="guildDescription">説明</Label>
              <Textarea
                id="guildDescription"
                value={newGuildDescription}
                onChange={(e) => setNewGuildDescription(e.target.value)}
                placeholder="ギルドの説明を入力"
              />
            </div>
            <Button
              onClick={handleCreateGuild}
              disabled={!newGuildName.trim()}
              className="w-full"
            >
              ギルドを作成
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}; 