import { createV0Chat } from "@/lib/v0.server";
import { authorizeV0Proxy } from "@/lib/v0-proxy-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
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
    return Response.json(
      { error: "message must be a non-empty string up to 12000 characters" },
      { status: 400 },
    );
  }

  try {
    const result = await createV0Chat(payload.message);
    return Response.json(
      { chatId: result.chat?.id ?? result.id ?? null },
      { status: 201 },
    );
  } catch {
    return Response.json(
      { error: "Unable to create v0 chat" },
      { status: 502 },
    );
  }
}
