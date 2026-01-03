import Link from "next/link";
import { Container } from "@/components/ui";

export default function PrivacyPage() {
  return (
    <Container>
      <div className="mx-auto max-w-3xl space-y-8 rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.2em] text-white/50">Privacy</p>
          <h1 className="text-3xl font-semibold text-white">Privacy Policy</h1>
          <p className="text-sm text-white/70">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-white/80">
          <p>
            We collect the minimum data needed to operate ShiftSwap: account details, team memberships,
            and shift activity. We use this data to provide the service and improve reliability.
          </p>
          <p>
            Data is not sold to third parties. Service providers may process data on our behalf for hosting,
            analytics, or support under appropriate safeguards.
          </p>
          <p>
            You can request deletion of your account and associated data by contacting support. Some records may
            be retained for legal or security reasons where required.
          </p>
          <p>
            We use industry-standard security practices, but no system is perfect. Please use strong passwords
            and keep your account secure.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white/80 hover:bg-white/10 hover:text-white">
            Home
          </Link>
          <Link href="/app" className="rounded-xl border border-white/10 px-4 py-2 text-white/80 hover:bg-white/10 hover:text-white">
            Dashboard
          </Link>
        </div>
      </div>
    </Container>
  );
}
