import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({ userId: z.string().cuid() });

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const followerId = (session.user as any).id as string;
  const { userId } = schema.parse(await req.json());
  if (userId === followerId) return Response.json({ error: "Cannot follow self" }, { status: 400 });
  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId, followingId: userId } },
    create: { followerId, followingId: userId },
    update: {},
  });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const followerId = (session.user as any).id as string;
  const { userId } = schema.parse(await req.json());
  await prisma.follow.delete({ where: { followerId_followingId: { followerId, followingId: userId } } });
  return Response.json({ ok: true });
}


