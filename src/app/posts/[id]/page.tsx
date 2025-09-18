import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { POST_VISIBILITY } from "@/lib/visibility";
import Link from "next/link";
import { FollowButton } from "@/components/user/follow-button";

interface PageProps { params: { id: string } }

function isFollower(followers: { followerId: string }[], userId: string): boolean {
  return followers.some(f => f.followerId === userId);
}

export default async function Page({ params }: PageProps) {
  const { id } = params;
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id as string | undefined;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: true,
      tags: { include: { tag: true } },
      comments: { include: { author: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!post || post.isDeleted) return <div className="p-6">Пост не найден</div>;

  let canView = post.visibility === POST_VISIBILITY.public;
  if (!canView && userId) {
    if (post.visibility === POST_VISIBILITY.followers) {
      const followers = await prisma.follow.findMany({ where: { followingId: post.authorId }, select: { followerId: true } });
      canView = isFollower(followers, userId) || userId === post.authorId;
    } else if (post.visibility === POST_VISIBILITY.by_request) {
      const req = await prisma.requestAccess.findUnique({ where: { postId_requesterId: { postId: post.id, requesterId: userId } } });
      canView = !!req && req.status === "approved" || userId === post.authorId;
    }
  }

  const isFollowing = userId ? !!(await prisma.follow.findUnique({ where: { followerId_followingId: { followerId: userId, followingId: post.authorId } } })) : false;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{post.title}</h1>
        {userId === post.authorId ? (
          <div className="flex gap-3 text-sm">
            <Link className="underline" href={`/posts/${post.id}/edit`}>Редактировать</Link>
          </div>
        ) : (
          userId ? <FollowButton userId={post.authorId} isFollowing={isFollowing} /> : null
        )}
      </div>
      <div className="text-sm opacity-70">Автор: {post.author.name ?? post.author.email}</div>

      {!canView ? (
        <RequestAccess postId={post.id} isAuthor={userId === post.authorId} />
      ) : (
        <article className="prose max-w-none">
          <p>{post.content}</p>
        </article>
      )}

      <div className="flex gap-2 text-xs">
        {post.tags.map(t => (
          <span key={t.tagId} className="rounded bg-gray-200 px-2 py-1">#{t.tag.name}</span>
        ))}
      </div>

      {canView ? (
        <section className="space-y-2">
          <h2 className="font-semibold">Комментарии</h2>
          <CommentForm postId={post.id} />
          <CommentsList postId={post.id} />
        </section>
      ) : null}
    </div>
  );
}

function CommentForm({ postId }: { postId: string }) {
  async function createComment(formData: FormData) {
    "use server";
    const content = String(formData.get("content") ?? "");
    if (!content.trim()) return;
    await fetch("/api/comments", {
      method: "POST",
      body: JSON.stringify({ postId, content }),
    });
  }
  return (
    <form action={createComment} className="flex gap-2">
      <input name="content" placeholder="Написать комментарий" className="flex-1 rounded border p-2" />
      <button className="rounded bg-black px-3 py-2 text-white">Отправить</button>
    </form>
  );
}

async function CommentsList({ postId }: { postId: string }) {
  const comments = await prisma.comment.findMany({ where: { postId }, include: { author: true }, orderBy: { createdAt: "desc" } });
  if (comments.length === 0) return <div className="text-sm opacity-70">Нет комментариев</div>;
  return (
    <ul className="space-y-2">
      {comments.map(c => (
        <li key={c.id} className="rounded border p-2">
          <div className="text-xs opacity-60">{c.author.name ?? c.author.email}</div>
          <div>{c.content}</div>
        </li>
      ))}
    </ul>
  );
}

async function RequestAccess({ postId, isAuthor }: { postId: string; isAuthor: boolean }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return <div className="text-sm">Доступ по запросу. <Link className="underline" href="/login">Войдите</Link>, чтобы запросить.</div>;
  const userId = (session.user as any).id as string;
  const existing = await prisma.requestAccess.findUnique({ where: { postId_requesterId: { postId, requesterId: userId } } });
  if (existing?.status === "pending") return <div className="text-sm">Запрос отправлен. Ожидайте подтверждения.</div>;
  if (existing?.status === "rejected") return <div className="text-sm">Запрос отклонен.</div>;
  async function request() {
    "use server";
    await prisma.requestAccess.upsert({
      where: { postId_requesterId: { postId, requesterId: userId } },
      create: { postId, requesterId: userId },
      update: { status: "pending" },
    });
  }
  if (!isAuthor) {
    return (
      <form action={request}>
        <button className="rounded bg-black px-3 py-1 text-white">Запросить доступ</button>
      </form>
    );
  }
  // Author view: list pending requests with approve/reject controls
  const pending = await prisma.requestAccess.findMany({ where: { postId, status: "pending" }, include: { requester: true } });
  async function act(formData: FormData) {
    "use server";
    const requesterId = String(formData.get("requesterId"));
    const action = String(formData.get("action"));
    await prisma.requestAccess.update({ where: { postId_requesterId: { postId, requesterId } }, data: { status: action === "approve" ? "approved" : "rejected" } });
  }
  return (
    <div className="space-y-2">
      <div className="text-sm">Запросы на доступ:</div>
      {pending.length === 0 ? <div className="text-sm opacity-70">Нет запросов</div> : null}
      {pending.map(item => (
        <form key={item.id} action={act} className="flex items-center gap-2 text-sm">
          <span>{item.requester.name ?? item.requester.email}</span>
          <input type="hidden" name="requesterId" value={item.requesterId} />
          <button name="action" value="approve" className="rounded bg-green-600 px-2 py-1 text-white">Одобрить</button>
          <button name="action" value="reject" className="rounded bg-red-600 px-2 py-1 text-white">Отклонить</button>
        </form>
      ))}
    </div>
  );
}


