"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/team";
import { revalidatePath } from "next/cache";
import { ShiftStatus, ClaimStatus, Role } from "@prisma/client";

const ShiftCreate = z.object({
  title: z.string().min(2).max(80),
  startAt: z.string().min(16),
  endAt: z.string().min(16),
  notes: z.string().max(800).optional().or(z.literal(""))
});

function parseLocal(dt: string) {
  return new Date(dt);
}

async function logActivity(teamId: string, userId: string | null, type: string, message: string) {
  await prisma.activity.create({ data: { teamId, userId, type, message } });
}

export async function createShift(teamId: string, formData: FormData) {
  const { user } = await requireMembership(teamId);

  const parsed = ShiftCreate.safeParse({
    title: formData.get("title"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    notes: formData.get("notes")
  });
  if (!parsed.success) throw new Error("Invalid input");

  const startAt = parseLocal(parsed.data.startAt);
  const endAt = parseLocal(parsed.data.endAt);
  if (endAt <= startAt) throw new Error("End must be after start");

  await prisma.shift.create({
    data: {
      teamId,
      createdById: user.id,
      title: parsed.data.title,
      startAt,
      endAt,
      notes: parsed.data.notes || null,
      status: ShiftStatus.OFFERED
    }
  });

  await logActivity(teamId, user.id, "shift_created", `Shift "${parsed.data.title}" created`);
  revalidatePath(`/app/team/${teamId}`);
}

export async function requestClaim(teamId: string, shiftId: string, formData: FormData) {
  const { user } = await requireMembership(teamId);
  const msg = String(formData.get("message") ?? "").slice(0, 500) || null;

  const shift = await prisma.shift.findUnique({ where: { id: shiftId } });
  if (!shift || shift.teamId !== teamId) throw new Error("Not found");
  if (shift.status !== ShiftStatus.OFFERED) throw new Error("Not offered");

  await prisma.claimRequest.upsert({
    where: { shiftId_userId: { shiftId, userId: user.id } },
    update: { message: msg, status: ClaimStatus.PENDING },
    create: { shiftId, userId: user.id, message: msg }
  });

  await logActivity(teamId, user.id, "claim_requested", `Claim requested for "${shift.title}"`);
  revalidatePath(`/app/team/${teamId}`);
}

export async function decideClaim(teamId: string, claimId: string, decision: "APPROVE" | "DENY") {
  const { user, membership } = await requireMembership(teamId);
  if (membership.role !== Role.ADMIN) throw new Error("FORBIDDEN");

  const claim = await prisma.claimRequest.findUnique({ where: { id: claimId }, include: { shift: true } });
  if (!claim || claim.shift.teamId !== teamId) throw new Error("Not found");
  if (claim.status !== ClaimStatus.PENDING) throw new Error("Already decided");

  if (decision === "DENY") {
    await prisma.claimRequest.update({ where: { id: claimId }, data: { status: ClaimStatus.DENIED } });
    await logActivity(teamId, user.id, "claim_denied", `Claim denied for "${claim.shift.title}"`);
  } else {
    await prisma.$transaction([
      prisma.shift.update({ where: { id: claim.shiftId }, data: { status: ShiftStatus.ASSIGNED, assignedToId: claim.userId } }),
      prisma.claimRequest.update({ where: { id: claimId }, data: { status: ClaimStatus.APPROVED } }),
      prisma.claimRequest.updateMany({
        where: { shiftId: claim.shiftId, id: { not: claimId }, status: ClaimStatus.PENDING },
        data: { status: ClaimStatus.DENIED }
      })
    ]);
    await logActivity(teamId, user.id, "claim_approved", `Claim approved for "${claim.shift.title}"`);
    await logActivity(teamId, user.id, "shift_assigned", `Shift "${claim.shift.title}" assigned`);
  }

  revalidatePath(`/app/team/${teamId}`);
}

export async function toggleAvailability(teamId: string, dateIso: string) {
  const { user } = await requireMembership(teamId);
  const date = new Date(dateIso + "T00:00:00.000Z");

  const existing = await prisma.availability.findUnique({
    where: { userId_teamId_date: { userId: user.id, teamId, date } }
  });

  if (existing) {
    await prisma.availability.update({ where: { id: existing.id }, data: { available: !existing.available } });
  } else {
    await prisma.availability.create({ data: { userId: user.id, teamId, date, available: false } });
  }

  revalidatePath(`/app/team/${teamId}`);
}
export async function deleteShift(teamId: string, shiftId: string) {
  try {
    const { user, membership } = await requireMembership(teamId);

    const shift = await prisma.shift.findUnique({
      where: { id: shiftId },
      include: { claims: true }
    });

    if (!shift || shift.teamId !== teamId) {
      return { ok: false as const, message: "Shift not found." };
    }

    // Permission: Admin OR creator
    const isAdmin = membership.role === Role.ADMIN;
    const isCreator = shift.createdById === user.id;
    if (!isAdmin && !isCreator) {
      return { ok: false as const, message: "You don’t have permission to delete this shift." };
    }

    // Optional safety rule: don’t delete assigned shifts
    if (shift.status === ShiftStatus.ASSIGNED) {
      return { ok: false as const, message: "Assigned shifts cannot be deleted." };
    }

    // Delete claims first (SQLite/Prisma usually cascades, but this is explicit/safe)
    await prisma.$transaction([
      prisma.claimRequest.deleteMany({ where: { shiftId } }),
      prisma.shift.delete({ where: { id: shiftId } })
    ]);

    await logActivity(teamId, user.id, "shift_deleted", `Shift "${shift.title}" deleted`);
    revalidatePath(`/app/team/${teamId}`);
    return { ok: true as const, message: "Shift deleted." };
  } catch {
    return { ok: false as const, message: "Could not delete shift." };
  }
}

export async function unassignShift(teamId: string, shiftId: string) {
  const { user, membership } = await requireMembership(teamId);
  if (membership.role !== Role.ADMIN) throw new Error("Not allowed");

  const shift = await prisma.shift.findUnique({ where: { id: shiftId } });
  if (!shift || shift.teamId !== teamId) throw new Error("Not found");

  await prisma.shift.update({
    where: { id: shiftId },
    data: {
      status: ShiftStatus.OFFERED,
      assignedToId: null
    }
  });

  await prisma.claimRequest.updateMany({
    where: { shiftId, status: ClaimStatus.PENDING },
    data: { status: ClaimStatus.DENIED }
  });

  await logActivity(teamId, user.id, "shift_unassigned", `Shift "${shift.title}" unassigned`);
  revalidatePath(`/app/team/${teamId}`);
}
