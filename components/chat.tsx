"use client";

import dynamic from "next/dynamic";

const ChatClient = dynamic(
  () => import("./chat-client").then((module) => module.Chat),
  {
    ssr: false,
    loading: () => (
      <div aria-busy="true" className="flex h-dvh w-full items-center justify-center" role="status">
        <span className="sr-only">Loading chat</span>
        <div className="size-5 animate-spin rounded-full border-2 border-zinc-500 border-t-transparent" />
      </div>
    ),
  },
);

export function Chat() {
  return <ChatClient />;
}
