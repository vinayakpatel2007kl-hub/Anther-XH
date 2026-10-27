'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface CitationItem {
  title: string;
  slug: string;
  doi: string;
  category: string;
  region: string;
  similarity: number;
}

interface ChatMessage {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  citations?: CitationItem[];
  confidenceScore?: number;
  model?: string;
  feedback?: 'UP' | 'DOWN' | null;
  createdAt?: string;
}

export function FloatingChatWidget() {
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'TECHNICAL_RIGOR' | 'SIMPLE_PUBLIC'>('SIMPLE_PUBLIC');
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [guestToken, setGuestToken] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize guest token
  useEffect(() => {
    let token = localStorage.getItem('antherxh_guest_token');
    if (!token) {
      token = `guest_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
      localStorage.setItem('antherxh_guest_token', token);
    }
    setGuestToken(token);
  }, []);

  // Determine page context for grounding pill
  const isRepositoryDetailPage = pathname.startsWith('/repository/') && pathname !== '/repository';
  const pageSlug = isRepositoryDetailPage ? pathname.replace('/repository/', '').split('/')[0] : undefined;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [isOpen, messages]);

  // Handle send message
  const handleSend = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const query = (customPrompt || input).trim();
    if (!query || isLoading) return;

    const userMsgId = `user_${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'USER',
      content: query,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const assistantMsgId = `asst_${Date.now()}`;
    const initialAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'ASSISTANT',
      content: '',
      citations: [],
      confidenceScore: 0.94,
    };

    setMessages((prev) => [...prev, initialAssistantMsg]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          sessionId,
          guestToken,
          mode,
          resourceSlug: pageSlug,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to connect to polar RAG server');
      }

      if (!response.body) {
        throw new Error('No streaming response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamedContent = '';
      let activeSession = sessionId;
      let finalCitations: CitationItem[] = [];
      let finalModel = '';
      let finalConfidence = 0.94;
      let isFallbackMode = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const parsed = JSON.parse(line.replace('data: ', ''));

              if (parsed.type === 'token') {
                streamedContent += parsed.text;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMsgId ? { ...msg, content: streamedContent } : msg
                  )
                );
              } else if (parsed.type === 'done') {
                activeSession = parsed.sessionId;
                finalCitations = parsed.citations || [];
                finalModel = parsed.model || '';
                finalConfidence = parsed.confidenceScore || 0.94;
                isFallbackMode = parsed.isFallback || false;

                if (parsed.sessionId && !sessionId) {
                  setSessionId(parsed.sessionId);
                }

                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMsgId
                      ? {
                          ...msg,
                          id: parsed.messageId || assistantMsgId,
                          content: streamedContent,
                          citations: finalCitations,
                          model: finalModel,
                          confidenceScore: finalConfidence,
                        }
                      : msg
                  )
                );
              } else if (parsed.type === 'error') {
                throw new Error(parsed.error);
              }
            } catch (pErr) {
              // Ignore partial JSON parse warnings during streaming
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMsgId
            ? {
                ...msg,
                content: `⚠️ ${err.message || 'Unable to connect to polar knowledge lake. Please check your network and retry.'}`,
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = async (messageId: string, feedback: 'UP' | 'DOWN') => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, feedback: m.feedback === feedback ? null : feedback } : m))
    );

    try {
      await fetch('/api/chat/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId, feedback }),
      });
    } catch (err) {
      console.error('Feedback record error:', err);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (pathname === '/ask-antherxh' || pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      {/* Minimized Launcher Pill Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-8 z-50 px-4 py-3 rounded-full bg-primary text-on-primary shadow-xl hover:bg-on-primary-container transition-all flex items-center gap-2 font-label-lg text-label-lg group border border-white/20 hover:scale-105"
          aria-label="Open Ask AntherXH AI Assistant"
        >
          <span className="material-symbols-outlined text-[20px] text-tertiary-fixed-dim animate-pulse">
            auto_awesome
          </span>
          <span className="font-semibold tracking-wide">Ask AntherXH AI</span>
          <span className="w-2 h-2 rounded-full bg-tertiary-fixed animate-ping"></span>
        </button>
      )}

      {/* Expanded Floating Chat Card */}
      {isOpen && (
        <aside
          className="fixed bottom-6 right-6 z-50 w-[420px] max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-4rem)] bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/40 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200"
          aria-label="Ask AntherXH AI Assistant"
        >
          {/* Top Widget Header Bar */}
          <header className="p-3 bg-[#081d30] text-inverse-on-surface flex items-center justify-between shrink-0 shadow-xs">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-headline-sm text-xs font-serif font-bold text-white tracking-tight truncate">
                    Ask AntherXH AI
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-tertiary text-on-tertiary font-bold uppercase font-mono">
                    Polar RAG
                  </span>
                </div>
              </div>
            </div>

            {/* Header Controls: Mode, Fullscreen, Close */}
            <div className="flex items-center gap-1">
              {/* Mode Toggle */}
              <div className="flex items-center bg-black/40 p-0.5 rounded-lg text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setMode('TECHNICAL_RIGOR')}
                  className={`px-1.5 py-0.5 rounded transition-colors ${
                    mode === 'TECHNICAL_RIGOR'
                      ? 'bg-primary text-white font-bold'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                  title="Technical Rigor (Detailed scientific & isotopic analysis)"
                >
                  Tech
                </button>
                <button
                  type="button"
                  onClick={() => setMode('SIMPLE_PUBLIC')}
                  className={`px-1.5 py-0.5 rounded transition-colors ${
                    mode === 'SIMPLE_PUBLIC'
                      ? 'bg-tertiary text-white font-bold'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                  title="Simple Explanation (Accessible language)"
                >
                  Simple
                </button>
              </div>

              {/* Link to Full Page */}
              <Link
                href="/ask-antherxh"
                className="p-1 rounded text-neutral-400 hover:text-white transition-colors"
                title="Expand to Full Page Research Assistant"
              >
                <span className="material-symbols-outlined text-[18px]">open_in_full</span>
              </Link>

              {/* Minimize */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded text-neutral-400 hover:text-white transition-colors"
                aria-label="Minimize Chat Widget"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </header>

          {/* Active Grounding Pill / Context Awareness */}
          <div className="px-3 py-1.5 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between text-[11px] text-on-surface-variant font-data-tabular">
            <div className="flex items-center gap-1.5 truncate">
              <span className="material-symbols-outlined text-[13px] text-primary">pin_drop</span>
              <span className="truncate">
                {isRepositoryDetailPage ? (
                  <>Context: <strong>{pageSlug}</strong></>
                ) : (
                  <>Grounding: <strong>Polar Knowledge Lake (27 Chunks)</strong></>
                )}
              </span>
            </div>
            <span className="text-tertiary font-bold uppercase text-[9px] px-1 rounded bg-tertiary/10">
              Grounded
            </span>
          </div>

          {/* Conversation Stream Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-surface/50 text-xs font-sans leading-relaxed">
            {/* Timestamp & System Divider */}
            <div className="flex items-center justify-center my-0.5">
              <span className="px-2 py-0.5 rounded bg-surface-container text-outline text-[10px] font-mono uppercase tracking-wider">
                Live RAG • Strict Archival Grounding
              </span>
            </div>

            {/* Welcome Bubble if no messages */}
            {messages.length === 0 && (
              <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 space-y-2 text-on-surface">
                <div className="flex items-center gap-1.5 text-primary font-bold text-xs">
                  <span className="material-symbols-outlined text-[15px]">school</span>
                  <span>Namaste! Ask AntherXH</span>
                </div>
                <p className="text-secondary text-[11px] leading-relaxed">
                  I synthesize grounded answers directly from curated polar science datasets, ice core stratigraphy, and expedition logs.
                </p>
                <div className="text-[10px] text-outline font-data-tabular border-t border-outline-variant/20 pt-1.5 flex items-center justify-between">
                  <span>Language auto-detect: English / हिंदी</span>
                  <span className="text-tertiary font-semibold">Strict Sources</span>
                </div>
              </div>
            )}

            {/* Message Stream */}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'USER' ? 'items-end self-end max-w-[85%]' : 'items-start self-start max-w-[95%]'
                } gap-1`}
              >
                {msg.role === 'USER' ? (
                  <div className="p-3 rounded-2xl rounded-tr-xs bg-primary text-on-primary font-body-sm shadow-xs leading-relaxed">
                    {msg.content}
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl rounded-tl-xs bg-surface-container-lowest border border-outline-variant/30 text-on-surface shadow-xs space-y-2 w-full">
                    {/* Model & AI-estimated Tag */}
                    <div className="flex items-center justify-between text-[10px] text-outline border-b border-outline-variant/20 pb-1">
                      <span className="font-semibold text-primary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[12px]">auto_awesome</span>
                        {msg.model || 'Gemini Polar'}
                      </span>
                      {msg.confidenceScore &&
                        !msg.content.toLowerCase().includes("don't have that in the archive") &&
                        !msg.content.toLowerCase().includes('not in the archive') && (
                        <span className="font-mono text-tertiary">
                          Confidence: {Math.round(msg.confidenceScore * 100)}% (AI-estimated)
                        </span>
                      )}
                    </div>

                    {/* Answer Text */}
                    <div className="text-[12px] leading-relaxed whitespace-pre-wrap">
                      {msg.content || (
                        <span className="inline-flex items-center gap-1.5 text-secondary">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                          Querying polar records...
                        </span>
                      )}
                    </div>

                    {/* Clickable Source Citation Chips */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="pt-1.5 border-t border-outline-variant/20 space-y-1">
                        <span className="text-[10px] font-mono text-outline block uppercase tracking-wider">
                          Referenced Sources:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {msg.citations.map((cite, cIdx) => (
                            <Link
                              key={cIdx}
                              href={`/repository/${cite.slug}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container hover:bg-surface-container-high text-primary text-[10px] font-mono font-semibold transition-colors group"
                              title={`${cite.title} (Click to open repository record)`}
                            >
                              <span className="material-symbols-outlined text-[11px]">dataset</span>
                              <span className="truncate max-w-[150px]">{cite.title}</span>
                              <span className="material-symbols-outlined text-[10px] text-outline group-hover:text-primary">
                                north_east
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Feedback & Actions Toolbar */}
                    {msg.content && (
                      <div className="flex items-center justify-between pt-1 border-t border-outline-variant/20 text-[11px] text-outline">
                        <span className="text-[9px] font-mono">Demo ID / not a registered DOI</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleFeedback(msg.id, 'UP')}
                            className={`p-1 rounded hover:bg-surface-container transition-colors ${
                              msg.feedback === 'UP' ? 'text-tertiary font-bold' : 'text-outline hover:text-on-surface'
                            }`}
                            title="Helpful scientific response"
                          >
                            <span
                              className="material-symbols-outlined text-[14px]"
                              style={{ fontVariationSettings: msg.feedback === 'UP' ? "'FILL' 1" : "'FILL' 0" }}
                            >
                              thumb_up
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFeedback(msg.id, 'DOWN')}
                            className={`p-1 rounded hover:bg-surface-container transition-colors ${
                              msg.feedback === 'DOWN' ? 'text-error font-bold' : 'text-outline hover:text-on-surface'
                            }`}
                            title="Not helpful or inaccurate"
                          >
                            <span
                              className="material-symbols-outlined text-[14px]"
                              style={{ fontVariationSettings: msg.feedback === 'DOWN' ? "'FILL' 1" : "'FILL' 0" }}
                            >
                              thumb_down
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="p-1 rounded text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
                            title="Copy text"
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              {copiedId === msg.id ? 'check' : 'content_copy'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Contextual Suggestion Quick Pills */}
          <div className="px-3 py-1.5 bg-surface-container-low border-t border-outline-variant/30 flex items-center gap-1.5 overflow-x-auto shrink-0 no-scrollbar">
            <button
              type="button"
              onClick={() => handleSend(undefined, 'What is the calibrated age and methane level at 74.2m in the Larsemann Hills core?')}
              className="whitespace-nowrap px-2.5 py-1 rounded-full bg-surface-container-lowest hover:bg-secondary-container hover:text-on-secondary-fixed text-on-surface text-[10px] font-medium transition-colors border border-outline-variant/30"
            >
              Larsemann Hills 74.2m
            </button>
            <button
              type="button"
              onClick={() => handleSend(undefined, 'Where is India’s IndARC observatory moored and at what depth?')}
              className="whitespace-nowrap px-2.5 py-1 rounded-full bg-surface-container-lowest hover:bg-secondary-container hover:text-on-secondary-fixed text-on-surface text-[10px] font-medium transition-colors border border-outline-variant/30"
            >
              IndARC Mooring Depth
            </button>
            <button
              type="button"
              onClick={() => handleSend(undefined, 'भारती स्टेशन पर मौसम और वायुमंडलीय कणों का मापन कैसे होता है?')}
              className="whitespace-nowrap px-2.5 py-1 rounded-full bg-surface-container-lowest hover:bg-secondary-container hover:text-on-secondary-fixed text-on-surface text-[10px] font-medium transition-colors border border-outline-variant/30"
            >
              भारती स्टेशन (हिंदी)
            </button>
          </div>

          {/* Chat Interactive Input Box */}
          <div className="p-2.5 bg-surface-container-lowest border-t border-outline-variant/30 shrink-0">
            <form onSubmit={handleSend} className="flex items-center gap-1.5 bg-surface-container-low rounded-xl px-2.5 py-1.5 border border-outline-variant/30 focus-within:border-primary">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about NCPOR cryosphere archives..."
                className="flex-1 bg-transparent text-xs text-on-surface placeholder:text-outline focus:outline-none py-1"
                disabled={isLoading}
                maxLength={1000}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="w-7 h-7 rounded-lg bg-primary text-on-primary hover:bg-on-primary-container disabled:opacity-40 transition-colors flex items-center justify-center shrink-0 shadow-xs"
                aria-label="Send Inquiry"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
              </button>
            </form>
            <div className="flex items-center justify-between px-1.5 pt-1 text-[9px] text-outline font-data-tabular">
              <span>Strict source boundary: answers ONLY from archive</span>
              <span>{input.length}/1000</span>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
