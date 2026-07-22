"use client";

import { useRef, useState, useTransition } from "react";
import {
  type AssistantMessage,
  askAssistant,
} from "~/app/dashboard/assistant-action";
import { CloseIcon, SendIcon } from "~/components/dashboard/icons";
import { cn } from "~/lib/utils";

const DEFAULT_PROMPTS = [
  "What happens if I delay hiring?",
  "Can I reduce burn without hurting growth?",
  "Show me the safest runway plan.",
];

interface ChatMessage extends AssistantMessage {
  id: number;
}

export function AiPanel({
  startupName,
  onClose,
  suggestedPrompts = DEFAULT_PROMPTS,
}: {
  startupName: string;
  onClose?: () => void;
  suggestedPrompts?: string[];
}) {
  const nextId = useRef(1);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 0,
      role: "assistant",
      text: `Ask me anything about ${startupName}'s runway — cash, burn, or what to try next.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;
    const history = messages;
    setMessages([
      ...history,
      { id: nextId.current++, role: "user", text: trimmed },
    ]);
    setInput("");
    startTransition(async () => {
      const reply = await askAssistant(history, trimmed);
      setMessages((prev) => [
        ...prev,
        { id: nextId.current++, role: "assistant", text: reply },
      ]);
    });
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <span className="font-semibold text-foreground">Crewstash AI</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-muted-foreground lg:hidden"
          >
            <CloseIcon className="size-5" />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              "max-w-[85%] rounded-lg px-3 py-2 text-sm",
              m.role === "assistant"
                ? "self-start bg-muted text-foreground"
                : "self-end bg-primary text-primary-foreground",
            )}
          >
            {m.text}
          </div>
        ))}
        {isPending && (
          <div className="self-start rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            Thinking…
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2 border-t border-border p-3">
        {suggestedPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isPending}
            onClick={() => send(prompt)}
            className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2 border-t border-border p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Crewstash AI…"
          className="h-10 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          disabled={isPending}
          aria-label="Send"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground disabled:opacity-50"
        >
          <SendIcon className="size-4" />
        </button>
      </form>
    </div>
  );
}
