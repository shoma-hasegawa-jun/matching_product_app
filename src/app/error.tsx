"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <h2 className="text-2xl font-bold">エラーが発生しました</h2>
      <p className="text-gray-600">
        {error.message || "予期せぬエラーが発生しました。"}
      </p>
      <button
        onClick={reset}
        className="btn btn-primary"
      >
        もう一度試す
      </button>
    </div>
  );
} 