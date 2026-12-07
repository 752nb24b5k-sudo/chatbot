import { getV0ChatFiles, updateV0ChatFiles } from "@/lib/v0.server";
import { authorizeV0Proxy } from "@/lib/v0-proxy-auth";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ chatId: string }> };

export async function GET(request: Request, context: RouteContext) {
  const denied = authorizeV0Proxy(request);
  if (denied) return denied;

  const { chatId } = await context.params;
  try {
    const result = await getV0ChatFiles(chatId);
    return Response.json(result);
  } catch {
    return Response.json({ error: "Unable to read v0 chat files" }, { status: 502 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const denied = authorizeV0Proxy(request);
  if (denied) return denied;

  const payload = (await request.json().catch(() => null)) as
    | { files?: unknown }
    | null;

  if (
    !Array.isArray(payload?.files) ||
    payload.files.length === 0 ||
    payload.files.length > 100 ||
    payload.files.some((file) =>
      !file ||
      typeof file !== "object" ||
      typeof file.path !== "string" ||
      file.path.trim().length === 0 ||
      !(typeof file.content === "string" || file.content === null)
    )
  ) {
    return Response.json(
      { error: "files must contain 1–100 entries with a path and string or null content" },
      { status: 400 },
    );
  }

  const { chatId } = await context.params;
  try {
    const result = await updateV0ChatFiles(
      chatId,
      payload.files as Array<{ path: string; content: string | null }>,
    );
    return Response.json(result);
  } catch {
    return Response.json({ error: "Unable to update v0 chat files" }, { status: 502 });
  }
}
