"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Upload } from "lucide-react";
import {
  type NotificationStats,
  type Notification,
  type AuctionItem,
  getDetailedNotificationStats,
  exportNotificationStats,
} from "../logic/auction-system";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

interface NotificationStatsProps {
  notifications: Notification[];
  items: Record<string, AuctionItem>;
  onExport: (stats: NotificationStats) => void;
  onImport: (json: string) => void;
}

export const NotificationStatsView: React.FC<NotificationStatsProps> = ({
  notifications,
  items,
  onExport,
  onImport,
}) => {
  const stats = React.useMemo(
    () => getDetailedNotificationStats(notifications, items),
    [notifications, items]
  );

  const handleExport = () => {
    const json = exportNotificationStats(stats);
    onExport(stats);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const json = e.target?.result as string;
        onImport(json);
      };
      reader.readAsText(file);
    }
  };

  // 日次トレンドデータの準備
  const dailyTrendData = React.useMemo(() => {
    return Object.entries(stats.trends.daily)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [stats.trends.daily]);

  // 時間帯別データの準備
  const timeOfDayData = React.useMemo(() => {
    return Object.entries(stats.byTimeOfDay)
      .map(([time, count]) => ({ time, count }))
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [stats.byTimeOfDay]);

  // カテゴリー別データの準備
  const categoryData = React.useMemo(() => {
    return Object.entries(stats.byCategory)
      .map(([category, count]) => ({ category, count }));
  }, [stats.byCategory]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">通知統計</h2>
        <div className="space-x-2">
          <Button onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            エクスポート
          </Button>
          <Button asChild>
            <label>
              <Upload className="mr-2 h-4 w-4" />
              インポート
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImport}
              />
            </label>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>総通知数</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>未読通知</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.unread}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>種類別</CardTitle>
          </CardHeader>
          <CardContent>
            {Object.entries(stats.byType).map(([type, count]) => (
              <div key={type} className="flex justify-between">
                <span>{type}</span>
                <span>{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>優先度別</CardTitle>
          </CardHeader>
          <CardContent>
            {Object.entries(stats.byPriority).map(([priority, count]) => (
              <div key={priority} className="flex justify-between">
                <span>{priority}</span>
                <span>{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>日次トレンド</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#8884d8"
                  name="通知数"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>時間帯別</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeOfDayData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#82ca9d" name="通知数" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>カテゴリー別</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#8884d8" name="通知数" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}; 