"use client";
import Link from "next/link";
import { ReactNode } from "react";

interface BaseProps { className?: string; children: ReactNode }

export interface GlowLinkProps extends BaseProps { href: string }
export function GlowLink({ href, className, children }: GlowLinkProps) {
  return (
    <Link
      href={href}
      className={`group relative inline-flex items-center rounded-full border-2 border-black/30 px-5 py-2 text-sm md:text-base font-medium transition-[background,transform] hover:bg-black/5 hover:-translate-y-[1px] border-white/30 dark:text-white dark:hover:bg-white/10 ${className ?? ""}`}
    >
      <span className="pointer-events-none absolute -inset-px rounded-full opacity-0 blur-md transition-opacity group-hover:opacity-100" style={{ background: "linear-gradient(90deg, rgba(59,130,246,.6), rgba(236,72,153,.6))" }} />
      <span className="relative">{children}</span>
    </Link>
  );
}

export interface GlowButtonProps extends BaseProps { onClick?: () => void; type?: "button" | "submit" }
export function GlowButton({ onClick, type = "button", className, children }: GlowButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`group relative inline-flex items-center rounded-full border-2 border-black/30 px-5 py-2 text-sm md:text-base font-medium text-zinc-800 transition-[background,transform] hover:bg-black/5 hover:-translate-y-[1px] dark:border-white dark:text-white dark:hover:bg-white/10 ${className ?? ""}`}
    >
      <span className="pointer-events-none absolute -inset-px rounded-full opacity-0 blur-md transition-opacity group-hover:opacity-100" style={{ background: "linear-gradient(90deg, rgba(59,130,246,.6), rgba(236,72,153,.6))" }} />
      <span className="relative">{children}</span>
    </button>
  );
}


