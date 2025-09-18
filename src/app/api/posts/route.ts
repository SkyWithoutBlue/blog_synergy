import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";
import { POST_VISIBILITY } from "@/lib/visibility";

const visibilityEnum = z.enum([POST_VISIBILITY.public, POST_VISIBILITY.followers, POST_VISIBILITY.by_request]);
const createSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  visibility: visibilityEnum.default(POST_VISIBILITY.public),
  tags: z.array(z.string()).default([]),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !(session.user as any).id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const json = await req.json();
  const parsed = createSchema.safeParse(json);
  if (!parsed.success) return Response.json({ error: "Invalid" }, { status: 400 });
  const { title, content, visibility, tags } = parsed.data as any;

  const tagRecords = await Promise.all(
    tags.map(async (name: string) => {
      const slug = name.toLowerCase().replace(/\s+/g, "-");
      return prisma.tag.upsert({
        where: { slug },
        create: { name, slug },
        update: {},
      });
    })
  );

  const post = await prisma.post.create({
    data: {
      authorId: userId,
      title,
      content,
      visibility,
      tags: { create: tagRecords.map(t => ({ tagId: t.id })) },
    },
    select: { id: true },
  });
  return Response.json(post);
}

export async function GET() {
  // public listing
  const posts = await prisma.post.findMany({
    where: { isDeleted: false, visibility: POST_VISIBILITY.public },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, createdAt: true },
  });
  return Response.json(posts);
}


