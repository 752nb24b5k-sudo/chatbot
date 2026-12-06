type V0ChatResponse = {
  chat?: { id?: string; [key: string]: unknown };
  id?: string;
  error?: { message?: string } | string;
};

const V0_API_BASE = "https://api.v0.dev/v2";

function getV0ApiKey(): string {
  const key = process.env.V0_API_KEY;
  if (!key) {
    throw new Error("V0_API_KEY is not configured on the server");
  }
  return key;
}

async function v0Request(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${getV0ApiKey()}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(`${V0_API_BASE}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}

async function readV0Json<T>(response: Response): Promise<T> {
  const body = (await response.json().catch(() => null)) as
    | (T & { error?: { message?: string } | string })
    | null;

  if (!response.ok) {
    const error =
      typeof body?.error === "string"
        ? body.error
        : body?.error?.message ?? `v0 API request failed (${response.status})`;
    throw new Error(error);
  }

  if (!body) {
    throw new Error("v0 API returned an empty response");
  }

  return body;
}

/** Create a v0 chat from trusted server-side code. */
export async function createV0Chat(message: string): Promise<V0ChatResponse> {
  if (!message.trim()) {
    throw new Error("message is required");
  }

  const response = await v0Request("/chats", {
    method: "POST",
    body: JSON.stringify({ message: message.trim() }),
  });

  return readV0Json<V0ChatResponse>(response);
}

/** Start a v0 generation and return its upstream SSE response for server-side piping. */
export async function streamV0ChatMessage(
  chatId: string,
  message: string,
  signal?: AbortSignal,
): Promise<Response> {
  if (!chatId.trim() || !message.trim()) {
    throw new Error("chatId and message are required");
  }

  const response = await v0Request(
    `/chats/${encodeURIComponent(chatId)}/messages/stream`,
    {
      method: "POST",
      body: JSON.stringify({ message: message.trim() }),
      signal,
      headers: { Accept: "text/event-stream" },
    },
  );

  if (!response.ok || !response.body) {
    const body = await response.json().catch(() => null);
    const messageText =
      body?.error?.message ??
      body?.error ??
      `v0 streaming request failed (${response.status})`;
    throw new Error(
      typeof messageText === "string" ? messageText : "v0 streaming request failed",
    );
  }

  return response;
}

/** Resume an existing v0 generation as an upstream SSE response. */
export async function resumeV0Chat(
  chatId: string,
  signal?: AbortSignal,
): Promise<Response> {
  if (!chatId.trim()) {
    throw new Error("chatId is required");
  }

  const response = await v0Request(
    `/chats/${encodeURIComponent(chatId)}/resume`,
    {
      method: "POST",
      signal,
      headers: { Accept: "text/event-stream" },
    },
  );

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const messageText =
      body?.error?.message ??
      body?.error ??
      `v0 resume request failed (${response.status})`;
    throw new Error(
      typeof messageText === "string" ? messageText : "v0 resume request failed",
    );
  }

  return response;
}
