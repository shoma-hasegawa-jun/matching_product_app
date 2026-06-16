"use client";

import { useState } from "react";
import { AchievementCard } from "../components/AchievementCard";
import { ACHIEVEMENTS, AchievementCategory, AchievementState } from "../logic/achievement-system";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface AchievementScreenProps {
  achievementState: AchievementState;
}

export const AchievementScreen = ({ achievementState }: AchievementScreenProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory | "all">("all");

  const filteredAchievements = ACHIEVEMENTS.filter(achievement => {
    const matchesSearch = achievement.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      achievement.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || achievement.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories: (AchievementCategory | "all")[] = [
    "all",
    "battle",
    "collection",
    "quest",
    "social",
    "special"
  ];

  const getCategoryLabel = (category: AchievementCategory | "all") => {
    switch (category) {
      case "all":
        return "すべて";
      case "battle":
        return "戦闘";
      case "collection":
        return "収集";
      case "quest":
        return "クエスト";
      case "social":
        return "ソーシャル";
      case "special":
        return "特別";
      default:
        return category;
    }
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold">アチーブメント</h1>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="アチーブメントを検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
      </div>

      <Tabs 
        defaultValue="all" 
        onValueChange={(value) => setSelectedCategory(value as AchievementCategory | "all")}
      >
        <TabsList className="grid grid-cols-6">
          {categories.map((category) => (
            <TabsTrigger key={category} value={category}>
              {getCategoryLabel(category)}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAchievements.map((achievement) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                progress={achievementState.achievements[achievement.id]}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold">合計ポイント</span>
          <span className="text-2xl font-bold">{achievementState.totalPoints}</span>
        </div>
        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          達成済み: {achievementState.unlockedAchievements.length} / {ACHIEVEMENTS.length}
        </div>
      </div>
    </div>
  );
}; 