import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const listSchema = z.object({ postId: z.string().cuid() });
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const postId = url.searchParams.get("postId");
  const parsed = listSchema.safeParse({ postId });
  if (!parsed.success) return Response.json({ error: "Invalid" }, { status: 400 });
  const userId = (session.user as any).id as string;
  const post = await prisma.post.findUnique({ where: { id: parsed.data.postId }, select: { authorId: true } });
  if (!post || post.authorId !== userId) return Response.json({ error: "Forbidden" }, { status: 403 });
  const items = await prisma.requestAccess.findMany({ where: { postId: parsed.data.postId, status: "pending" }, include: { requester: true } });
  return Response.json(items);
}

const patchSchema = z.object({ postId: z.string().cuid(), requesterId: z.string().cuid(), action: z.enum(["approve", "reject"]) });
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const { postId, requesterId, action } = patchSchema.parse(await req.json());
  const post = await prisma.post.findUnique({ where: { id: postId }, select: { authorId: true } });
  if (!post || post.authorId !== userId) return Response.json({ error: "Forbidden" }, { status: 403 });
  const status = action === "approve" ? "approved" : "rejected";
  await prisma.requestAccess.update({ where: { postId_requesterId: { postId, requesterId } }, data: { status } });
  return Response.json({ ok: true });
}


