"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "~/components/ui/button";

export function RerunButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  function handleClick() {
    setIsPending(true);
    router.refresh();
    setTimeout(() => setIsPending(false), 400);
  }

  return (
    <Button type="button" onClick={handleClick} disabled={isPending}>
      {isPending ? "Rerunning…" : "Rerun this scenario"}
    </Button>
  );
}
