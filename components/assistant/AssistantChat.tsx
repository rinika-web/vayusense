"use client";
import ReactMarkdown from "react-markdown";
import { FormEvent, useEffect, useRef, useState } from "react";

type Location = {
  name: string;
  latitude: number;
  longitude: number;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type AssistantContext = {
  location: string;
  airQualitySource: string;
  airQualityType: string;
  airQualityTimestamp: string;
  weatherSource: string;
  weatherTimestamp: string;
};

type AssistantChatProps = {
  location: Location | null;
};

const suggestions = [
  "How can I protect my family today?",
  "Is it safe for children to play outside?",
  "When should I open my windows?",
  "How can I reduce indoor air pollution?",
];

export default function AssistantChat({ location }: AssistantChatProps) {
  const [messages, setMessages] = useState<Message[]>([
  {
    id: "welcome",
    role: "assistant",
    content:
      "Hello! I'm your VayuSense Clean Air Assistant. I can help you understand local air quality, plan safer daily routines, and find practical ways to reduce pollution exposure. What would you like to know?",
  },
]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [context, setContext] = useState<AssistantContext | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function sendMessage(messageText: string) {
    const trimmedMessage = messageText.trim();

    if (!trimmedMessage || isLoading) return;

    if (!location) {
      setError("Please select a location before asking the assistant.");
      return;
    }

    const userMessage: Message = {
  id: crypto.randomUUID(),
  role: "user",
  content: trimmedMessage,
};

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
  message: trimmedMessage,
  location: {
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
  },
  history: messages
    .filter((item) => item.id !== "welcome")
    .slice(-10)
    .map((item) => ({
      role: item.role,
      content: item.content,
    })),
}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to get a response. Please try again."
        );
      }

      if (typeof data.answer !== "string") {
        throw new Error("The assistant returned an unexpected response.");
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.answer,
      };

      setMessages((previous) => [...previous, assistantMessage]);
      setContext(data.context ?? null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleSuggestionClick(suggestion: string) {
    void sendMessage(suggestion);
  }

  return (
    <section
      id="ai-assistant"
      className="overflow-hidden rounded-2xl border border-[#e3eae2] bg-white shadow-sm"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8eee7] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f3e9] text-xl">
            🌿
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#183c2b]">
              VayuSense AI Assistant
            </h2>
            <p className="text-xs text-[#718174]">
              Your personal clean-air guide
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-[#edf7ef] px-3 py-1.5 text-xs font-medium text-[#287447]">
          <span className="h-2 w-2 rounded-full bg-[#35a765]" />
          AI assistant
        </div>
      </div>

      {/* Selected location */}
      <div className="flex items-center gap-2 border-b border-[#edf1ec] bg-[#f8faf7] px-5 py-3 text-sm text-[#526456] sm:px-6">
        <span>📍</span>
        <span>
          {location ? location.name : "No location selected"}
        </span>
      </div>

      {/* Messages */}
      <div
        className="h-[430px] space-y-5 overflow-y-auto bg-[#fbfcfa] px-4 py-5 sm:px-6"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.role === "assistant" && (
              <div className="mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e4f1e5] text-sm">
                🌿
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[78%] ${
                message.role === "user"
                  ? "rounded-br-sm bg-[#245b3c] text-white"
                  : "rounded-bl-sm border border-[#e7ede5] bg-white text-[#344638] shadow-sm"
              }`}
            >
              <div
  className="
    break-words
    [&_h1]:mb-2 [&_h1]:mt-4 [&_h1]:text-lg [&_h1]:font-bold
    [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-bold
    [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:font-semibold
    [&_p]:mb-2
    [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5
    [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5
    [&_li]:mb-1
    [&_strong]:font-semibold
    [&_hr]:my-3 [&_hr]:border-[#e5ebe3]
  "
>
  <ReactMarkdown>{message.content}</ReactMarkdown>
</div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e4f1e5] text-sm">
              🌿
            </div>
            <div className="rounded-2xl rounded-bl-sm border border-[#e7ede5] bg-white px-4 py-3 text-sm text-[#718174]">
              Analysing your local environmental data...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested questions */}
      {messages.length === 1 && (
        <div className="border-t border-[#edf1ec] bg-white px-4 py-4 sm:px-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#819083]">
            Try asking
          </p>

          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => handleSuggestionClick(suggestion)}
                disabled={isLoading || !location}
                className="rounded-full border border-[#dce8dc] bg-white px-3 py-2 text-left text-xs text-[#42634a] transition hover:border-[#83ad89] hover:bg-[#f1f8f1] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Data transparency */}
      {context && (
        <div className="border-t border-[#edf1ec] bg-[#f6faf5] px-5 py-3 text-xs leading-5 text-[#718174] sm:px-6">
          <p className="font-semibold text-[#45624b]">
            Environmental data used
          </p>
          <p>
            Air quality: {context.airQualitySource} (
            {context.airQualityType}) · {context.airQualityTimestamp}
          </p>
          <p>
            Weather: {context.weatherSource} · {context.weatherTimestamp}
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="border-t border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-[#e8eee7] bg-white p-4 sm:p-5"
      >
        <div className="flex items-end gap-2 rounded-xl border border-[#dce6da] bg-[#fbfcfa] p-2 transition focus-within:border-[#6b9a73] focus-within:ring-2 focus-within:ring-[#e3f0e4]">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void sendMessage(input);
              }
            }}
            placeholder={
              location
                ? "Ask about your local air quality..."
                : "Select a location first..."
            }
            rows={1}
            maxLength={1200}
            disabled={!location || isLoading}
            className="max-h-28 min-h-10 flex-1 resize-y bg-transparent px-2 py-2 text-sm text-[#263b2c] outline-none placeholder:text-[#9aa69b] disabled:cursor-not-allowed"
            aria-label="Your message"
          />

          <button
            type="submit"
            disabled={!input.trim() || !location || isLoading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#245b3c] text-white transition hover:bg-[#19472e] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send message"
          >
            ↑
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#929e93]">
          <span>AI-generated guidance · Not medical advice</span>
          <span>{input.length}/1200</span>
        </div>
      </form>
    </section>
  );
}