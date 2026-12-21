"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  async function out() {
    await authClient.signOut();
    router.push("/entrar");
    router.refresh();
  }
  return (
    <Button variant="ghost" size="icon" onClick={out} aria-label="Sair">
      <LogOut />
    </Button>
  );
}
