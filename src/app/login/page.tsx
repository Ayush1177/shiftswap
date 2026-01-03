import { Container, Card, Button, Input } from "@/components/ui";
import { login } from "@/server/auth/actions";

export default function LoginPage() {
  return (
    <Container>
      <Card>
        <h1 className="text-2xl font-semibold">Login</h1>
        <p className="mt-2 text-sm text-neutral-700">Use your email and password.</p>

        <form action={login} className="mt-6 space-y-3 max-w-md">
          <div>
            <label className="text-sm text-neutral-700">Email</label>
            <Input name="email" type="email" required placeholder="you@example.com" />
          </div>
          <div>
            <label className="text-sm text-neutral-700">Password</label>
            <Input name="password" type="password" required placeholder="••••••••" />
          </div>
          <Button>Login</Button>
          <p className="text-xs text-neutral-600">Demo: admin@demo.test / Password123! or member@demo.test / Password123!</p>
        </form>
      </Card>
    </Container>
  );
}
