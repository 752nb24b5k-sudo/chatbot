"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useChat } from "@ai-sdk/react";
import {
  Activity,
  ArrowUp,
  Image as ImageIcon,
  Mail,
  Menu,
  RotateCcw,
  Shapes,
  Sparkles,
  X,
} from "lucide-react";
import { Messages } from "./messages";
import { modelID, models } from "@/lib/models";
import { Footnote } from "./footnote";

const quickActions = [
  { label: "Contact Form", icon: Mail, prompt: "Build a polished, responsive contact form with validation, success and error states." },
  { label: "Image Editor", icon: ImageIcon, prompt: "Build a modern image editor interface with upload, crop, filters and export controls." },
  { label: "Mini Game", icon: Shapes, prompt: "Create a fun, responsive mini game with clear controls, score tracking and a polished UI." },
  { label: "Finance Calculator", icon: Activity, prompt: "Build a finance calculator with editable inputs, clear calculations and a responsive results view." },
];

const starterPrompts = [
  { title: "Build a website", description: "Turn a rough idea into a responsive website.", prompt: "Build a responsive website for my idea. Start with a clean visual direction and a working first version." },
  { title: "Create a dashboard", description: "Design a focused dashboard with useful data.", prompt: "Create a modern dashboard with a clear information hierarchy, responsive charts and useful empty states." },
  { title: "Make a component", description: "Craft a reusable UI component.", prompt: "Create a reusable, accessible React component with thoughtful states and responsive styling." },
];

export function Chat() {
  const [input, setInput] = useState("");
  const [selectedModelId, setSelectedModelId] = useState<modelID>("sonnet-3.7");
  const [isReasoningEnabled, setIsReasoningEnabled] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [suggestionOffset, setSuggestionOffset] = useState(0);
  const { messages, sendMessage, status, stop, setMessages } = useChat({
    id: "primary",
    onError: () => toast.error("Unable to complete the response. Please try again."),
  });
  const isGeneratingResponse = ["streaming", "submitted"].includes(status);
  const hasConversation = messages.length > 0;

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const submit = (value = input) => {
    const text = value.trim();
    if (!text || isGeneratingResponse) return;
    sendMessage({ text }, { body: { selectedModelId, isReasoningEnabled } });
    setInput("");
    setMenuOpen(false);
  };

  const startNewChat = () => {
    if (isGeneratingResponse) stop();
    setMessages([]);
    setInput("");
    setMenuOpen(false);
  };

  const visiblePrompts = starterPrompts.map((_, index) => starterPrompts[(index + suggestionOffset) % starterPrompts.length]);

  return (
    <div className="okk-app">
      <header className="okk-header">
        <Link className="okk-brand" href="/" aria-label="OKK home" onClick={(event) => { event.preventDefault(); startNewChat(); }}>
          <span className="okk-brand-lockup"><img className="okk-app-icon" src="/okk-app-icon.svg" alt="" /><img className="okk-wordmark" src="/okk-wordmark.svg" alt="OKK Chat" /></span>
        </Link>
        <div className="okk-header-right">
          {hasConversation && <span className="okk-session-label"><span className="okk-live-dot" /> OKK WORKSPACE</span>}
          <button className="okk-menu-trigger" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={27} strokeWidth={1.8} /> : <Menu size={30} strokeWidth={1.8} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="okk-menu-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setMenuOpen(false); }}>
          <nav className="okk-menu-panel" aria-label="Main navigation">
            <div className="okk-menu-top"><span>OKK MENU</span><button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={21} /></button></div>
            <button type="button" className="okk-menu-item" onClick={startNewChat}><Sparkles size={18} /> New chat <span>↗</span></button>
            <a className="okk-menu-item" href="#templates" onClick={() => setMenuOpen(false)}><Shapes size={18} /> Templates <span>↗</span></a>
            <div className="okk-menu-note">A workspace to think, design and build with AI.</div>
            <div className="okk-menu-version">OKK · AI BUILD WORKSPACE</div>
          </nav>
        </div>
      )}

      {!hasConversation ? (
        <main className="okk-home">
          <div className="okk-hero">
            <div className="okk-plan-pill"><Sparkles size={19} strokeWidth={1.8} /><span>Your ideas, built with <strong>OKK AI</strong></span><span className="okk-pill-arrow">›</span></div>
            <h1>What do you want to create?</h1>
            <div className="okk-prompt-box">
              <textarea
                aria-label="Describe what you want to create"
                placeholder="Ask OKK to build..."
                value={input}
                rows={3}
                onChange={(event) => setInput(event.currentTarget.value)}
                onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(); } }}
              />
              <div className="okk-prompt-controls">
                <div className="okk-prompt-options">
                  <select aria-label="Select AI model" value={selectedModelId} onChange={(event) => { const next = event.target.value as modelID; setSelectedModelId(next); if (next !== "sonnet-3.7") setIsReasoningEnabled(true); }}>
                    {Object.entries(models).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                  </select>
                  <button type="button" className={isReasoningEnabled ? "okk-reasoning active" : "okk-reasoning"} aria-pressed={isReasoningEnabled} disabled={selectedModelId !== "sonnet-3.7"} onClick={() => setIsReasoningEnabled((value) => !value)}>Reasoning</button>
                </div>
                <button className="okk-send" type="button" aria-label="Send prompt" disabled={!input.trim()} onClick={() => submit()}><ArrowUp size={24} strokeWidth={2} /></button>
              </div>
            </div>
            <div className="okk-quick-actions">
              {quickActions.map(({ label, icon: Icon, prompt }) => (
                <button key={label} type="button" className="okk-chip" onClick={() => submit(prompt)}><Icon size={21} strokeWidth={1.8} /><span>{label}</span></button>
              ))}
              <button type="button" className="okk-refresh" aria-label="Refresh suggestions" onClick={() => setSuggestionOffset((value) => (value + 1) % starterPrompts.length)}><RotateCcw size={21} /></button>
            </div>
          </div>

          <section className="okk-templates" id="templates">
            <div className="okk-section-heading"><div><span className="okk-section-kicker">GET STARTED</span><h2>Start with a template</h2></div><span className="okk-section-count">01 — 03</span></div>
            <div className="okk-template-grid">
              {visiblePrompts.map((item, index) => (
                <button key={item.title} type="button" className="okk-template-card" onClick={() => submit(item.prompt)}>
                  <div className="okk-template-art">
                    <div className="okk-art-window"><div className="okk-art-top"><span>OKK / {index + 1}</span><span>•••</span></div><div className="okk-art-layout"><div className="okk-art-sidebar"><i /><i /><i /><i /></div><div className="okk-art-main"><b /><i /><i /><div className="okk-art-blocks"><span /><span /><span /></div></div></div></div>
                    <span className="okk-template-open">↗</span>
                  </div>
                  <div className="okk-template-copy"><span className="okk-template-number">0{index + 1}</span><span><strong>{item.title}</strong><small>{item.description}</small></span></div>
                </button>
              ))}
            </div>
          </section>
          <footer className="okk-home-footer"><span>OKK — BUILD THE WEB. MAKE IT BETTER.</span><span>AI CAN MAKE MISTAKES · REVIEW OUTPUT BEFORE USE</span></footer>
        </main>
      ) : (
        <main className="okk-conversation">
          <div className="okk-conversation-heading"><span>YOUR WORKSPACE</span><button type="button" onClick={startNewChat}>＋ New chat</button></div>
          <Messages messages={messages} status={status} />
          <div className="okk-chat-composer-wrap">
            <div className="okk-prompt-box okk-chat-prompt">
              <textarea aria-label="Message OKK" placeholder="Continue building with OKK..." value={input} rows={2} onChange={(event) => setInput(event.currentTarget.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(); } }} />
              <div className="okk-prompt-controls"><div className="okk-prompt-options"><select aria-label="Select AI model" value={selectedModelId} onChange={(event) => setSelectedModelId(event.target.value as modelID)}>{Object.entries(models).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></div><button className="okk-send" type="button" aria-label={isGeneratingResponse ? "Stop response" : "Send message"} disabled={!isGeneratingResponse && !input.trim()} onClick={() => isGeneratingResponse ? stop() : submit()}>{isGeneratingResponse ? <span>Ⅱ</span> : <ArrowUp size={22} />}</button></div>
            </div>
            <div className="okk-composer-caption">OKK AI · REVIEW GENERATED CODE BEFORE USE</div>
            <div className="hidden"><Footnote /></div>
          </div>
        </main>
      )}
    </div>
  );
}
