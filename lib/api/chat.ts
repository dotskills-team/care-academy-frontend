import { api } from "./client";

// The server enforces the same limits (modules/chat/chat.constants.ts)
export const CHAT_MAX_MESSAGES = 12;
export const CHAT_MAX_CHARS = 1000;

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export const getChatStatus = (signal?: AbortSignal) => api.get<{ enabled: boolean }>("/chat/status", signal);

// Nothing is stored on the server, so the recent conversation goes with every message
export const sendChat = (messages: ChatMessage[]) =>
  api.post<{ reply: string }>("/chat", { messages: messages.slice(-CHAT_MAX_MESSAGES) });
