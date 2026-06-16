"use client";

import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { Button } from "@/shared/components/ui/button";

export function AuthButtons() {
  return (
    <div className="flex gap-4">
      <SignInButton mode="modal">
        <Button variant="outline">サインイン</Button>
      </SignInButton>
      <SignUpButton mode="modal">
        <Button>サインアップ</Button>
      </SignUpButton>
    </div>
  );
} 