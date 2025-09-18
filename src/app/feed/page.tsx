import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function FeedPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return <div className="p-6">Войдите, чтобы видеть ленту</div>;
  const userId = (session.user as any).id as string;

  const following = await prisma.follow.findMany({ where: { followerId: userId }, select: { followingId: true } });
  const followingIds = following.map(f => f.followingId);
  const posts = await prisma.post.findMany({
    where: { authorId: { in: followingIds }, isDeleted: false },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, createdAt: true },
    take: 50,
  });
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Лента подписок</h1>
      {posts.length === 0 ? <div className="text-sm opacity-70">Нет постов</div> : null}
      <ul className="space-y-2">
        {posts.map(p => (
          <li key={p.id} className="flex items-center justify-between border-b py-2">
            <Link href={`/posts/${p.id}`} className="underline">{p.title}</Link>
            <span className="text-xs opacity-60">{new Date(p.createdAt).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}


