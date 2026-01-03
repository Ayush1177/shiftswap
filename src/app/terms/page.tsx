import Link from "next/link";
import { Container } from "@/components/ui";

export default function TermsPage() {
  return (
    <Container>
      <div className="mx-auto max-w-3xl space-y-8 rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.2em] text-white/50">Terms</p>
          <h1 className="text-3xl font-semibold text-white">Terms of Service</h1>
          <p className="text-sm text-white/70">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-white/80">
          <p>
            By using ShiftSwap, you agree to these terms. ShiftSwap is provided “as is” without warranties.
            Use it responsibly and comply with applicable laws.
          </p>
          <p>
            You are responsible for the content you post. Do not share confidential information you do not have
            permission to share. We may suspend access for abuse, fraud, or security concerns.
          </p>
          <p>
            Shift scheduling decisions remain yours; ShiftSwap only facilitates coordination. We are not liable
            for business outcomes, lost data, or indirect damages to the extent permitted by law.
          </p>
          <p>
            These terms may change occasionally. Continued use after updates constitutes acceptance. If you do
            not agree, please stop using the service.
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
