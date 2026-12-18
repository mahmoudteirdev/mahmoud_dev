'use client';

import { useEffect, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, isToolUIPart, getToolName } from 'ai';
import { Sparkles, X, Send, Terminal, Loader2, Cpu } from 'lucide-react';

const SUGGESTED_PROMPTS = [
  'Summarize Mahmoud’s tech stack & AI focus',
  'Show featured projects & GitHub builds',
  'How can I download his CV or contact him?',
];

function renderFormattedText(text: string) {
  // Lightweight inline formatter for **bold** and `code` spans (no raw HTML injection)
  const segments = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith('**') && seg.endsWith('**')) {
      return (
        <strong key={i} className="font-extrabold">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    if (seg.startsWith('`') && seg.endsWith('`')) {
      return (
        <code key={i} className="bg-black text-neon px-1.5 py-0.5 text-[11px] font-bold">
          {seg.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{seg}</span>;
  });
}

export function PortfolioAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { messages, sendMessage, status, error, clearError } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });

  const isBusy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-portfolio-ai', handleOpen);
    return () => window.removeEventListener('open-portfolio-ai', handleOpen);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const submitQuery = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isBusy) return;
    if (error) clearError();
    sendMessage({ text: trimmed });
    setInput('');
  };

  return (
    <>
      {/* Floating Brutalist AI Launcher */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Mahmoud AI Portfolio Assistant"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-black text-neon border-4 border-black px-4 py-3 font-extrabold uppercase text-xs md:text-sm neo-shadow hover:bg-neon hover:text-black transition-colors"
        >
          <Sparkles size={18} strokeWidth={2.5} aria-hidden="true" />
          <span>ASK_AI</span>
        </button>
      )}

      {/* Slide-Over AI Terminal Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Mahmoud AI Portfolio Assistant"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[440px] h-[560px] max-h-[82vh] z-[110] bg-white border-4 border-black neo-shadow flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-black text-white border-b-4 border-black">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-neon inline-block border border-white" />
              <Terminal size={16} className="text-neon" aria-hidden="true" />
              <span className="font-extrabold uppercase text-xs tracking-wider">
                MAHMOUD_AI // ASSISTANT
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Assistant"
              className="p-1 border-2 border-white/40 hover:border-neon hover:text-neon transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-brutal-bg">
            {messages.length === 0 && (
              <div className="border-4 border-black bg-white p-4 neo-shadow-sm space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-black">
                  {'// PORTFOLIO_INTELLIGENCE_ONLINE'}
                </p>
                <p className="text-xs font-semibold leading-relaxed">
                  Ask about Mahmoud Teir&apos;s software architecture, Data/AI capabilities, verified GitHub skills, or CV download.
                </p>
                <div className="space-y-2 pt-1">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => submitQuery(prompt)}
                      className="w-full text-left px-3 py-2 text-xs font-bold border-2 border-black bg-white hover:bg-neon transition-colors"
                    >
                      &gt; {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => {
              const isUser = message.role === 'user';
              return (
                <div
                  key={message.id}
                  className={`border-4 border-black p-3.5 text-xs md:text-sm ${
                    isUser
                      ? 'bg-neon text-black ml-8 neo-shadow-sm'
                      : 'bg-white text-black mr-6 neo-shadow-sm'
                  }`}
                >
                  <div className="font-black uppercase text-[10px] tracking-widest mb-1.5 opacity-70">
                    {isUser ? 'YOU' : 'MAHMOUD_AI'}
                  </div>

                  <div className="space-y-2 whitespace-pre-wrap leading-relaxed font-medium">
                    {message.parts.map((part, idx) => {
                      if (part.type === 'text') {
                        return <span key={idx}>{renderFormattedText(part.text)}</span>;
                      }
                      if (isToolUIPart(part)) {
                        const toolLabel = getToolName(part);
                        return (
                          <div
                            key={idx}
                            className="inline-flex items-center gap-1.5 bg-black text-neon px-2 py-0.5 text-[10px] font-extrabold uppercase mr-1"
                          >
                            <Cpu size={11} aria-hidden="true" />
                            <span>TOOL: {toolLabel}</span>
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              );
            })}

            {isBusy && (
              <div className="inline-flex items-center gap-2 bg-black text-neon px-3 py-1.5 text-[11px] font-extrabold uppercase border-2 border-black">
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                <span>SYNTHESIZING_RESPONSE...</span>
              </div>
            )}

            {error && (
              <div className="border-4 border-red-600 bg-red-50 text-red-700 p-3 text-xs font-bold uppercase">
                {'// STREAM_ERROR: '} {error.message || 'Unable to connect right now.'}
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuery(input);
            }}
            className="p-3 border-t-4 border-black bg-white flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="ASK ABOUT PROJECTS, STACK, CV..."
              disabled={isBusy}
              aria-label="Ask Mahmoud AI"
              className="flex-1 border-4 border-black px-3 py-2.5 text-xs font-bold bg-white focus:bg-neon outline-none placeholder:opacity-50"
            />
            <button
              type="submit"
              disabled={isBusy || !input.trim()}
              aria-label="Send message"
              className="bg-black text-neon border-4 border-black px-4 py-2.5 font-extrabold uppercase text-xs hover:bg-neon hover:text-black transition-colors disabled:opacity-40"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
