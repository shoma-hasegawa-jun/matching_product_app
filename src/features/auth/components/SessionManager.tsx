"use client";

import { useEffect, useState } from "react";
import { useClerk } from "@clerk/nextjs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, LogOut } from "lucide-react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { toast } from "sonner";

type Session = {
  id: string;
  device: string;
  browser: string;
  os: string;
  lastActive: string;
  current: boolean;
  currentDevice?: string;
  currentBrowser?: string;
  currentOs?: string;
};

export function SessionManager() {
  const { user } = useClerk();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const response = await fetch("/api/auth/sessions");
        if (!response.ok) {
          throw new Error("セッション情報の取得に失敗しました。");
        }
        const data = await response.json();
        setSessions(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "セッション情報の取得に失敗しました。");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSessions();
  }, []);

  const revokeSession = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/auth/sessions/${sessionId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("セッションの終了に失敗しました。");
      }

      setSessions(sessions.filter((session) => session.id !== sessionId));
      toast.success("セッションを終了しました。");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "セッションの終了に失敗しました。");
    }
  };

  if (isLoading) {
    return <div>読み込み中...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>アクティブなセッション</CardTitle>
        <CardDescription>
          現在アクティブなデバイスとブラウザのセッションを管理します。
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>エラー</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>デバイス</TableHead>
              <TableHead>ブラウザ</TableHead>
              <TableHead>場所</TableHead>
              <TableHead>最終アクティブ</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map((session) => (
              <TableRow key={session.id}>
                <TableCell>{session.device}</TableCell>
                <TableCell>{session.browser}</TableCell>
                <TableCell>{session.os}</TableCell>
                <TableCell>
                  {format(new Date(session.lastActive), "yyyy/MM/dd HH:mm:ss", {
                    locale: ja,
                  })}
                </TableCell>
                <TableCell>
                  {!session.current && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => revokeSession(session.id)}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      終了
                    </Button>
                  )}
                  {session.current && (
                    <span className="text-sm text-muted-foreground">現在のセッション</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
} 