"use client";

import { useEffect, useRef } from "react";

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  onSend: () => void;
  isSending: boolean;
  disabled?: boolean;
  remainingQuestions?: number | null;
}

export default function ChatInput({
  input,
  setInput,
  onSend,
  isSending,
  disabled = false,
  remainingQuestions = null,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea height with taller baseline
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(el.scrollHeight, 200);
    el.style.height = `${Math.max(56, nextHeight)}px`;
  }, [input]);

  const isLocked = isSending || disabled;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLocked && input.trim()) {
        onSend();
      }
    }
  };

  const handleButtonClick = () => {
    if (!isLocked && input.trim()) {
      onSend();
    }
  };

  return (
    <footer className="w-full border-t border-[var(--color-border)] bg-[var(--color-ivory)] px-4 sm:px-6 md:px-8 pt-4 pb-3.5 shrink-0">
      <div className="max-w-3xl mx-auto w-full">
        {/* Input box container */}
        <div
          className={`relative flex items-end gap-2.5 p-2 sm:p-2.5 rounded-2xl border transition-all duration-150 shadow-2xs ${
            isLocked
              ? "border-[var(--color-border)] bg-[var(--color-surface)] opacity-75 cursor-not-allowed"
              : "border-[var(--color-border)] bg-[var(--color-surface)] focus-within:border-[var(--color-gold)] focus-within:bg-[var(--color-ivory)]"
          }`}
        >
          <textarea
            ref={textareaRef}
            id="chat-query-input"
            rows={1}
            value={input}
            disabled={isLocked}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isSending
                ? "IP Sakti Sahayak is searching sources and preparing the answer..."
                : "Ask a question on patents, classical formulations, ABS, or trademarks..."
            }
            className="w-full resize-none bg-transparent px-3 py-2 text-[1rem] leading-[1.6] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none min-h-[56px] max-h-[200px] disabled:cursor-not-allowed"
            aria-label="Ask IP Sakti Sahayak"
          />

          {/* Send Button: strictly disabled and non-clickable during isSending */}
          <button
            type="button"
            id="chat-send-btn"
            disabled={isLocked || !input.trim()}
            onClick={handleButtonClick}
            aria-disabled={isLocked || !input.trim()}
            className="shrink-0 h-11 w-11 inline-flex items-center justify-center rounded-xl bg-[var(--color-ink)] text-[var(--color-ivory)] hover:bg-[var(--color-gold)] transition-colors duration-150 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer mb-1 shadow-2xs"
            aria-label="Send question"
          >
            {isSending ? (
              <svg
                className="animate-spin h-5 w-5 text-[var(--color-ivory)]"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
          </button>
        </div>

        {/* Sub-bar below input: Remaining count & Disclaimer */}
        <div className="mt-2.5 flex flex-col sm:flex-row items-center justify-between gap-1.5 px-1">
          {typeof remainingQuestions === "number" ? (
            <span
              id="remaining-questions-counter"
              className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-muted)] font-medium select-none"
            >
              {remainingQuestions === 1
                ? "1 question left today"
                : `${remainingQuestions} questions left today`}
            </span>
          ) : (
            <span />
          )}

          <p className="text-center sm:text-right text-[1rem] sm:text-[1.0625rem] text-[var(--color-muted)] tracking-wide select-none">
            Information, not legal advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
