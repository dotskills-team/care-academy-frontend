"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, X } from "lucide-react";
import ChatReply from "@/components/chat/ChatReply";
import { CHAT_MAX_CHARS, getChatStatus, sendChat, type ChatMessage } from "@/lib/api/chat";
import { ApiError } from "@/lib/api/types";
import { site } from "@/lib/data";

const SUGGESTIONS = [
  "Help me choose a university",
  "What services do you offer?",
  "Which countries can I study in?",
  "Are there any scholarships?",
  "Ami kivabe apply korbo?",
];

const GREETING =
  "Hi! I am the CARE AI assistant. Ask me about our services or about studying abroad. Tell me your study background and goal, and I can suggest options.";

// The counter appears only when the limit is near
const COUNTER_FROM = CHAT_MAX_CHARS - 200;
const MAX_INPUT_HEIGHT = 112;

export default function ChatWidget() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  // Kept only here: it stays while moving between pages and is gone after a reload
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // The button shows only when the server has the assistant switched on
  useEffect(() => {
    const controller = new AbortController();
    getChatStatus(controller.signal)
      .then((status) => setEnabled(status.enabled))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) toggleRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [open, messages, sending, error]);

  // The input grows with the text, up to a few lines
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, MAX_INPUT_HEIGHT)}px`;
  }, [open, draft]);

  const send = async (value: string) => {
    const text = value.trim();
    if (!text || sending) return;

    const next: ChatMessage[] = [...messages, { role: "user", text }];
    setMessages(next);
    setDraft("");
    setError("");
    setSending(true);
    try {
      const { reply } = await sendChat(next);
      setMessages([...next, { role: "assistant", text: reply }]);
    } catch (err) {
      // Take the unanswered message back, so it can be sent again
      setMessages(messages);
      setDraft((current) => current || text);
      setError(
        err instanceof ApiError
          ? err.errorSources[0]?.message || err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  // On phones the panel covers the page, so it closes when a link is followed
  const closeOnPhone = () => {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  };

  if (!enabled) return null;

  if (!open) {
    return (
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open the AI assistant"
        className="fixed bottom-[5.5rem] right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg transition hover:scale-105 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
      >
        <Bot className="h-7 w-7" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="CARE AI assistant"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className="fixed inset-x-2 bottom-2 top-2 z-[60] flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:top-auto sm:h-[36rem] sm:max-h-[calc(100vh-6rem)] sm:w-96"
    >
      <div className="flex items-center justify-between bg-brand-700 px-4 py-3 text-white">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Bot className="h-5 w-5 text-accent-400" aria-hidden="true" /> CARE AI Assistant
        </p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close the assistant"
          className="rounded-lg p-1 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 text-sm">
        <p className="mr-8 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-slate-700">{GREETING}</p>

        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => send(suggestion)}
                className="rounded-full border border-brand-300 bg-white px-3 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`break-words rounded-2xl px-3 py-2 ${
              m.role === "user"
                ? "ml-8 whitespace-pre-wrap bg-brand-600 text-white"
                : "mr-8 border border-slate-200 bg-white text-slate-700"
            }`}
          >
            {m.role === "user" ? m.text : <ChatReply text={m.text} onNavigate={closeOnPhone} />}
          </div>
        ))}

        {sending && <p className="mr-8 animate-pulse text-slate-500">Typing...</p>}

        {error && (
          <div className="rounded-2xl border border-accent-400 bg-white px-3 py-2 text-slate-700">
            <p>{error}</p>
            <p className="mt-2 flex gap-4 font-semibold text-brand-700">
              <Link href="/contact" onClick={closeOnPhone} className="underline">
                Inquiry form
              </Link>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="underline">
                WhatsApp
              </a>
            </p>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
        className="border-t border-slate-200 p-3"
      >
        <div className="flex items-end gap-2 rounded-3xl border border-slate-200 bg-slate-50 py-1.5 pl-4 pr-1.5 transition focus-within:border-brand-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-500/10">
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              // Not while a Bangla or other input method is still composing
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(draft);
              }
            }}
            rows={1}
            maxLength={CHAT_MAX_CHARS}
            aria-label="Your message"
            placeholder="Ask anything about studying abroad..."
            className="min-w-0 flex-1 resize-none bg-transparent py-2 text-base leading-5 text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            aria-label="Send"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent-400 to-accent-500 text-brand-900 shadow-sm transition hover:scale-105 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 disabled:pointer-events-none disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:shadow-none"
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {draft.length >= COUNTER_FROM && (
          <p className="mt-1 text-right text-[11px] text-slate-500">
            {draft.length}/{CHAT_MAX_CHARS}
          </p>
        )}
      </form>
    </div>
  );
}
