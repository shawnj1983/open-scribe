import { marketQuery } from "@/api/contract";
import { marketContextForText } from "@/market/context";
import { createFileRoute } from "@tanstack/react-router";
import { api, json, readQuery, requireApiUser } from "@/server/api";

export const Route = createFileRoute("/api/v1/market")({
  server: {
    handlers: {
      // ?q=CrowdStrike. Public figures only; an unknown name is an empty list.
      GET: api(async ({ request }) => {
        await requireApiUser(request);
        const { q } = readQuery(request, marketQuery);
        return json({ matches: marketContextForText(q) });
      }),
    },
  },
});
