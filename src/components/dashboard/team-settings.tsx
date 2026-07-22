"use client";

import { useActionState, useTransition } from "react";
import {
  inviteCollaborator,
  removeCollaborator,
  type TeamState,
  updateCollaboratorRole,
} from "~/app/dashboard/settings/team-action";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";

interface Collaborator {
  id: string;
  invited_email: string;
  role: "viewer" | "editor";
  user_id: string | null;
}

const initialState: TeamState = { status: "idle" };

export function TeamSettings({
  collaborators,
}: {
  collaborators: Collaborator[];
}) {
  const [state, formAction, isPending] = useActionState(
    inviteCollaborator,
    initialState,
  );
  const [, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
      <div>
        <h2 className="font-semibold text-foreground">Team</h2>
        <p className="text-sm text-muted-foreground">
          Invite a co-founder to view your runway, and give them edit access
          once you trust them with the numbers.
        </p>
      </div>

      {collaborators.length > 0 && (
        <ul className="flex flex-col gap-2">
          {collaborators.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between gap-3 rounded-md bg-muted/40 px-3 py-2"
            >
              <div className="flex flex-col">
                <span className="text-sm text-foreground">
                  {c.invited_email}
                </span>
                <span className="text-xs text-muted-foreground">
                  {c.user_id ? "Active" : "Invite pending"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={c.role}
                  onChange={(e) =>
                    startTransition(() =>
                      updateCollaboratorRole(
                        c.id,
                        e.target.value as "viewer" | "editor",
                      ),
                    )
                  }
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    startTransition(() => removeCollaborator(c.id))
                  }
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form action={formAction} className="flex items-end gap-2">
        <div className="flex-1">
          <Input
            name="email"
            type="email"
            placeholder="cofounder@example.com"
            required
          />
        </div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Inviting…" : "Invite"}
        </Button>
      </form>
      {state.status === "error" && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}
    </div>
  );
}
