import { stopV0ChatMessage } from "@/lib/v0.server";
import { authorizeV0Proxy } from "@/lib/v0-proxy-auth";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ chatId: string; messageId: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const denied = authorizeV0Proxy(request);
  if (denied) return denied;

  const { chatId, messageId } = await context.params;
  try {
    await stopV0ChatMessage(chatId, messageId);
    return Response.json({ stopped: true });
  } catch {
    return Response.json({ error: "Unable to stop v0 message" }, { status: 502 });
  }
}
