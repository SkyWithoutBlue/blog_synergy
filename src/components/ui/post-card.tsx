import Link from "next/link";

export interface PostCardData {
  id: string;
  title: string;
  excerpt?: string;
  createdAt: string | Date;
  tags: { tag: { name: string } }[];
}

export interface PostCardProps { post: PostCardData }

export function PostCard({ post }: PostCardProps) {
  const date = new Date(post.createdAt).toLocaleDateString();
  return (
    <Link href={`/posts/${post.id}`} className="group relative block rounded-xl border bg-white p-5 shadow-sm transition hover:shadow-md dark:border-white/10 dark:bg-zinc-900">
      <div className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition group-hover:opacity-100" style={{ background: "linear-gradient(135deg, rgba(59,130,246,.35), rgba(236,72,153,.35))", filter: "blur(12px)" }} />
      <div className="relative">
        <h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{post.title}</h3>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300 line-clamp-2">{post.excerpt ?? "Продолжайте читать…"}</p>
        <div className="mt-3 flex items-center justify-between text-xs opacity-60">
          <div className="flex flex-wrap gap-1">
            {post.tags.map(t => <span key={t.tag.name} className="rounded bg-gray-100 px-2 py-0.5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">#{t.tag.name}</span>)}
          </div>
          <span>{date}</span>
        </div>
      </div>
    </Link>
  );
}


