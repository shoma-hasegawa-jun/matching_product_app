"use client";

interface EmailOptions {
  to: string;
  subject: string;
  body: string;
}

export async function sendEmail({ to, subject, body }: EmailOptions): Promise<boolean> {
  try {
    // TODO: 実際のメール送信APIを実装
    // 現在はモック実装
    console.log("メール送信:", {
      to,
      subject,
      body,
    });

    // メール送信の成功をシミュレート
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return true;
  } catch (error) {
    console.error("メール送信エラー:", error);
    return false;
  }
} 