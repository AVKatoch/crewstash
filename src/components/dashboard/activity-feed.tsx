interface Activity {
  id: string;
  message: string;
  created_at: string;
}

export function ActivityFeed({ activity }: { activity: Activity[] }) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
      <h2 className="font-semibold text-foreground">Latest changes</h2>
      {activity.length === 0 ? (
        <p className="text-sm text-muted-foreground">No changes yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {activity.map((a) => (
            <li
              key={a.id}
              className="flex flex-wrap items-baseline justify-between gap-2 text-sm"
            >
              <span className="text-foreground">{a.message}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {new Date(a.created_at).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
