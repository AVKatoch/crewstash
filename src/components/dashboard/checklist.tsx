"use client";

import { useOptimistic, useTransition } from "react";
import { toggleChecklistItem } from "~/app/dashboard/checklist-action";
import { cn } from "~/lib/utils";

interface ChecklistItem {
  id: string;
  title: string;
  detail: string | null;
  completed: boolean;
  source: "ai" | "fallback";
}

export function Checklist({ items }: { items: ChecklistItem[] }) {
  const [, startTransition] = useTransition();
  const [optimisticItems, setOptimisticItems] = useOptimistic(
    items,
    (state, updated: { id: string; completed: boolean }) =>
      state.map((item) =>
        item.id === updated.id
          ? { ...item, completed: updated.completed }
          : item,
      ),
  );

  const source = items[0]?.source;

  function handleToggle(id: string, completed: boolean) {
    startTransition(async () => {
      setOptimisticItems({ id, completed });
      await toggleChecklistItem(id, completed);
    });
  }

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-foreground">Your setup checklist</h2>
        {source && (
          <span className="text-xs text-muted-foreground">
            {source === "ai" ? "Personalized by AI" : "Starter checklist"}
          </span>
        )}
      </div>
      {optimisticItems.length === 0 ? (
        <p className="text-sm text-muted-foreground">No checklist yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {optimisticItems.map((item) => (
            <li key={item.id} className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={item.completed}
                onChange={(e) => handleToggle(item.id, e.target.checked)}
                className="mt-1 size-4 shrink-0 accent-primary"
              />
              <div>
                <p
                  className={cn(
                    "text-sm",
                    item.completed
                      ? "text-muted-foreground line-through"
                      : "text-foreground",
                  )}
                >
                  {item.title}
                </p>
                {item.detail && (
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
