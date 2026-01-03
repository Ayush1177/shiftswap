import { PrismaClient, Role, ShiftStatus, ClaimStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function utcMidnight(d: Date) {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.test" },
    update: {},
    create: { email: "admin@demo.test", name: "Admin Demo", passwordHash }
  });

  const member = await prisma.user.upsert({
    where: { email: "member@demo.test" },
    update: {},
    create: { email: "member@demo.test", name: "Member Demo", passwordHash }
  });

  const team = await prisma.team.upsert({
    where: { inviteCode: "JOIN-DEMO" },
    update: { name: "Demo Café Team" },
    create: { name: "Demo Café Team", inviteCode: "JOIN-DEMO" }
  });

  await prisma.membership.upsert({
    where: { userId_teamId: { userId: admin.id, teamId: team.id } },
    update: { role: Role.ADMIN },
    create: { userId: admin.id, teamId: team.id, role: Role.ADMIN }
  });

  await prisma.membership.upsert({
    where: { userId_teamId: { userId: member.id, teamId: team.id } },
    update: { role: Role.MEMBER },
    create: { userId: member.id, teamId: team.id, role: Role.MEMBER }
  });

  // Reset demo shifts for consistency.
  await prisma.claimRequest.deleteMany({ where: { shift: { teamId: team.id } } });
  await prisma.shift.deleteMany({ where: { teamId: team.id } });

  const now = new Date();
  const s1 = new Date(now); s1.setDate(s1.getDate() + 1); s1.setHours(10, 0, 0, 0);
  const e1 = new Date(now); e1.setDate(e1.getDate() + 1); e1.setHours(16, 0, 0, 0);

  const s2 = new Date(now); s2.setDate(s2.getDate() + 2); s2.setHours(18, 0, 0, 0);
  const e2 = new Date(now); e2.setDate(e2.getDate() + 2); e2.setHours(23, 0, 0, 0);

  const s3 = new Date(now); s3.setDate(s3.getDate() + 3); s3.setHours(7, 0, 0, 0);
  const e3 = new Date(now); e3.setDate(e3.getDate() + 3); e3.setHours(12, 0, 0, 0);

  const offeredShift = await prisma.shift.create({
    data: {
      teamId: team.id,
      createdById: admin.id,
      title: "Day shift (floor)",
      startAt: s1,
      endAt: e1,
      status: ShiftStatus.OFFERED
    }
  });

  const assignedShift = await prisma.shift.create({
    data: {
      teamId: team.id,
      createdById: admin.id,
      title: "Closing shift (bar) — assigned",
      startAt: s2,
      endAt: e2,
      status: ShiftStatus.ASSIGNED,
      assignedToId: member.id,
      notes: "Assigned to member for demo."
    }
  });

  const claimableShift = await prisma.shift.create({
    data: {
      teamId: team.id,
      createdById: member.id,
      title: "Morning shift (prep) — pending claim",
      startAt: s3,
      endAt: e3,
      status: ShiftStatus.OFFERED,
      notes: "Needs coverage."
    }
  });

  await prisma.claimRequest.create({
    data: {
      shiftId: claimableShift.id,
      userId: admin.id,
      status: ClaimStatus.PENDING,
      message: "Happy to cover this shift."
    }
  });

  for (let i = 0; i < 14; i++) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + i);
    const date = utcMidnight(d);
    await prisma.availability.upsert({
      where: { userId_teamId_date: { userId: member.id, teamId: team.id, date } },
      update: {},
      create: { userId: member.id, teamId: team.id, date, available: i % 3 !== 0 }
    });
  }
}

main().then(async () => {
  await prisma.$disconnect();
  console.log("Seed complete.");
}).catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
