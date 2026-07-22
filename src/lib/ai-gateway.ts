import { env } from "~/env";

// Routed through Vercel AI Gateway (model id format "provider/model") rather
// than calling Anthropic directly, so a single AI_GATEWAY_API_KEY covers
// every provider/model this app might use.
export const GATEWAY_MODEL = "anthropic/claude-sonnet-5";

export function aiGatewayConfigured(): boolean {
  return !!env.AI_GATEWAY_API_KEY;
}
