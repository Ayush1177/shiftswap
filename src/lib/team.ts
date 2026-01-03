import { prisma } from "@/lib/prisma";
import { getUserFromSession } from "@/lib/session";

export async function requireUser() {
  const user = await getUserFromSession();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}

export async function getMyTeams(userId: string) {
  return prisma.membership.findMany({
    where: { userId },
    include: { team: true },
    orderBy: { createdAt: "desc" }
  });
}

export async function requireMembership(teamId: string) {
  const user = await requireUser();
  const membership = await prisma.membership.findUnique({
    where: { userId_teamId: { userId: user.id, teamId } }
  });
  if (!membership) throw new Error("FORBIDDEN");
  return { user, membership };
}
