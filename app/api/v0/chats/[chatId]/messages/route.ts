import { listV0ChatMessages, streamV0ChatMessage } from "@/lib/v0.server";
import { authorizeV0Proxy } from "@/lib/v0-proxy-auth";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ chatId: string }> };

export async function GET(request: Request, context: RouteContext) {
  const denied = authorizeV0Proxy(request);
  if (denied) return denied;

  const { chatId } = await context.params;
  const url = new URL(request.url);
  const rawLimit = Number(url.searchParams.get("limit") ?? "50");
  const limit = Number.isInteger(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 50;
  const cursor = url.searchParams.get("cursor") ?? undefined;

  try {
    return Response.json(await listV0ChatMessages(chatId, { limit, cursor }));
  } catch {
    return Response.json({ error: "Unable to list v0 messages" }, { status: 502 });
  }
}

export async function POST(request: Request, context: RouteContext) {
  const denied = authorizeV0Proxy(request);
  if (denied) return denied;

  const payload = (await request.json().catch(() => null)) as
    | { message?: unknown }
    | null;

  if (
    typeof payload?.message !== "string" ||
    payload.message.trim().length === 0 ||
    payload.message.length > 12000
  ) {
    return Response.json({ error: "A valid message is required" }, { status: 400 });
  }

  const { chatId } = await context.params;

  try {
    const upstream = await streamV0ChatMessage(chatId, payload.message);
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  } catch {
    return Response.json(
      { error: "Unable to stream v0 response" },
      { status: 502 },
    );
  }
}
