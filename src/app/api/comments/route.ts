import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({ postId: z.string().cuid(), content: z.string().min(1) });

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const authorId = (session.user as any).id as string;
  const { postId, content } = schema.parse(await req.json());
  const created = await prisma.comment.create({ data: { postId, authorId, content }, select: { id: true } });
  return Response.json(created);
}


