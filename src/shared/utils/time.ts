/**
 * 秒数を「分:秒」形式の文字列に変換します
 * @param seconds - 秒数
 * @returns フォーマットされた時間文字列
 */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
} 