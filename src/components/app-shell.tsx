import Link from "next/link";
import { Container, Badge } from "@/components/ui";
import { getUserFromSession } from "@/lib/session";
import { LogoutButton } from "@/components/logout-button";
import { prisma } from "@/lib/prisma";

export async function AppShell({
  children,
  activeTeamId
}: {
  children: React.ReactNode;
  activeTeamId?: string;
}) {
  const user = await getUserFromSession();
  if (!user) return <Container>{children}</Container>;

  const memberships = await prisma.membership.findMany({
    where: { userId: user.id },
    include: { team: true },
    orderBy: { createdAt: "desc" }
  });

  const active = memberships.find((m) => m.teamId === activeTeamId) ?? memberships[0];

  return (
    <div className="mx-auto w-full max-w-6xl px-6">
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Sidebar */}
        <aside className="card soft-ring sticky top-[88px] h-fit p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-white/60">Signed in as</div>
              <div className="mt-0.5 font-semibold">{user.name}</div>
              <div className="text-xs text-white/50">{user.email}</div>
            </div>
            <LogoutButton />
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">My Teams</div>
              <Link className="text-xs text-white/60 hover:text-white" href="/app">
                Manage
              </Link>
            </div>

            <div className="mt-3 space-y-2">
              {memberships.map((m) => {
                const isActive = m.teamId === (active?.teamId ?? "");
                return (
                  <Link
                    key={m.teamId}
                    href={`/app/team/${m.teamId}`}
                    className={[
                      "block rounded-xl border px-4 py-3 transition",
                      isActive
                        ? "border-white/15 bg-white/10"
                        : "border-white/10 bg-white/5 hover:bg-white/10"
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{m.team.name}</div>
                      <Badge>{m.role}</Badge>
                    </div>
                    <div className="mt-2 text-xs text-white/60">
                      Invite: <span className="font-mono">{m.team.inviteCode}</span>
                    </div>
                  </Link>
                );
              })}
              {memberships.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                  No teams yet. Create one from the dashboard.
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="text-sm font-semibold">Quick actions</div>
            <div className="mt-2 text-xs text-white/60">
              Use the team pages to post shifts, request claims, and approve.
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
