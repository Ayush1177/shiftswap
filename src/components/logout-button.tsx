import { logout } from "@/server/auth/actions";
import { Button } from "@/components/ui";

export function LogoutButton() {
  return (
    <form action={logout}>
      <Button variant="ghost">Logout</Button>
    </form>
  );
}
