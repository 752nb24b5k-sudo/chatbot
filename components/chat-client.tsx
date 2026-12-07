"use client";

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

type WorkspacePanel = "chat" | "preview";
type PreviewTab = "preview" | "code";

export function Chat() {
  const [input, setInput] = useState("");
  const [selectedModelId, setSelectedModelId] = useState<modelID>("sonnet-3.7");
  const [isReasoningEnabled, setIsReasoningEnabled] = useState(true);
  const [activePanel, setActivePanel] = useState<WorkspacePanel>("chat");
  const [previewTab, setPreviewTab] = useState<PreviewTab>("preview");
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
    setActivePanel("chat");
  };

  return (
    <div className="workspace-shell">
      <header className="workspace-header">
        <div className="workspace-brand">
          <div className="brand-mark">v0</div>
          <span className="brand-name">CHATBOT</span>
          <span className="brand-divider">/</span>
          <span className="brand-context">WORKSPACE</span>
        </div>
        <div className="header-center">
          <span className="project-indicator" />
          <span>Untitled project</span>
          <span className="header-branch">STAGING</span>
        </div>
        <div className="header-actions">
          <span className="connection-state"><span className="status-dot" /> Connected</span>
        </div>
      </header>

      <div className="mobile-workspace-tabs" role="tablist" aria-label="Workspace panels">
        <button type="button" role="tab" aria-selected={activePanel === "chat"} className={activePanel === "chat" ? "mobile-tab active" : "mobile-tab"} onClick={() => setActivePanel("chat")}>Chat</button>
        <button type="button" role="tab" aria-selected={activePanel === "preview"} className={activePanel === "preview" ? "mobile-tab active" : "mobile-tab"} onClick={() => setActivePanel("preview")}>Preview</button>
      </div>

      <main className="workspace-body">
        <section className={activePanel === "chat" ? "chat-panel mobile-active" : "chat-panel"}>
          <div className="panel-heading">
            <div>
              <div className="panel-eyebrow">CONVERSATION</div>
              <div className="panel-title">Build with AI</div>
            </div>
            <span className="panel-count">{messages.length ? `${messages.length} messages` : "NEW CHAT"}</span>
          </div>

          {messages.length > 0 ? (
            <Messages messages={messages} status={status} />
          ) : (
            <section className="welcome">
              <div className="welcome-kicker"><span className="welcome-kicker-line" /> YOUR AI BUILD SPACE</div>
              <h1 className="welcome-title">What are we<br /><span>building today?</span></h1>
              <p className="welcome-copy">Describe an idea, ask a question, or bring a bug. We&apos;ll work through it together.</p>
              <div className="prompt-grid">
                {suggestions.map((item, index) => (
                  <button key={item.title} type="button" className="prompt-card" onClick={() => submit(item.prompt)}>
                    <span className="prompt-index">0{index + 1}</span>
                    <span className="prompt-card-copy"><strong>{item.title}</strong><span>{item.detail}</span></span>
                    <span className="prompt-arrow">↗</span>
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
            <div className="composer-hint">AI CAN MAKE MISTAKES · REVIEW GENERATED CODE BEFORE USE</div>
            <div className="hidden"><Footnote /></div>
          </div>
        </section>

        <section className={activePanel === "preview" ? "preview-panel mobile-active" : "preview-panel"}>
          <div className="preview-toolbar">
            <div className="preview-tabs" role="tablist" aria-label="Preview mode">
              <button type="button" role="tab" aria-selected={previewTab === "preview"} className={previewTab === "preview" ? "preview-tab active" : "preview-tab"} onClick={() => setPreviewTab("preview")}>
                <span className="tab-icon">◫</span> Preview
              </button>
              <button type="button" role="tab" aria-selected={previewTab === "code"} className={previewTab === "code" ? "preview-tab active" : "preview-tab"} onClick={() => setPreviewTab("code")}>
                <span className="tab-icon">{"</>"}</span> Code
              </button>
            </div>
            <div className="preview-toolbar-actions">
              <span className="preview-state"><span className="status-dot muted" /> Waiting for output</span>
            </div>
          </div>

          {previewTab === "preview" ? (
            <div className="preview-canvas">
              <div className="browser-frame">
                <div className="browser-chrome">
                  <div className="browser-dots"><i /><i /><i /></div>
                  <div className="browser-address">Preview will appear here</div>
                  <span className="browser-menu">···</span>
                </div>
                <div className="preview-empty">
                  <div className="preview-empty-mark">✳</div>
                  <h2>Your preview starts here</h2>
                  <p>Send a prompt to begin. When a live preview URL is available, it can be connected to this workspace.</p>
                  <span className="preview-empty-caption">LIVE PREVIEW · NOT CONNECTED</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="code-empty">
              <div className="code-empty-icon">{"</>"}</div>
              <h2>Code workspace</h2>
              <p>Generated file browsing is not connected to this chat API yet. Your existing chat and streaming endpoints remain unchanged.</p>
              <span className="preview-empty-caption">SOURCE VIEW · AWAITING FILE INTEGRATION</span>
            </div>
          )}
          <div className="preview-footer"><span>CHATBOT WORKSPACE</span><span>PREVIEW ENVIRONMENT</span></div>
        </section>
      </main>
    </div>
  );
}
