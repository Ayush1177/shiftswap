"use server";

import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/team";
import { Role } from "@prisma/client";

const CreateTeam = z.object({
  name: z.string().trim().min(2).max(80)
});

const JoinTeam = z.object({
  inviteCode: z.string().trim().min(4).max(40)
});

async function generateInviteCode() {
  // Simple readable code; loop in the unlikely case of a collision.
  let inviteCode = "";
  for (let i = 0; i < 5; i++) {
    inviteCode = `JOIN-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const existing = await prisma.team.findUnique({ where: { inviteCode } });
    if (!existing) break;
  }
  return inviteCode;
}

export async function createTeam(formData: FormData) {
  const user = await requireUser();
  const parsed = CreateTeam.safeParse({ name: formData.get("name") });
  if (!parsed.success) throw new Error("Invalid input");

  const inviteCode = await generateInviteCode();
  const team = await prisma.team.create({
    data: { name: parsed.data.name.trim(), inviteCode }
  });

  await prisma.membership.create({
    data: { userId: user.id, teamId: team.id, role: Role.ADMIN }
  });

  revalidatePath("/app");
  redirect(`/app/team/${team.id}`);
}

export async function joinTeam(formData: FormData) {
  const user = await requireUser();
  const parsed = JoinTeam.safeParse({ inviteCode: formData.get("inviteCode") });
  if (!parsed.success) throw new Error("Invalid input");

  const inviteCode = parsed.data.inviteCode.trim().toUpperCase();
  const team = await prisma.team.findUnique({ where: { inviteCode } });
  if (!team) throw new Error("Invalid invite code");

  const existing = await prisma.membership.findUnique({
    where: { userId_teamId: { userId: user.id, teamId: team.id } }
  });

  if (!existing) {
    await prisma.membership.create({
      data: { userId: user.id, teamId: team.id, role: Role.MEMBER }
    });
  }

  revalidatePath("/app");
  redirect(`/app/team/${team.id}`);
}
