"use client";

import { useClerk } from "@clerk/nextjs";
import { Button } from "@/shared/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useState } from "react";

interface AuthErrorProps {
  error: Error;
}

export function AuthError({ error }: AuthErrorProps) {
  const { signOut } = useClerk();
  const [isRetrying, setIsRetrying] = useState(false);

  const handleSignOut = async () => {
    try {
      setIsRetrying(true);
      await signOut();
    } catch (error) {
      console.error("サインアウトに失敗しました:", error);
    } finally {
      setIsRetrying(false);
    }
  };

  const getErrorMessage = (error: Error): string => {
    if (error.message.includes("Network error")) {
      return "ネットワーク接続に問題が発生しました。インターネット接続を確認してください。";
    }
    if (error.message.includes("Invalid token")) {
      return "認証トークンが無効です。再度サインインしてください。";
    }
    if (error.message.includes("Session expired")) {
      return "セッションの有効期限が切れました。再度サインインしてください。";
    }
    return error.message || "認証中にエラーが発生しました。";
  };

  return (
    <Alert variant="destructive" className="max-w-2xl mx-auto">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>認証エラー</AlertTitle>
      <AlertDescription className="mt-2 space-y-4">
        <p className="text-sm">{getErrorMessage(error)}</p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleSignOut}
            disabled={isRetrying}
            className="flex items-center gap-2"
          >
            {isRetrying ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                処理中...
              </>
            ) : (
              "サインアウトして再試行"
            )}
          </Button>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            disabled={isRetrying}
          >
            ページを更新
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
} 