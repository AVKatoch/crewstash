"use client";

import { useActionState } from "react";
import {
  addCategory,
  type CategoryActionState,
  removeCategory,
  updateCategoryAmount,
} from "~/app/dashboard/categories/categories-action";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

interface Category {
  id: string;
  name: string;
  monthly_amount: number;
}

const initialState: CategoryActionState = { status: "idle" };

function CategoryRow({
  category,
  readOnly,
}: {
  category: Category;
  readOnly: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    updateCategoryAmount,
    initialState,
  );

  return (
    <li className="flex flex-col gap-2 rounded-md border border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm font-medium text-foreground">
        {category.name}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <form action={formAction} className="flex items-center gap-2">
          <input type="hidden" name="id" value={category.id} />
          <span className="text-sm text-muted-foreground">$</span>
          <Input
            name="monthlyAmount"
            type="number"
            min={0}
            step="0.01"
            defaultValue={category.monthly_amount}
            disabled={readOnly}
            className="h-8 w-28"
          />
          <span className="text-xs text-muted-foreground">/month</span>
          {!readOnly && (
            <Button
              type="submit"
              size="sm"
              variant="outline"
              disabled={isPending}
            >
              {isPending ? "Saving…" : "Save"}
            </Button>
          )}
        </form>
        {!readOnly && (
          <form action={() => removeCategory(category.id)}>
            <Button type="submit" size="sm" variant="ghost">
              Remove
            </Button>
          </form>
        )}
      </div>
      {state.status === "error" && (
        <p className="text-xs text-destructive">{state.message}</p>
      )}
    </li>
  );
}

export function CategoriesList({
  categories,
  kind,
  readOnly = false,
}: {
  categories: Category[];
  kind: "spend" | "revenue";
  readOnly?: boolean;
}) {
  const [addState, addFormAction, isAddPending] = useActionState(
    addCategory,
    initialState,
  );

  const total = categories.reduce((sum, c) => sum + c.monthly_amount, 0);
  const nameId = `name-${kind}`;
  const amountId = `monthlyAmount-${kind}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
        <span className="text-sm text-muted-foreground">
          Total planned monthly {kind === "revenue" ? "revenue" : "spend"}
        </span>
        <span className="text-lg font-semibold text-foreground">
          ${total.toLocaleString()}/month
        </span>
      </div>

      {categories.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {kind === "revenue"
            ? "No revenue sources yet — add your first below."
            : "No categories yet — add your first below."}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {categories.map((c) => (
            <CategoryRow key={c.id} category={c} readOnly={readOnly} />
          ))}
        </ul>
      )}

      {!readOnly && (
        <form
          action={addFormAction}
          className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-card p-4"
        >
          <input type="hidden" name="kind" value={kind} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={nameId}>
              {kind === "revenue" ? "Revenue source name" : "Category name"}
            </Label>
            <Input
              id={nameId}
              name="name"
              placeholder={
                kind === "revenue" ? "e.g. Subscriptions" : "e.g. Marketing"
              }
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={amountId}>Monthly amount ($)</Label>
            <Input
              id={amountId}
              name="monthlyAmount"
              type="number"
              min={0}
              step="0.01"
              required
            />
          </div>
          {addState.status === "error" && (
            <p className="text-sm text-destructive">{addState.message}</p>
          )}
          <Button type="submit" disabled={isAddPending}>
            {isAddPending
              ? "Adding…"
              : kind === "revenue"
                ? "Add revenue source"
                : "Add category"}
          </Button>
        </form>
      )}
    </div>
  );
}
