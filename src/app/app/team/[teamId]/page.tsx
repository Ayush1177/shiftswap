import { Container, Card, Badge, Button, Input, Textarea } from "@/components/ui";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/team";
import { createShift, requestClaim, decideClaim, toggleAvailability, deleteShift, unassignShift } from "./actions";
import { Role, ShiftStatus, ClaimStatus } from "@prisma/client";
import { DeleteShiftButton } from "@/components/delete-shift-button";

function fmt(dt: Date) {
  return dt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

function nextNDates(n: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + i);
    d.setUTCHours(0, 0, 0, 0);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export default async function TeamPage({ params }: { params: { teamId: string } }) {
  const { user, membership } = await requireMembership(params.teamId);

  const team = await prisma.team.findUnique({ where: { id: params.teamId } });
  if (!team) throw new Error("Not found");

  const shifts = await prisma.shift.findMany({
    where: { teamId: team.id, status: { in: [ShiftStatus.OFFERED, ShiftStatus.ASSIGNED] } },
    orderBy: [{ startAt: "asc" }],
    include: {
      createdBy: true,
      assignedTo: true,
      claims: { include: { user: true }, orderBy: { createdAt: "desc" } }
    }
  });

  const pendingClaims = await prisma.claimRequest.findMany({
    where: { shift: { teamId: team.id }, status: ClaimStatus.PENDING },
    orderBy: [{ createdAt: "desc" }],
    include: { user: true, shift: true }
  });

  const dates = nextNDates(14);
  const avail = await prisma.availability.findMany({
    where: { teamId: team.id, userId: user.id, date: { gte: new Date(dates[0] + "T00:00:00.000Z") } }
  });
  const availMap = new Map(avail.map((a) => [a.date.toISOString().slice(0, 10), a.available]));
  const activities = await prisma.activity.findMany({
    where: { teamId: team.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { user: true }
  });

  return (
    <Container>
      <div className="mb-6">
        <Link href="/app" className="text-sm text-neutral-600 hover:underline">
          ← Back to dashboard
        </Link>
        <h1 className="mt-2 text-3xl font-semibold">{team.name}</h1>
        <p className="mt-2 text-neutral-700">
          Role: <span className="font-medium">{membership.role}</span> · Invite code:{" "}
          <span className="font-mono">{team.inviteCode}</span>
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <Card className="lg:col-span-1">
          <h2 className="text-lg font-semibold">Offer a shift</h2>
          <p className="mt-2 text-sm text-neutral-700">Create a shift and post it to the board.</p>

          <form
            action={async (fd) => {
              "use server";
              await createShift(team.id, fd);
            }}
            className="mt-4 space-y-3"
          >
            <div>
              <label className="text-sm text-neutral-700">Title</label>
              <Input name="title" required placeholder="e.g., Evening bar shift" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-sm text-neutral-700">Start</label>
                <Input name="startAt" type="datetime-local" required />
              </div>
              <div>
                <label className="text-sm text-neutral-700">End</label>
                <Input name="endAt" type="datetime-local" required />
              </div>
            </div>
            <div>
              <label className="text-sm text-neutral-700">Notes</label>
              <Textarea name="notes" rows={3} placeholder="Optional…" />
            </div>
            <Button>Post shift</Button>
          </form>

          <hr className="my-6 border-neutral-200" />

          <h3 className="text-sm font-semibold">Your availability (next 14 days)</h3>
          <p className="mt-1 text-xs text-neutral-600">Click a date to toggle.</p>
          <div className="mt-3 grid grid-cols-7 gap-2">
            {dates.map((d) => {
              const isAvail = availMap.get(d) ?? true;
              return (
                <form
                  key={d}
                  action={async () => {
                    "use server";
                    await toggleAvailability(team.id, d);
                  }}
                >
                  <button
                    className={[
                      "h-9 w-9 rounded-lg border text-xs",
                      isAvail
                        ? "border-neutral-900 bg-neutral-900 text-white"
                        : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100"
                    ].join(" ")}
                    title={d}
                    type="submit"
                  >
                    {d.slice(8, 10)}
                  </button>
                </form>
              );
            })}
          </div>
        </Card>

        {/* Right column */}
        <div className="space-y-4 lg:col-span-2">
          {/* Pending approvals */}
          {membership.role === Role.ADMIN && pendingClaims.length > 0 ? (
            <Card>
              <h2 className="text-lg font-semibold">Pending approvals</h2>
              <div className="mt-3 space-y-3">
                {pendingClaims.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-3"
                  >
                    <div>
                      <div className="text-sm font-medium">
                        {c.user.name} requested: {c.shift.title}
                      </div>
                      <div className="mt-1 text-xs text-neutral-600">
                        {fmt(c.shift.startAt)} → {fmt(c.shift.endAt)}
                      </div>
                      {c.message ? <div className="mt-2 text-sm text-neutral-700">“{c.message}”</div> : null}
                    </div>
                    <div className="flex gap-2">
                      <form
                        action={async () => {
                          "use server";
                          await decideClaim(team.id, c.id, "APPROVE");
                        }}
                      >
                        <Button>Approve</Button>
                      </form>
                      <form
                        action={async () => {
                          "use server";
                          await decideClaim(team.id, c.id, "DENY");
                        }}
                      >
                        <Button variant="ghost">Deny</Button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          {/* Shift board */}
          <Card>
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-lg font-semibold text-white">Shift board</h2>
              <Badge>{shifts.length} active</Badge>
            </div>

            <div className="mt-4 space-y-3">
              {shifts.length === 0 ? (
                <p className="text-sm text-white/70">No shifts offered yet.</p>
              ) : (
                shifts.map((s) => {
                  const canDelete = membership.role === Role.ADMIN || s.createdById === user.id;
                  const isBlocked = s.status === ShiftStatus.ASSIGNED;
                  return (
                    <div key={s.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="font-semibold text-white">{s.title}</div>
                            <Badge>{s.status}</Badge>
                            {s.assignedTo ? <Badge>Assigned: {s.assignedTo.name}</Badge> : null}
                          </div>
                          <div className="mt-1 text-sm text-white/80">
                            {fmt(s.startAt)} → {fmt(s.endAt)}
                          </div>
                          <div className="mt-1 text-xs text-white/60">Posted by {s.createdBy.name}</div>
                          {s.notes ? <p className="mt-2 text-sm text-white/80">{s.notes}</p> : null}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          {membership.role === Role.ADMIN && s.status === ShiftStatus.ASSIGNED ? (
                            <form
                              action={async () => {
                                "use server";
                                await unassignShift(team.id, s.id);
                              }}
                            >
                              <Button variant="secondary">Unassign</Button>
                            </form>
                          ) : null}
                          {canDelete ? (
                            isBlocked ? (
                              <button
                                type="button"
                                disabled
                                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white/40 opacity-60 cursor-not-allowed"
                            title="Assigned shifts cannot be deleted"
                              >
                                Delete
                              </button>
                            ) : (
                              <DeleteShiftButton deleteAction={deleteShift.bind(null, team.id, s.id)} />
                            )
                          ) : null}
                        </div>
                      </div>

                      {s.status === ShiftStatus.OFFERED ? (
                        <div className="mt-4 grid gap-3 md:grid-cols-2">
                          <form
                            action={async (fd) => {
                              "use server";
                              await requestClaim(team.id, s.id, fd);
                            }}
                            className="space-y-2"
                          >
                            <label className="text-xs text-white/60">Request message (optional)</label>
                            <Input name="message" placeholder="e.g., I can take this shift." />
                            <Button>Request to take</Button>
                          </form>

                          <div>
                            <div className="text-xs font-semibold text-white/70">Requests</div>
                            <div className="mt-2 space-y-2">
                              {s.claims.length === 0 ? (
                                <div className="text-sm text-white/60">No requests yet.</div>
                              ) : (
                                s.claims.map((c) => (
                                  <div
                                    key={c.id}
                                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/5 p-2"
                                  >
                                    <div>
                                      <div className="text-sm font-medium text-white">{c.user.name}</div>
                                      <div className="text-xs text-white/60">{c.status}</div>
                                    </div>
                                    {membership.role === Role.ADMIN && c.status === ClaimStatus.PENDING ? (
                                      <div className="flex gap-2">
                                        <form
                                          action={async () => {
                                            "use server";
                                            await decideClaim(team.id, c.id, "APPROVE");
                                          }}
                                        >
                                          <Button>Approve</Button>
                                        </form>
                                        <form
                                          action={async () => {
                                            "use server";
                                            await decideClaim(team.id, c.id, "DENY");
                                          }}
                                        >
                                          <Button variant="ghost">Deny</Button>
                                        </form>
                                      </div>
                                    ) : null}
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Activity</h2>
              <Badge>{activities.length}</Badge>
            </div>
            <div className="mt-4 space-y-2">
              {activities.length === 0 ? (
                <p className="text-sm text-white/70">No activity yet.</p>
              ) : (
                activities.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-white">{a.message}</div>
                      <div className="mt-1 text-xs text-white/60">
                        {a.user?.name ?? "System"} · {fmt(a.createdAt)}
                      </div>
                    </div>
                    <Badge>{a.type}</Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </Container>
  );
}
