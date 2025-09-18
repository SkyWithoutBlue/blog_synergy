"use client";
import { useEffect, useState } from "react";
import { parseAsString, useQueryState } from "nuqs";

export function SearchInput() {
  const [q, setQ] = useQueryState("q", parseAsString.withDefault(""));
  const [value, setValue] = useState(q);
  useEffect(() => setValue(q), [q]);
  return (
    <div className="relative w-full max-w-xs">
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') setQ(value || null); }}
        placeholder="Поиск..."
        className="w-full rounded-full border border-black/20 bg-white/70 px-4 py-3 text-sm text-zinc-800 backdrop-blur placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:border-white/30 dark:bg-zinc-800/60 dark:text-zinc-100 dark:placeholder:text-zinc-400"
      />
      <button onClick={() => setQ(value || null)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black px-4 py-1 text-xs text-white dark:border dark:border-white dark:bg-transparent dark:text-white">Найти</button>
    </div>
  );
}


