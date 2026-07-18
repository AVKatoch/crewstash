import { signOut } from "~/app/dashboard/sign-out-action";
import { Button } from "~/components/ui/button";

export function SignOutButton() {
  return (
    <form action={signOut}>
      <Button type="submit" variant="ghost" size="sm">
        Sign out
      </Button>
    </form>
  );
}
