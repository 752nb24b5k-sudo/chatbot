"use client";

import cn from "classnames";
import { toast } from "sonner";
import { useChat } from "@ai-sdk/react";
import { useState } from "react";
import { Messages } from "./messages";
import { modelID, models } from "@/lib/models";
import { Footnote } from "./footnote";
import { ArrowUpIcon, CheckedSquare, StopIcon, UncheckedSquare } from "./icons";
import { Input } from "./input";

const suggestions = [
  { title: "Build something", detail: "Turn an idea into a practical implementation.", prompt: "Help me turn an idea into a clear implementation plan." },
  { title: "Debug code", detail: "Trace a bug and identify the safest fix.", prompt: "Help me debug this issue. Start by identifying likely root causes." },
  { title: "Explore an idea", detail: "Think through trade-offs and approaches.", prompt: "Help me explore this idea, including trade-offs and alternatives." },
  { title: "Explain a concept", detail: "Get a clear, technical explanation.", prompt: "Explain a complex technical concept step by step." },
];

export function Chat() {
  const [input, setInput] = useState("");
  const [selectedModelId, setSelectedModelId] = useState<modelID>("sonnet-3.7");
  const [isReasoningEnabled, setIsReasoningEnabled] = useState(true);
  const { messages, sendMessage, status, stop } = useChat({
    id: "primary",
    onError: () => toast.error("Unable to complete the response. Please try again."),
  });
  const isGeneratingResponse = ["streaming", "submitted"].includes(status);

  const submit = (value = input) => {
    const text = value.trim();
    if (!text || isGeneratingResponse) return;
    sendMessage({ text }, { body: { selectedModelId, isReasoningEnabled } });
    setInput("");
  };

  return (
    <div className="chat-shell">
      <header className="topbar">
        <div className="flex items-center gap-3">
          <div className="brand-mark">C</div>
          <span className="brand-name">CHATBOT</span>
          <span className="hidden sm:inline text-zinc-700">/</span>
          <span className="hidden sm:inline eyebrow">AI WORKSPACE</span>
        </div>
        <div className="flex items-center gap-2 eyebrow">
          <span className="status-dot" />
          <span>STAGING WORKSPACE</span>
        </div>
      </header>

      <main className="chat-main">
        {messages.length > 0 ? (
          <Messages messages={messages} status={status} />
        ) : (
          <section className="welcome">
            <div className="welcome-kicker">A CLEARER WAY TO THINK</div>
            <h1 className="welcome-title">What are we building today?</h1>
            <p className="welcome-copy">A focused space to reason through problems, write code, and move ideas forward. Start with a question or choose a direction below.</p>
            <div className="prompt-grid">
              {suggestions.map((item) => (
                <button key={item.title} type="button" className="prompt-card" onClick={() => submit(item.prompt)}>
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="composer-wrap">
          <div className="composer">
            <Input input={input} setInput={setInput} selectedModelId={selectedModelId} isGeneratingResponse={isGeneratingResponse} isReasoningEnabled={isReasoningEnabled} onSubmit={() => submit()} />
            <div className="composer-tools">
              <div className="tool-group">
                <button type="button" className="tool-button flex items-center gap-2" aria-pressed={isReasoningEnabled} disabled={selectedModelId !== "sonnet-3.7"} onClick={() => setIsReasoningEnabled((value) => !value)}>
                  {isReasoningEnabled ? <CheckedSquare /> : <UncheckedSquare />}
                  <span>Reasoning</span>
                </button>
                <select aria-label="Select model" className="model-select" value={selectedModelId} onChange={(event) => { const next = event.target.value as modelID; setSelectedModelId(next); if (next !== "sonnet-3.7") setIsReasoningEnabled(true); }}>
                  {Object.entries(models).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
              </div>
              <button type="button" aria-label={isGeneratingResponse ? "Stop response" : "Send message"} className="send-button" disabled={!isGeneratingResponse && !input.trim()} onClick={() => isGeneratingResponse ? stop() : submit()}>
                {isGeneratingResponse ? <StopIcon /> : <ArrowUpIcon />}
              </button>
            </div>
          </div>
          <div className="composer-hint">ENTER TO SEND · SHIFT + ENTER FOR A NEW LINE</div>
          <div className="hidden"><Footnote /></div>
        </div>
      </main>
    </div>
  );
}
