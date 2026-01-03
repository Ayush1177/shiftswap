import { Container, Card, Button, Input } from "@/components/ui";
import { signup } from "@/server/auth/actions";

export default function SignupPage() {
  return (
    <Container>
      <Card>
        <h1 className="text-2xl font-semibold">Sign up</h1>
        <p className="mt-2 text-sm text-neutral-700">Create an account to start.</p>

        <form action={signup} className="mt-6 space-y-3 max-w-md">
          <div>
            <label className="text-sm text-neutral-700">Name</label>
            <Input name="name" required placeholder="Your name" />
          </div>
          <div>
            <label className="text-sm text-neutral-700">Email</label>
            <Input name="email" type="email" required placeholder="you@example.com" />
          </div>
          <div>
            <label className="text-sm text-neutral-700">Password</label>
            <Input name="password" type="password" required placeholder="At least 8 characters" />
          </div>
          <Button>Create account</Button>
        </form>
      </Card>
    </Container>
  );
}
