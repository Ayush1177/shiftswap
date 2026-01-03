import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Card, Button, Input, Badge } from "@/components/ui";
import { getUserFromSession } from "@/lib/session";
import { getMyTeams } from "@/lib/team";
import { createTeam, joinTeam } from "./actions";

export default async function AppHome() {
  const user = await getUserFromSession();

  // Logged-out state
  if (!user) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6">
        <Card className="soft-ring p-8">
          <h1 className="text-2xl font-semibold tracking-tight">Login required</h1>
          <p className="mt-2 text-sm text-white/60">
            Please log in to access your teams and shift boards.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/login">Login</Button>
            <Button href="/signup" variant="secondary">
              Create account
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const teams = await getMyTeams(user.id);

  return (
    <AppShell>
      <div className="space-y-4">
        {/* Header */}
        <div className="card p-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="text-sm text-white/60">Dashboard</div>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                Welcome, {user.name}
              </h1>
              <p className="mt-2 text-sm text-white/60">
                Manage teams and open a workspace to post, claim, and approve shifts.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Badge>{teams.length} team{teams.length === 1 ? "" : "s"}</Badge>
            </div>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
          {/* Left: Create / Join */}
          <div className="space-y-4">
            <Card className="soft-ring p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">Create a team</div>
                  <div className="mt-1 text-xs text-white/60">
                    Start a workspace for your staff or group.
                  </div>
                </div>
                <Badge>Admin</Badge>
              </div>

              <form action={createTeam} className="mt-4 space-y-3">
                <div>
                  <label className="text-xs text-white/60">Team name</label>
                  <Input name="name" placeholder="e.g., Café Riverside" required />
                </div>
                <Button>Create team</Button>
              </form>
            </Card>

            <Card className="soft-ring p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">Join a team</div>
                  <div className="mt-1 text-xs text-white/60">
                    Enter an invite code shared by an admin.
                  </div>
                </div>
                <Badge>Member</Badge>
              </div>

              <form action={joinTeam} className="mt-4 space-y-3">
                <div>
                  <label className="text-xs text-white/60">Invite code</label>
                  <Input name="inviteCode" placeholder="e.g., JOIN-DEMO" required />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button>Join team</Button>
                  <div className="text-xs text-white/60">
                    Have a code? Paste it above.
                  </div>
                </div>
              </form>
            </Card>

            {/* Lightweight support card (not a “demo note”) */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="text-sm font-semibold">Need an invite?</div>
              <div className="mt-2 text-sm text-white/60">
                Ask a team admin for an invite code to join their workspace.
              </div>
            </div>
          </div>

          {/* Right: Teams list */}
          <div className="space-y-4">
            <Card className="soft-ring p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">Your workspaces</div>
                  <div className="mt-1 text-xs text-white/60">
                    Open a team to manage shifts and approvals.
                  </div>
                </div>
                <Badge>{teams.length}</Badge>
              </div>

              <div className="mt-5 space-y-3">
                {teams.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                    <div className="text-sm font-semibold">No teams yet</div>
                    <div className="mt-2 text-sm text-white/60">
                      Create a new team or join an existing one using an invite code.
                    </div>
                  </div>
                ) : (
                  teams.map((m) => (
                    <Link
                      key={m.id}
                      href={`/app/team/${m.teamId}`}
                      className="block rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:bg-white/10"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="truncate text-base font-semibold">
                              {m.team.name}
                            </div>
                            <Badge>{m.role}</Badge>
                          </div>

                          <div className="mt-2 text-xs text-white/60">
                            Invite code:{" "}
                            <span className="font-mono">{m.team.inviteCode}</span>
                          </div>

                          <p className="mt-3 text-sm text-white/60">
                            View offered shifts, request claims, and track assignments.
                          </p>
                        </div>

                        <div className="shrink-0">
                          <div className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/15">
                            Open
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </Card>

            {/* “Secondary” product card: looks real, not a demo note */}
            <Card className="soft-ring p-6">
              <div className="text-sm font-semibold">Account</div>
              <div className="mt-2 text-sm text-white/60">
                You are signed in as <span className="font-medium text-white">{user.email}</span>.
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button href="/app" variant="secondary">
                  Refresh
                </Button>
                <Button href="/" variant="ghost">
                  Back to homepage
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
