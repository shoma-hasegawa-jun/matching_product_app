"use client";

import { useAuth as useClerkAuth } from "@clerk/nextjs";
import { useCallback } from "react";

export function useAuth() {
  const { isLoaded, userId, sessionId, getToken } = useClerkAuth();

  const getAuthToken = useCallback(async () => {
    try {
      const token = await getToken();
      return token;
    } catch (error) {
      console.error("認証トークンの取得に失敗しました:", error);
      return null;
    }
  }, [getToken]);

  return {
    isLoaded,
    isAuthenticated: !!userId,
    userId,
    sessionId,
    getAuthToken,
  };
} 