"use client";

import cn from "classnames";
import { Streamdown } from "streamdown";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDownIcon, ChevronUpIcon, SpinnerIcon } from "./icons";
import { UIMessage } from "ai";

interface ReasoningPart { type: "reasoning"; text: string; }
interface ReasoningMessagePartProps { part: ReasoningPart; isReasoning: boolean; }

export function ReasoningMessagePart({ part, isReasoning }: ReasoningMessagePartProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const variants = {
    collapsed: { height: 0, opacity: 0, marginTop: 0, marginBottom: 0 },
    expanded: { height: "auto", opacity: 1, marginTop: "0.75rem", marginBottom: 0 },
  };
  useEffect(() => { if (!isReasoning) setIsExpanded(false); }, [isReasoning]);
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2">
        <span className="message-meta !text-[#a4ad98]">{isReasoning ? "THINKING" : "REASONING"}</span>
        {isReasoning ? <span className="animate-spin text-[#b8f36b]"><SpinnerIcon /></span> : (
          <button type="button" className="reasoning-toggle" onClick={() => setIsExpanded(!isExpanded)}>
            <span>{isExpanded ? "Hide" : "Show"}</span>{isExpanded ? <ChevronDownIcon /> : <ChevronUpIcon />}
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {isExpanded && <motion.div key="reasoning" className="reasoning-block mt-3 overflow-hidden" initial="collapsed" animate="expanded" exit="collapsed" variants={variants} transition={{ duration: 0.2, ease: "easeInOut" }}>
          <Streamdown>{part.text}</Streamdown>
        </motion.div>}
      </AnimatePresence>
    </div>
  );
}

export function TextMessagePart({ text }: { text: string }) {
  return <div className="message-content"><Streamdown>{text}</Streamdown></div>;
}

interface MessagesProps { messages: Array<UIMessage>; status: "error" | "submitted" | "streaming" | "ready"; }

export function Messages({ messages, status }: MessagesProps) {
  const messagesRef = useRef<HTMLDivElement>(null);
  const messagesLength = useMemo(() => messages.length, [messages]);
  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" });
  }, [messagesLength, messages]);
  return (
    <div className="message-list" ref={messagesRef} aria-live="polite">
      {messages.map((message) => (
        <article key={message.id} className={cn("message-row", message.role === "user" ? "items-end" : "items-start")}>
          <div className="message-meta">{message.role === "user" ? "YOU" : "ASSISTANT"}</div>
          <div className={cn("message-content", message.role === "user" ? "message-user" : "message-assistant")}>
            {message.parts.map((part, partIndex) => {
              if (part.type === "text") return <TextMessagePart key={`${message.id}-${partIndex}`} text={part.text} />;
              if (part.type === "reasoning") return <ReasoningMessagePart key={`${message.id}-${partIndex}`} part={part} isReasoning={status === "streaming" && partIndex === message.parts.length - 1} />;
              return null;
            })}
          </div>
        </article>
      ))}
      {status === "submitted" && <div className="empty-state">Preparing response…</div>}
      {status === "error" && <div className="empty-state">The response stopped unexpectedly. You can try again.</div>}
    </div>
  );
}
