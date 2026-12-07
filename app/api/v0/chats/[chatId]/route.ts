import {
  deleteV0Chat,
  getV0Chat,
  updateV0Chat,
} from "@/lib/v0.server";
import { authorizeV0Proxy } from "@/lib/v0-proxy-auth";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ chatId: string }> };

export async function GET(request: Request, context: RouteContext) {
  const denied = authorizeV0Proxy(request);
  if (denied) return denied;

  const { chatId } = await context.params;
  try {
    return Response.json(await getV0Chat(chatId));
  } catch {
    return Response.json({ error: "Unable to read v0 chat" }, { status: 502 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const denied = authorizeV0Proxy(request);
  if (denied) return denied;

  const payload = (await request.json().catch(() => null)) as
    | { title?: unknown; privacy?: unknown; metadata?: unknown }
    | null;

  if (!payload || Object.keys(payload).length === 0) {
    return Response.json({ error: "A non-empty update is required" }, { status: 400 });
  }
  if (payload.title !== undefined &&
      (typeof payload.title !== "string" || payload.title.length > 200)) {
    return Response.json({ error: "title must be a string up to 200 characters" }, { status: 400 });
  }
  if (payload.privacy !== undefined &&
      !["public", "private", "team", "team-edit", "unlisted"].includes(String(payload.privacy))) {
    return Response.json({ error: "Invalid privacy value" }, { status: 400 });
  }
  if (payload.metadata !== undefined && payload.metadata !== null &&
      (typeof payload.metadata !== "object" || Array.isArray(payload.metadata))) {
    return Response.json({ error: "metadata must be an object or null" }, { status: 400 });
  }

  const { chatId } = await context.params;
  try {
    return Response.json(await updateV0Chat(chatId, payload as {
      title?: string;
      privacy?: "public" | "private" | "team" | "team-edit" | "unlisted";
      metadata?: Record<string, string | null> | null;
    }));
  } catch {
    return Response.json({ error: "Unable to update v0 chat" }, { status: 502 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const denied = authorizeV0Proxy(request);
  if (denied) return denied;

  const { chatId } = await context.params;
  try {
    await deleteV0Chat(chatId);
    return new Response(null, { status: 204 });
  } catch {
    return Response.json({ error: "Unable to delete v0 chat" }, { status: 502 });
  }
}
