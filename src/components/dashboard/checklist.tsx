"use client";

import { useOptimistic, useTransition } from "react";
import { toggleChecklistItem } from "~/app/dashboard/checklist-action";
import { cn } from "~/lib/utils";

interface ChecklistItem {
  id: string;
  title: string;
  completed: boolean;
}

export function Checklist({
  items,
  readOnly = false,
}: {
  items: ChecklistItem[];
  readOnly?: boolean;
}) {
  const [optimisticItems, setOptimisticItems] = useOptimistic(items);
  const [, startTransition] = useTransition();

  if (items.length === 0) return null;

  const completedCount = optimisticItems.filter((i) => i.completed).length;

  function toggle(item: ChecklistItem) {
    if (readOnly) return;
    startTransition(async () => {
      setOptimisticItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, completed: !i.completed } : i,
        ),
      );
      await toggleChecklistItem(item.id, !item.completed);
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-foreground">What to do next</h2>
        <span className="text-xs text-muted-foreground">
          {completedCount}/{optimisticItems.length} done
        </span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {optimisticItems.map((item) => (
          <li key={item.id}>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-md px-1 py-1.5 hover:bg-accent">
              <input
                type="checkbox"
                checked={item.completed}
                onChange={() => toggle(item)}
                disabled={readOnly}
                className="mt-0.5 size-4 accent-primary"
              />
              <span
                className={cn(
                  "text-sm text-foreground",
                  item.completed && "text-muted-foreground line-through",
                )}
              >
                {item.title}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
