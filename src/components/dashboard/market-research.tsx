"use client";

import { useState, useTransition } from "react";
import {
  type MarketResearchResult,
  researchMarket,
} from "~/app/dashboard/advanced/research-action";
import { Button } from "~/components/ui/button";

export function MarketResearch() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<MarketResearchResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function run() {
    startTransition(async () => {
      setResult(await researchMarket(question));
    });
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border border-border bg-card p-5 text-left">
      <div>
        <h3 className="font-semibold text-foreground">Market research</h3>
        <p className="text-sm text-muted-foreground">
          Crewstash AI searches the live web for what's actually happening in
          your market right now, then tells you what to aim for.
        </p>
      </div>
      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Optional — ask something specific, e.g. &quot;who are my biggest competitors right now?&quot;"
        rows={2}
        maxLength={500}
        className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <Button
        type="button"
        onClick={run}
        disabled={isPending}
        className="self-start"
      >
        {isPending ? "Researching…" : "Research my market"}
      </Button>
      {result && (
        <div className="flex flex-col gap-2 rounded-md bg-muted/50 p-3 text-left">
          <p className="text-sm text-foreground">{result.text}</p>
          {result.sources.length > 0 && (
            <ul className="flex flex-col gap-1 border-t border-border pt-2">
              {result.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
