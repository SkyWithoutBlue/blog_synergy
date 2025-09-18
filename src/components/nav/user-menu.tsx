"use client";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { signOut } from "next-auth/react";

export interface UserMenuProps { name?: string | null }

export function UserMenu({ name }: UserMenuProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className="group relative inline-flex items-center rounded-full border-2 border-white/30 px-5 py-2 text-sm md:text-base font-medium text-black transition-[background,transform] hover:bg-black/5 dark:!text-white dark:hover:-translate-y-[1px] dark:border-white dark:hover:bg-white/10">
          <span className="pointer-events-none absolute -inset-px rounded-full opacity-0 blur-md transition-opacity group-hover:opacity-100" style={{ background: "linear-gradient(90deg, rgba(59,130,246,.6), rgba(236,72,153,.6))" }} />
          <span className="relative">{name ?? "Профиль"}</span>
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content className="min-w-[180px] rounded-md border bg-white p-1 text-zinc-800 shadow dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
        <DropdownMenu.Item className="rounded px-2 py-1 text-sm outline-none hover:bg-black/5 dark:hover:bg-white/10">Мой профиль</DropdownMenu.Item>
        <DropdownMenu.Item className="rounded px-2 py-1 text-sm outline-none hover:bg-black/5 dark:hover:bg-white/10">Настройки</DropdownMenu.Item>
        <DropdownMenu.Separator className="my-1 h-px bg-black/10 dark:bg-white/10" />
        <DropdownMenu.Item className="rounded px-2 py-1 text-sm outline-none hover:bg-black/5 dark:hover:bg-white/10" onSelect={() => signOut({ callbackUrl: '/' })}>Выход</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}


