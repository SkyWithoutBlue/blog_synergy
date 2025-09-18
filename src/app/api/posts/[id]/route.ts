import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";
import { POST_VISIBILITY } from "@/lib/visibility";

const visibilityEnum = z.enum([POST_VISIBILITY.public, POST_VISIBILITY.followers, POST_VISIBILITY.by_request]);
const updateSchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  visibility: visibilityEnum.optional(),
  tags: z.array(z.string()).optional(),
});

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const post = await prisma.post.findUnique({
    where: { id },
    include: { tags: { include: { tag: true } }, author: true },
  });
  if (!post || post.isDeleted) return Response.json({ error: "Not found" }, { status: 404 });
  if (post.visibility === POST_VISIBILITY.public) return Response.json(post);
  // For simplicity, restrict non-public fetch to authenticated only; fine-grained checks on page
  const session = await getServerSession(authOptions);
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json(post);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const { id } = params;

  const post = await prisma.post.findUnique({ where: { id }, select: { authorId: true } });
  if (!post || post.authorId !== userId) return Response.json({ error: "Forbidden" }, { status: 403 });

  const json = await req.json();
  const parsed = updateSchema.safeParse(json);
  if (!parsed.success) return Response.json({ error: "Invalid" }, { status: 400 });
  const { title, content, visibility, tags } = parsed.data;

  const updates: any = {};
  if (title) updates.title = title;
  if (content) updates.content = content;
  if (visibility) updates.visibility = visibility;

  let tagOps: any = undefined;
  if (tags) {
    const tagRecords = await Promise.all(
      tags.map(async (name: string) => {
        const slug = name.toLowerCase().replace(/\s+/g, "-");
        return prisma.tag.upsert({ where: { slug }, create: { name, slug }, update: {} });
      })
    );
    tagOps = {
      deleteMany: {},
      create: tagRecords.map(t => ({ tagId: t.id })),
    };
  }

  const updated = await prisma.post.update({
    where: { id },
    data: { ...updates, ...(tagOps ? { tags: tagOps } : {}) },
    select: { id: true },
  });
  return Response.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user || !(session.user as any).id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const { id } = params;
  const post = await prisma.post.findUnique({ where: { id }, select: { authorId: true } });
  if (!post || post.authorId !== userId) return Response.json({ error: "Forbidden" }, { status: 403 });
  await prisma.post.update({ where: { id }, data: { isDeleted: true } });
  return Response.json({ ok: true });
}


