import { createV0Client } from "v0";

function getV0Client() {
  const apiKey = process.env.V0_API_KEY;
  if (!apiKey) {
    throw new Error("V0_API_KEY is not configured on the server");
  }

  return createV0Client({ auth: apiKey });
}

function unwrap<T>(result: { data?: T; error?: { message?: string } | null }): T {
  if (result.error) {
    throw new Error(result.error.message ?? "v0 API request failed");
  }
  if (result.data === undefined) {
    throw new Error("v0 API returned an empty response");
  }
  return result.data;
}

/** Create a v0 chat through the official Platform API v2 SDK. */
export async function createV0Chat(message: string) {
  if (!message.trim()) throw new Error("message is required");
  const result = await getV0Client().chats.create({ message: message.trim() });
  return unwrap(result);
}

/** Stream a message through the official SDK's normalized SSE response. */
export async function streamV0ChatMessage(chatId: string, message: string) {
  if (!chatId.trim() || !message.trim()) {
    throw new Error("chatId and message are required");
  }

  const result = await getV0Client().messages.sendStream({
    chatId,
    message: message.trim(),
  });
  return result.toResponse();
}

/** Resume an active chat stream using the official SDK. */
export async function resumeV0Chat(chatId: string) {
  if (!chatId.trim()) throw new Error("chatId is required");
  const result = await getV0Client().chats.resume({ chatId });
  return result.toResponse();
}

/** Read the current source files for a chat. */
export async function getV0ChatFiles(chatId: string) {
  if (!chatId.trim()) throw new Error("chatId is required");
  return unwrap(await getV0Client().chats.getFiles({ chatId }));
}

/** Create, update, or delete source files in a running v0 chat. */
export async function updateV0ChatFiles(
  chatId: string,
  files: Array<{ path: string; content: string | null }>,
) {
  if (!chatId.trim()) throw new Error("chatId is required");
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error("files must be a non-empty array");
  }
  return unwrap(await getV0Client().chats.updateFiles({ chatId, files }));
}
