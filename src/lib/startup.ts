import { cache } from "react";
import { createClient } from "~/lib/supabase/server";

export interface Startup {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  breadth: "local" | "national" | "global";
  created_at: string;
}

export const getUserStartup = cache(
  async (userId: string): Promise<Startup | null> => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("startups")
      .select("*")
      .eq("owner_id", userId)
      .maybeSingle();
    return data;
  },
);
