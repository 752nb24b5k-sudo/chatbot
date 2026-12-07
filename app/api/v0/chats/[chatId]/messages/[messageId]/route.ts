import { getV0ChatMessage } from "@/lib/v0.server";
import { authorizeV0Proxy } from "@/lib/v0-proxy-auth";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ chatId: string; messageId: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const denied = authorizeV0Proxy(request);
  if (denied) return denied;

  const { chatId, messageId } = await context.params;
  try {
    return Response.json(await getV0ChatMessage(chatId, messageId));
  } catch {
    return Response.json({ error: "Unable to read v0 message" }, { status: 502 });
  }
}
