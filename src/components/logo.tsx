export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <title>Crewstash</title>
      <path d="M12 2 21 7v10l-9 5-9-5V7z" fill="#3b82f6" />
      <path d="M12 2 21 7l-9 5-9-5z" fill="#60a5fa" />
      <path d="M12 12v10l-9-5V7z" fill="#1d4ed8" />
    </svg>
  );
}
