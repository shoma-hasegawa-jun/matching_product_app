"use client";

import { Achievement, AchievementProgress } from "../logic/achievement-system";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Trophy, Lock } from "lucide-react";

interface AchievementCardProps {
  achievement: Achievement;
  progress?: AchievementProgress;
}

const getRarityColor = (rarity: Achievement["rarity"]) => {
  switch (rarity) {
    case "common":
      return "bg-gray-500";
    case "uncommon":
      return "bg-green-500";
    case "rare":
      return "bg-blue-500";
    case "epic":
      return "bg-purple-500";
    case "legendary":
      return "bg-yellow-500";
    default:
      return "bg-gray-500";
  }
};

export const AchievementCard = ({ achievement, progress }: AchievementCardProps) => {
  const progressValue = progress ? (progress.currentValue / achievement.requirement) * 100 : 0;
  const isCompleted = progress?.isCompleted;

  return (
    <Card className={`relative overflow-hidden ${achievement.isHidden && !isCompleted ? "opacity-50" : ""}`}>
      <div className={`absolute top-0 right-0 w-2 h-full ${getRarityColor(achievement.rarity)}`} />
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">
            {achievement.isHidden && !isCompleted ? (
              <span className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                隠しアチーブメント
              </span>
            ) : (
              achievement.name
            )}
          </CardTitle>
          {isCompleted && <Trophy className="w-5 h-5 text-yellow-500" />}
        </div>
      </CardHeader>
      <CardContent>
        {!achievement.isHidden || isCompleted ? (
          <>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              {achievement.description}
            </p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>進捗</span>
                <span>
                  {progress?.currentValue || 0} / {achievement.requirement}
                </span>
              </div>
              <Progress value={progressValue} className="h-2" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="secondary">
                経験値 +{achievement.reward.experience}
              </Badge>
              <Badge variant="secondary">
                ゴールド +{achievement.reward.gold}
              </Badge>
              {achievement.reward.specialReward && (
                <Badge variant="secondary">
                  {achievement.reward.specialReward}
                </Badge>
              )}
            </div>
          </>
        ) : (
          <p className="text-sm text-gray-500 italic">
            このアチーブメントはまだ解禁されていません
          </p>
        )}
      </CardContent>
    </Card>
  );
}; 