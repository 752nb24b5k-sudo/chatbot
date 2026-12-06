import { timingSafeEqual } from "node:crypto";

export function authorizeV0Proxy(request: Request): Response | null {
  const expected = process.env.V0_PROXY_TOKEN;

  if (!expected) {
    return Response.json(
      { error: "V0 proxy is not configured" },
      { status: 503 },
    );
  }

  const authorization = request.headers.get("authorization") ?? "";
  const supplied = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";

  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(supplied);

  if (
    suppliedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(suppliedBuffer, expectedBuffer)
  ) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}
