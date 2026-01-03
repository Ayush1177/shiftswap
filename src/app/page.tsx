import { Container, Card, Button, Badge } from "@/components/ui";
import { brand } from "@/content/brand";
import { getUserFromSession } from "@/lib/session";
import {
  CalendarDays,
  Users,
  BadgeCheck,
  Shield,
  ArrowRight,
  Sparkles
} from "lucide-react";

function Feature({
  icon,
  title,
  desc
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-2">{icon}</div>
        <div className="font-semibold">{title}</div>
      </div>
      <p className="mt-3 text-sm text-white/70">{desc}</p>
    </Card>
  );
}

export default async function Home() {
  const user = await getUserFromSession();

  return (
    <Container>
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-10 backdrop-blur">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  Built for hospitality & part-time teams
                </span>
              </Badge>
              <Badge>RBAC</Badge>
              <Badge>Shift approval workflow</Badge>
            </div>

            <h1 className="mt-5 text-4xl font-semibold tracking-tight lg:text-5xl">
              {brand.productName}
            </h1>

            <p className="mt-3 text-lg text-white/70">
              Offer, claim, and approve shift swaps in minutes — without chaotic group chats.
            </p>

            <p className="mt-4 text-sm text-white/60">
              A portfolio-grade full-stack app demonstrating authentication, team permissions,
              relational data modeling, and production UX patterns.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button href={user ? "/app" : "/signup"}>
                {user ? "Open app" : "Get started"}
              </Button>
              <Button href="/login" variant="secondary">
                Demo login <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            <div className="mt-4 text-xs text-white/60">
              Demo: <span className="font-mono">admin@demo.test</span> /{" "}
              <span className="font-mono">Password123!</span> — invite:{" "}
              <span className="font-mono">JOIN-DEMO</span>
            </div>
          </div>

          {/* “Screenshot” placeholder card */}
          <div className="w-full max-w-xl">
            <div className="rounded-2xl border border-white/10 bg-neutral-950/40 p-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold">Shift board</div>
                  <Badge>Live demo</Badge>
                </div>
                <div className="mt-3 space-y-3">
                  <div className="h-10 rounded-lg bg-white/5" />
                  <div className="h-10 rounded-lg bg-white/5" />
                  <div className="h-10 rounded-lg bg-white/5" />
                </div>
                <div className="mt-4 text-xs text-white/60">
                  Replace this with real screenshots after you polish /app.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mt-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
          <div className="text-sm text-white/60">A simple workflow recruiters can understand fast.</div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <Card className="p-6">
            <Badge>Step 1</Badge>
            <div className="mt-3 flex items-center gap-3">
              <Users className="h-5 w-5" />
              <div className="font-semibold">Create or join a team</div>
            </div>
            <p className="mt-2 text-sm text-white/70">
              Invite teammates using a code. Admins control approvals and team access.
            </p>
          </Card>

          <Card className="p-6">
            <Badge>Step 2</Badge>
            <div className="mt-3 flex items-center gap-3">
              <CalendarDays className="h-5 w-5" />
              <div className="font-semibold">Offer a shift</div>
            </div>
            <p className="mt-2 text-sm text-white/70">
              Post a shift with date/time and notes. It becomes available on the board.
            </p>
          </Card>

          <Card className="p-6">
            <Badge>Step 3</Badge>
            <div className="mt-3 flex items-center gap-3">
              <BadgeCheck className="h-5 w-5" />
              <div className="font-semibold">Claim & approve</div>
            </div>
            <p className="mt-2 text-sm text-white/70">
              Members request to take shifts. Admin approves or denies — assignment is tracked.
            </p>
          </Card>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight">Why this is portfolio-grade</h2>
        <p className="mt-2 max-w-2xl text-sm text-white/60">
          This project is designed to demonstrate real full-stack competency: auth, RBAC, relational modeling,
          server actions, and production UX patterns.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Feature
            icon={<Users className="h-4 w-4" />}
            title="Teams + roles (RBAC)"
            desc="Admins approve claims, members request shifts. Permissions are enforced server-side."
          />
          <Feature
            icon={<BadgeCheck className="h-4 w-4" />}
            title="Workflow state machine"
            desc="Offered → Claimed → Approved/Denied → Assigned. Clean modeling recruiters understand."
          />
          <Feature
            icon={<Shield className="h-4 w-4" />}
            title="Secure defaults"
            desc="Hashed passwords, DB-backed sessions, server-side access checks, and minimal attack surface."
          />
          <Feature
            icon={<CalendarDays className="h-4 w-4" />}
            title="Availability tracking"
            desc="Simple toggles to demonstrate additional relational data + user-specific state."
          />
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="mt-12 mb-6">
        <Card className="p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-lg font-semibold">Try the demo in under 30 seconds</div>
              <div className="mt-1 text-sm text-white/60">
                Recruiters should be able to click around immediately—no setup, no guessing.
              </div>
            </div>
            <div className="flex gap-3">
              <Button href="/login">Demo login</Button>
              <Button href={user ? "/app" : "/signup"} variant="secondary">
                {user ? "Open app" : "Create account"}
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </Container>
  );
}
