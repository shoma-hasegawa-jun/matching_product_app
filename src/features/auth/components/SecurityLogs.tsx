"use client";

import { useEffect, useState } from "react";
import { useClerk } from "@clerk/nextjs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Search, X, Download, Bell } from "lucide-react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type SecurityLog = {
  id: string;
  type: string;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  status: "success" | "failure";
};

type FilterOptions = {
  type: string;
  status: string;
  dateRange: string;
  search: string;
};

export function SecurityLogs() {
  const { user } = useClerk();
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<SecurityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({
    type: "all",
    status: "all",
    dateRange: "all",
    search: "",
  });
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [savedFilters, setSavedFilters] = useState<FilterOptions[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch("/api/auth/security-logs");
        if (!response.ok) {
          throw new Error("セキュリティログの取得に失敗しました。");
        }
        const data = await response.json();
        setLogs(data);
        setFilteredLogs(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "セキュリティログの取得に失敗しました。");
      } finally {
        setIsLoading(false);
      }
    };

    fetchLogs();
  }, []);

  useEffect(() => {
    let filtered = [...logs];

    // タイプでフィルタリング
    if (filters.type !== "all") {
      filtered = filtered.filter((log) => log.type === filters.type);
    }

    // ステータスでフィルタリング
    if (filters.status !== "all") {
      filtered = filtered.filter((log) => log.status === filters.status);
    }

    // 日付範囲でフィルタリング
    if (filters.dateRange !== "all") {
      const now = new Date();
      const date = new Date();
      switch (filters.dateRange) {
        case "today":
          date.setDate(now.getDate() - 1);
          break;
        case "week":
          date.setDate(now.getDate() - 7);
          break;
        case "month":
          date.setMonth(now.getMonth() - 1);
          break;
      }
      filtered = filtered.filter((log) => new Date(log.createdAt) >= date);
    }

    // 検索文字列でフィルタリング
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (log) =>
          log.ipAddress.toLowerCase().includes(searchLower) ||
          log.userAgent.toLowerCase().includes(searchLower)
      );
    }

    setFilteredLogs(filtered);
  }, [logs, filters]);

  const getLogTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      "sign_in": "ログイン",
      "sign_out": "ログアウト",
      "password_change": "パスワード変更",
      "2fa_enable": "2要素認証有効化",
      "2fa_disable": "2要素認証無効化",
      "email_change": "メールアドレス変更",
      "phone_change": "電話番号変更",
    };
    return types[type] || type;
  };

  const clearFilters = () => {
    setFilters({
      type: "all",
      status: "all",
      dateRange: "all",
      search: "",
    });
  };

  const exportLogs = async (fileFormat: "csv" | "json") => {
    try {
      const response = await fetch("/api/auth/security-logs/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          format: fileFormat,
          filters,
          logs: filteredLogs,
        }),
      });

      if (!response.ok) {
        throw new Error("エクスポートに失敗しました。");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `security-logs-${fileFormat}-${format(new Date(), "yyyyMMdd")}.${fileFormat}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`${fileFormat.toUpperCase()}ファイルをエクスポートしました。`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "エクスポートに失敗しました。");
    }
  };

  const saveCurrentFilter = () => {
    const newFilter = { ...filters };
    setSavedFilters([...savedFilters, newFilter]);
    toast.success("現在のフィルターを保存しました。");
  };

  const loadFilter = (filter: FilterOptions) => {
    setFilters(filter);
    toast.success("フィルターを読み込みました。");
  };

  const toggleNotifications = async () => {
    try {
      const response = await fetch("/api/auth/security-logs/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          enabled: !notificationsEnabled,
        }),
      });

      if (!response.ok) {
        throw new Error("通知設定の更新に失敗しました。");
      }

      setNotificationsEnabled(!notificationsEnabled);
      toast.success(
        notificationsEnabled ? "通知を無効化しました。" : "通知を有効化しました。"
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "通知設定の更新に失敗しました。");
    }
  };

  if (isLoading) {
    return <div>読み込み中...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>セキュリティログ</CardTitle>
            <CardDescription>
              アカウントのセキュリティ関連の活動履歴を表示します。
            </CardDescription>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="notifications"
                checked={notificationsEnabled}
                onCheckedChange={toggleNotifications}
              />
              <Label htmlFor="notifications">不審なアクティビティの通知</Label>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  エクスポート
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => exportLogs("csv")}>
                  CSV形式
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportLogs("json")}>
                  JSON形式
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>エラー</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-wrap gap-4">
            <Select
              value={filters.type}
              onValueChange={(value) => setFilters({ ...filters, type: value })}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="アクション" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべてのアクション</SelectItem>
                <SelectItem value="sign_in">ログイン</SelectItem>
                <SelectItem value="sign_out">ログアウト</SelectItem>
                <SelectItem value="password_change">パスワード変更</SelectItem>
                <SelectItem value="2fa_enable">2要素認証有効化</SelectItem>
                <SelectItem value="2fa_disable">2要素認証無効化</SelectItem>
                <SelectItem value="email_change">メールアドレス変更</SelectItem>
                <SelectItem value="phone_change">電話番号変更</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.status}
              onValueChange={(value) => setFilters({ ...filters, status: value })}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="ステータス" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべてのステータス</SelectItem>
                <SelectItem value="success">成功</SelectItem>
                <SelectItem value="failure">失敗</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.dateRange}
              onValueChange={(value) => setFilters({ ...filters, dateRange: value })}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="期間" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべての期間</SelectItem>
                <SelectItem value="today">過去24時間</SelectItem>
                <SelectItem value="week">過去7日間</SelectItem>
                <SelectItem value="month">過去30日間</SelectItem>
              </SelectContent>
            </Select>

            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="IPアドレスまたはデバイスで検索..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="pl-8"
              />
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={clearFilters}
              className="shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              onClick={saveCurrentFilter}
              className="shrink-0"
            >
              フィルターを保存
            </Button>
            {savedFilters.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="shrink-0">
                    保存済みフィルター
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {savedFilters.map((filter, index) => (
                    <DropdownMenuItem
                      key={index}
                      onClick={() => loadFilter(filter)}
                    >
                      フィルター {index + 1}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <div className="text-sm text-muted-foreground">
            {filteredLogs.length}件のログを表示中
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>日時</TableHead>
              <TableHead>アクション</TableHead>
              <TableHead>IPアドレス</TableHead>
              <TableHead>デバイス</TableHead>
              <TableHead>ステータス</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>
                  {format(new Date(log.createdAt), "yyyy/MM/dd HH:mm:ss", { locale: ja })}
                </TableCell>
                <TableCell>{getLogTypeLabel(log.type)}</TableCell>
                <TableCell>{log.ipAddress}</TableCell>
                <TableCell>{log.userAgent}</TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      log.status === "success"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {log.status === "success" ? "成功" : "失敗"}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
} 