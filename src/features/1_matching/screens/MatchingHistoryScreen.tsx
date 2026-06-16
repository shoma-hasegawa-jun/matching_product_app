"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { matchingHistoryService } from "../services/matchingHistoryService";
import { MatchingHistory, MatchingStats } from "@/shared/models/MatchingHistory";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

export default function MatchingHistoryScreen() {
  const { userId } = useAuth();
  const [histories, setHistories] = useState<MatchingHistory[]>([]);
  const [stats, setStats] = useState<MatchingStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [historyData, statsData] = await Promise.all([
          matchingHistoryService.getUserHistory(userId),
          matchingHistoryService.getMatchingStats(userId),
        ]);
        setHistories(historyData);
        setStats(statsData);
      } catch (err) {
        setError("データの取得に失敗しました");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">データが見つかりません</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">マッチング履歴</h1>

      {/* 統計情報 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold mb-2">総マッチング数</h3>
          <p className="text-2xl font-bold">{stats.totalMatches}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold mb-2">いいね数</h3>
          <p className="text-2xl font-bold text-green-500">{stats.likes}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold mb-2">スキップ数</h3>
          <p className="text-2xl font-bold text-red-500">{stats.dislikes}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold mb-2">マッチング率</h3>
          <p className="text-2xl font-bold text-blue-500">
            {stats.matchRate.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* カテゴリー別統計 */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">カテゴリー別統計</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.categoryStats.map((stat) => (
            <div key={stat.category} className="border rounded p-4">
              <h3 className="font-semibold mb-2">{stat.category}</h3>
              <div className="flex justify-between items-center">
                <span>{stat.count}件</span>
                <span className="text-blue-500">{stat.percentage.toFixed(1)}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* タグ別統計 */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">タグ別統計</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.tagStats.map((stat) => (
            <div key={stat.tag} className="border rounded p-4">
              <h3 className="font-semibold mb-2">{stat.tag}</h3>
              <div className="flex justify-between items-center">
                <span>{stat.count}件</span>
                <span className="text-blue-500">{stat.percentage.toFixed(1)}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 最近のマッチング履歴 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">最近のマッチング履歴</h2>
        <div className="space-y-4">
          {stats.recentMatches.map((history) => (
            <div
              key={history.id}
              className="border rounded p-4 flex items-center justify-between"
            >
              <div className="flex items-center space-x-4">
                <img
                  src={history.product.imageUrl}
                  alt={history.product.name}
                  className="w-16 h-16 object-cover rounded"
                />
                <div>
                  <h3 className="font-semibold">{history.product.name}</h3>
                  <p className="text-sm text-gray-500">
                    {format(new Date(history.createdAt), "yyyy年MM月dd日 HH:mm", {
                      locale: ja,
                    })}
                  </p>
                </div>
              </div>
              <div
                className={`px-3 py-1 rounded-full text-sm ${
                  history.action === "like"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {history.action === "like" ? "いいね" : "スキップ"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 