import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Container, Button } from "@/components/ui";
import { getUserFromSession } from "@/lib/session";
import { LogoutButton } from "@/components/logout-button";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "ShiftSwap",
  description: "Offer, claim, and approve shift swaps."
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUserFromSession();

  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-950 text-neutral-50">
        {/* Background grid */}
        <div className="pointer-events-none fixed inset-0 bg-grid opacity-15" />

        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-white/10 bg-neutral-950/70 backdrop-blur">
          <Container>
            <div className="flex items-center justify-between py-4">
              <Link href="/" className="font-semibold tracking-tight text-white">
                ShiftSwap
              </Link>

              <nav className="flex items-center gap-3 text-sm">
                {user ? (
                  <>
                    <Button href="/app" variant="secondary">
                      App
                    </Button>
                    <LogoutButton />
                  </>
                ) : (
                  <>
                    <Link className="text-white/80 hover:text-white" href="/login">
                      Login
                    </Link>
                    <Button href="/signup">Sign up</Button>
                  </>
                )}
              </nav>
            </div>
          </Container>
        </header>

        {/* Main content */}
        <main className="relative z-10 py-10">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-white/10 bg-neutral-950/70 backdrop-blur">
          <Container>
            <div className="py-10 text-sm text-white/60">
              Built with Next.js + Prisma + SQLite.
            </div>
          </Container>
        </footer>

        {/* Toasts */}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
