"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Copy, Check, ExternalLink } from "lucide-react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface TwoFactorAuthProps {
  userId: string;
}

const RECOMMENDED_APPS = [
  {
    name: "Google Authenticator",
    icon: "/images/auth-apps/google-authenticator.png",
    url: "https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2",
  },
  {
    name: "Microsoft Authenticator",
    icon: "/images/auth-apps/microsoft-authenticator.png",
    url: "https://play.google.com/store/apps/details?id=com.azure.authenticator",
  },
  {
    name: "Authy",
    icon: "/images/auth-apps/authy.png",
    url: "https://play.google.com/store/apps/details?id=com.authy.authy",
  },
];

export function TwoFactorAuth({ userId }: TwoFactorAuthProps) {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secretKey, setSecretKey] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [setupStep, setSetupStep] = useState<"initial" | "qr" | "verify" | "complete">("initial");
  const [copied, setCopied] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // 2FAの設定状態を取得
  useEffect(() => {
    fetchTwoFactorStatus();
  }, []);

  const fetchTwoFactorStatus = async () => {
    try {
      const response = await fetch("/api/auth/2fa");
      if (!response.ok) throw new Error("Failed to fetch 2FA status");
      const data = await response.json();
      setEnabled(data.enabled);
      if (data.enabled) {
        setSetupStep("complete");
      }
    } catch (error) {
      setError("2FAの設定状態の取得に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const handleEnable2FA = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "enable" }),
      });
      if (!response.ok) throw new Error("Failed to enable 2FA");
      const data = await response.json();
      setQrCode(data.qrCode);
      setSecretKey(data.secretKey);
      setSetupStep("qr");
    } catch (error) {
      setError("2FAの有効化に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const handleCopySecretKey = async () => {
    if (secretKey) {
      await navigator.clipboard.writeText(secretKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode) {
      setError("認証コードを入力してください");
      return;
    }
    try {
      setLoading(true);
      const response = await fetch("/api/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", code: verificationCode }),
      });
      if (!response.ok) throw new Error("Failed to verify code");
      const data = await response.json();
      if (data.valid) {
        setEnabled(true);
        setSetupStep("complete");
        await generateBackupCodes();
      } else {
        setError("無効な認証コードです");
      }
    } catch (error) {
      setError("認証コードの検証に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const handleDisable2FA = async () => {
    setShowConfirmDialog(true);
  };

  const confirmDisable2FA = async () => {
    if (!verificationCode) {
      setError("認証コードを入力してください");
      return;
    }
    try {
      setLoading(true);
      const response = await fetch("/api/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "disable", code: verificationCode }),
      });
      if (!response.ok) throw new Error("Failed to disable 2FA");
      setEnabled(false);
      setSetupStep("initial");
      setVerificationCode("");
      setShowConfirmDialog(false);
    } catch (error) {
      setError("2FAの無効化に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const generateBackupCodes = async () => {
    try {
      const response = await fetch("/api/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate-backup-codes" }),
      });
      if (!response.ok) throw new Error("Failed to generate backup codes");
      const data = await response.json();
      setBackupCodes(data.backupCodes);
      setShowBackupCodes(true);
    } catch (error) {
      setError("バックアップコードの生成に失敗しました");
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>2要素認証</CardTitle>
        <CardDescription>
          アカウントのセキュリティを強化するために2要素認証を設定します
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {setupStep === "initial" && !enabled && (
          <div className="space-y-4">
            <p>2要素認証が無効になっています</p>
            <Button onClick={handleEnable2FA} disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              2要素認証を有効化
            </Button>
          </div>
        )}

        {setupStep === "qr" && qrCode && (
          <div className="space-y-4">
            <p className="font-medium">推奨の認証アプリ:</p>
            <div className="grid grid-cols-3 gap-4 mb-6">
              {RECOMMENDED_APPS.map((app) => (
                <a
                  key={app.name}
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center p-4 border rounded-lg hover:bg-muted transition-colors"
                >
                  <Image
                    src={app.icon}
                    alt={app.name}
                    width={48}
                    height={48}
                    className="mb-2"
                  />
                  <span className="text-sm">{app.name}</span>
                  <ExternalLink className="w-4 h-4 mt-1" />
                </a>
              ))}
            </div>

            <p className="font-medium">1. 認証アプリをインストールしてください</p>
            <p className="font-medium">2. 以下のQRコードをスキャンしてください</p>
            <div className="flex justify-center">
              <Image
                src={qrCode}
                alt="2FA QR Code"
                width={200}
                height={200}
                className="border rounded-lg"
              />
            </div>

            <p className="font-medium">または、以下のシークレットキーを手動で入力してください:</p>
            <div className="flex items-center space-x-2">
              <code className="flex-1 p-2 bg-muted rounded">{secretKey}</code>
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopySecretKey}
                className="shrink-0"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>

            <p className="font-medium">3. 認証アプリに表示された6桁のコードを入力してください</p>
            <div className="flex items-center space-x-4">
              <Input
                type="text"
                placeholder="認証コード"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
              />
              <Button onClick={handleVerifyCode} disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                検証
              </Button>
            </div>
          </div>
        )}

        {setupStep === "complete" && enabled && (
          <div className="space-y-4">
            <p>2要素認証が有効になっています</p>
            <div className="flex items-center space-x-4">
              <Input
                type="text"
                placeholder="認証コード"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
              />
              <Button onClick={handleDisable2FA} disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                無効化
              </Button>
            </div>
            <Button
              variant="outline"
              onClick={generateBackupCodes}
              disabled={loading}
            >
              バックアップコードを再生成
            </Button>
          </div>
        )}

        {showBackupCodes && backupCodes.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="font-medium">バックアップコード:</p>
            <div className="grid grid-cols-2 gap-2">
              {backupCodes.map((code, index) => (
                <code key={index} className="bg-muted p-2 rounded">
                  {code}
                </code>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              これらのコードは安全な場所に保管してください。各コードは1回だけ使用できます。
            </p>
          </div>
        )}

        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>2要素認証の無効化</DialogTitle>
              <DialogDescription>
                2要素認証を無効化すると、アカウントのセキュリティが低下します。
                本当に無効化しますか？
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowConfirmDialog(false)}
              >
                キャンセル
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDisable2FA}
                disabled={loading}
              >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                無効化する
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
} 