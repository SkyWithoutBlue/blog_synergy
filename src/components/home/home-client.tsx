"use client";
import Link from "next/link";
import { parseAsArrayOf, parseAsString, useQueryState } from "nuqs";

interface PostListItem {
  id: string;
  title: string;
  createdAt: string | Date;
  tags: { tag: { name: string } }[];
}

export function HomeClient({ initialPosts }: { initialPosts: PostListItem[] }) {
  const [tags, setTags] = useQueryState(
    "tags",
    parseAsArrayOf(parseAsString).withDefault([])
  );
  const [q] = useQueryState("q", parseAsString.withDefault(""));
  const shown = initialPosts.filter(p =>
    (tags.length === 0 || p.tags.some(t => tags.includes(t.tag.name))) &&
    (q.trim().length === 0 || p.title.toLowerCase().includes(q.toLowerCase()))
  );
  function toggleTag(tag: string) {
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  }
  const allTags = Array.from(new Set(initialPosts.flatMap(p => p.tags.map(t => t.tag.name))));
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Публичные посты</h1>
      <div className="flex flex-wrap gap-2">
        {allTags.map(t => (
          <button
            key={t}
            onClick={() => toggleTag(t)}
            className={`rounded px-2 py-1 text-sm ${tags.includes(t) ? "bg-black text-white" : "bg-gray-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"}`}
          >
            #{t}
          </button>
        ))}
      </div>
      <ul className="space-y-2">
        {shown.map(p => (
          <li key={p.id} className="flex items-center justify-between border-b py-2">
            <Link href={`/posts/${p.id}`} className="underline">{p.title}</Link>
            <span className="text-xs opacity-60">{new Date(p.createdAt).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}


