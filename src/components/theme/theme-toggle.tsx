"use client";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const stored = localStorage.getItem("theme");
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const activeDark = stored ? stored === 'dark' : prefersDark;
    root.classList.toggle('dark', activeDark);
    setIsDark(root.classList.contains('dark'));
  }, []);

  function toggle() {
    const next = !isDark;
    const root = document.documentElement;
    root.classList.toggle('dark', next);
    setIsDark(root.classList.contains('dark'));
    localStorage.setItem('theme', next ? 'dark' : 'light');
  }

  return (
    <button
      onClick={toggle}
      role="switch"
      aria-checked={isDark}
      className="relative inline-flex h-9 w-16 items-center rounded-full border-2 border-black/30 bg-white/60 px-1 backdrop-blur transition hover:bg-white/70 dark:border-white/40 dark:bg-zinc-800/60 dark:hover:bg-zinc-800/70"
      title={isDark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему'}
    >
      <span className={`absolute left-1 top-1 h-7 w-7 rounded-full bg-white shadow transition-transform dark:bg-zinc-200 ${isDark ? 'translate-x-7' : ''}`} />
      <span className={`ml-1 text-[0px] opacity-70 transition-opacity ${isDark ? 'opacity-0' : 'opacity-70'}`} aria-hidden>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-yellow-500"><path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.8 1.42-1.42zm10.45 14.32l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM12 4V1h-1v3h1zm0 19v-3h-1v3h1zM4 13H1v-1h3v1zm19 0h-3v-1h3v1zM6.76 19.16l-1.42 1.42-1.79-1.8 1.41-1.41 1.8 1.79zM18.36 5.64l1.42-1.42 1.79 1.8-1.41 1.41-1.8-1.79zM12 6a6 6 0 100 12A6 6 0 0012 6z"/></svg>
      </span>
      <span className={`ml-auto mr-1 text-[0px] opacity-70 transition-opacity ${isDark ? 'opacity-70' : 'opacity-0'}`} aria-hidden>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-blue-400"><path d="M21.64 13.65A9 9 0 1110.35 2.36 7 7 0 0021.64 13.65z"/></svg>
      </span>
    </button>
  );
}


