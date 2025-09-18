"use client";
import { signOut } from "next-auth/react";
import { GlowButton } from "@/components/ui/glow";

export function SignOutButton() {
  async function onClick() {
    await signOut({ callbackUrl: "/" });
  }
  return <GlowButton onClick={onClick}>Выход</GlowButton>;
}


