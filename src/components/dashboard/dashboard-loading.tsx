import { Skeleton } from "~/components/ui/skeleton";

const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f", "g", "h"];

export function DashboardLoading({
  stats = 4,
  cards = 2,
}: {
  stats?: number;
  cards?: number;
}) {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-72" />
      </div>

      {stats > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {SKELETON_KEYS.slice(0, stats).map((key) => (
            <div
              key={key}
              className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4"
            >
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-6 w-20" />
            </div>
          ))}
        </div>
      )}

      {SKELETON_KEYS.slice(0, cards).map((key) => (
        <div
          key={key}
          className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5"
        >
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-32 w-full" />
        </div>
      ))}
    </div>
  );
}
