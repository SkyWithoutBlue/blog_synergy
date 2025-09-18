import { prisma } from "@/lib/prisma";
import { POST_VISIBILITY } from "@/lib/visibility";
import { HomeClient } from "@/components/home/home-client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TiltCard } from "@/components/anim/tilt-card";
import { FadeIn } from "@/components/anim/fade-in";
import { Marquee } from "@/components/anim/marquee";
import { PostCard } from "@/components/ui/post-card";

export default async function Home() {
  const posts = await prisma.post.findMany({
    where: { isDeleted: false, visibility: POST_VISIBILITY.public },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, createdAt: true, content: true, tags: { include: { tag: true } } },
    take: 50,
  });
  return (
    <div className="container-page space-y-6 py-8">
      <TiltCard>
        <Card>
          <CardHeader title="Добро пожаловать в Blog" subtitle="Читайте, подписывайтесь и пишите своё" />
          <CardContent>
            <p className="text-sm text-zinc-700 dark:text-zinc-200">Создавайте публичные и приватные посты, фильтруйте по тегам, подписывайтесь на авторов и ведите обсуждения.</p>
          </CardContent>
        </Card>
      </TiltCard>

      <FadeIn>
        <Marquee>
          {["Next.js", "TypeScript", "Tailwind", "Design", "RSC", "App Router"].map(t => (
            <span key={t} className="rounded-full bg-white/80 px-3 py-1 text-xs text-zinc-800 dark:bg-zinc-800/80 dark:text-zinc-100">#{t}</span>
          ))}
        </Marquee>
      </FadeIn>

      <FadeIn delayMs={100}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {posts.slice(0, 6).map(p => (
            <PostCard key={p.id} post={{ id: p.id, title: p.title, excerpt: p.content.slice(0, 120), createdAt: p.createdAt, tags: p.tags }} />
          ))}
        </div>
      </FadeIn>

      <FadeIn delayMs={150}>
        <HomeClient initialPosts={posts} />
      </FadeIn>
    </div>
  );
}
