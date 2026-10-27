'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { PortalHeader } from '@/components/layout/portal-header';
import { PortalFooter } from '@/components/layout/portal-footer';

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
  simplifiedSummary?: string;
}

interface ChatSessionSummary {
  id: string;
  title: string;
  mode: string;
  updatedAt: string;
  _count?: { messages: number };
}

const STARTER_QUESTIONS = [
  'Explain the 4.2 ka BP methane anomaly in the Larsemann Hills IND-BH-2023-C04 core.',
  "Where is India's IndARC observatory moored, at what depth, and what sensors record continuous oceanography there?",
  'What does the Bharati Station annual aerosol synthesis measure regarding polar winds?',
  'How does firn pore close-off density affect the gas-age vs. ice-age delta (Δage) in ice cores?',
];

export default function AskAntherXhPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'TECHNICAL_RIGOR' | 'SIMPLE_PUBLIC'>('TECHNICAL_RIGOR');
  const [language, setLanguage] = useState('en');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
  const [searchHistory, setSearchHistory] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [guestToken, setGuestToken] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [scopeFilter, setScopeFilter] = useState('ALL');
  const [openSimpleExpIds, setOpenSimpleExpIds] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Initialize guest token & load sessions
  useEffect(() => {
    let token = localStorage.getItem('antherxh_guest_token');
    if (!token) {
      token = `guest_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
      localStorage.setItem('antherxh_guest_token', token);
    }
    setGuestToken(token);
    fetchSessions(token);
  }, []);

  const fetchSessions = async (token?: string) => {
    const t = token || guestToken;
    if (!t) return;
    try {
      const res = await fetch(`/api/chat/sessions?guestToken=${t}`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch (err) {
      console.warn('Failed to load sessions:', err);
    }
  };

  const loadSession = async (sId: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/chat/sessions?sessionId=${sId}`);
      if (res.ok) {
        const data = await res.json();
        setActiveSessionId(sId);
        if (data.session) {
          setMode(data.session.mode === 'SIMPLE_PUBLIC' ? 'SIMPLE_PUBLIC' : 'TECHNICAL_RIGOR');
          const loadedMsgs: ChatMessage[] = (data.session.messages || []).map((m: any) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            citations: m.citationsJson || [],
            confidenceScore: m.confidenceScore || 0.94,
            feedback: m.feedback,
            createdAt: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }));
          setMessages(loadedMsgs);
        }
      }
    } catch (err) {
      console.error('Error loading session:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewInquiry = () => {
    setActiveSessionId(null);
    setMessages([]);
    setInput('');
    textareaRef.current?.focus();
  };

  const deleteSession = async (e: React.MouseEvent, sId: string) => {
    e.stopPropagation();
    try {
      await fetch(`/api/chat/sessions?id=${sId}`, { method: 'DELETE' });
      setSessions((prev) => prev.filter((s) => s.id !== sId));
      if (activeSessionId === sId) {
        startNewInquiry();
      }
    } catch (err) {
      console.error('Delete session error:', err);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle Send
  const handleSend = async (customPrompt?: string) => {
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
          sessionId: activeSessionId,
          guestToken,
          mode,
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
      let activeSession = activeSessionId;
      let finalCitations: CitationItem[] = [];
      let finalModel = '';
      let finalConfidence = 0.94;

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

                if (parsed.sessionId && !activeSessionId) {
                  setActiveSessionId(parsed.sessionId);
                  fetchSessions();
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
              // Ignore partial JSON chunks during stream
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
      prev.map((m) =>
        m.id === messageId ? { ...m, feedback: m.feedback === feedback ? null : feedback } : m
      )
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

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchHistory.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-surface">
      <PortalHeader />

      <main className="flex-1 flex flex-col pt-20">
        <div className="flex flex-1 h-[calc(100vh-5rem)] w-full overflow-hidden bg-surface">
          {/* ========================================================= */}
          {/* LEFT SIDEBAR: RESEARCH WORKSPACES & SESSIONS (280px)      */}
          {/* ========================================================= */}
          <aside
            className={`${
              sidebarOpen ? 'w-[280px]' : 'w-0'
            } shrink-0 bg-surface-container-low border-r border-outline-variant/30 flex flex-col justify-between transition-all duration-300 select-none overflow-hidden z-20 shadow-xs`}
            id="chat-history-sidebar"
          >
            <div className="flex flex-col p-4 gap-3.5 overflow-hidden">
              {/* Header & Collapse */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-on-surface">
                  <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    hub
                  </span>
                  <span className="font-label-lg font-semibold text-label-lg tracking-tight">
                    Research Workspaces
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 rounded-lg hover:bg-surface-container text-on-surface-variant transition-colors"
                  title="Collapse sidebar"
                  aria-label="Collapse sidebar"
                >
                  <span className="material-symbols-outlined text-[18px]">dock_to_left</span>
                </button>
              </div>

              {/* New Inquiry Action Button */}
              <button
                type="button"
                onClick={startNewInquiry}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-inverse-surface text-inverse-on-surface hover:bg-on-surface transition-all shadow-sm group"
              >
                <span className="flex items-center gap-2 font-label-lg text-sm font-semibold">
                  <span className="material-symbols-outlined text-[18px] text-tertiary-fixed-dim transition-transform group-hover:rotate-90">
                    add
                  </span>
                  New Inquiry
                </span>
                <span className="font-data-tabular text-[10px] px-1.5 py-0.5 rounded bg-surface-container-highest/20 text-inverse-on-surface/80">
                  ⌘K
                </span>
              </button>

              {/* Filter Search Input */}
              <div className="relative w-full">
                <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-outline text-[16px]">
                  search
                </span>
                <input
                  type="text"
                  value={searchHistory}
                  onChange={(e) => setSearchHistory(e.target.value)}
                  placeholder="Filter inquiries..."
                  className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-xs pl-8 pr-3 py-1.5 rounded-lg border border-outline-variant/30 focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                />
              </div>

              {/* Grouped History List */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 -mr-1">
                <div className="space-y-1">
                  <div className="px-2 py-1 text-[10px] font-mono font-bold text-outline uppercase tracking-wider">
                    Recent Inquiries
                  </div>

                  {filteredSessions.length === 0 ? (
                    <div className="px-2.5 py-3 text-xs text-outline text-center">
                      No saved inquiries yet.
                    </div>
                  ) : (
                    filteredSessions.map((s) => (
                      <div
                        key={s.id}
                        onClick={() => loadSession(s.id)}
                        className={`group flex items-start justify-between gap-2 px-2.5 py-2 rounded-xl text-left cursor-pointer transition-all ${
                          activeSessionId === s.id
                            ? 'bg-surface-container-lowest shadow-xs text-on-surface border-l-2 border-primary'
                            : 'hover:bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-label-md text-xs font-medium text-on-surface truncate group-hover:text-primary">
                            {s.title}
                          </p>
                          <span className="font-data-tabular text-[10px] text-outline block">
                            {new Date(s.updatedAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => deleteSession(e, s.id)}
                          className="opacity-0 group-hover:opacity-100 text-outline hover:text-error p-1 rounded transition-opacity"
                          title="Delete session"
                        >
                          <span className="material-symbols-outlined text-[14px]">delete</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Bottom System Telemetry Card */}
            <div className="p-3.5 bg-surface-container border-t border-outline-variant/30 space-y-2">
              <div className="p-2.5 rounded-xl bg-surface-container-lowest/80 shadow-xs space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-on-surface">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container animate-pulse" />
                    Gemini Polar Core
                  </span>
                  <span className="font-data-tabular text-[10px] text-tertiary font-bold px-1.5 py-0.2 rounded bg-tertiary/10">
                    SCAR-Aligned Demo
                  </span>
                </div>
                <p className="font-data-tabular text-[11px] text-secondary leading-tight">
                  128k Context • Hybrid Vector RAG
                </p>
              </div>
              <div className="flex items-center justify-between px-1 text-[10px] text-on-surface-variant">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-primary text-[13px]">shield_with_heart</span>
                  Treaty Art. III (Demo)
                </span>
                <span className="text-tertiary font-semibold uppercase">FAIR Principles</span>
              </div>
            </div>
          </aside>

          {/* ========================================================= */}
          {/* MAIN CHAT WORKSPACE AREA                                  */}
          {/* ========================================================= */}
          <section className="flex-1 flex flex-col h-full min-w-0 relative bg-surface">
            {/* Top Scientific Control Bar */}
            <header className="h-14 px-6 bg-surface-container-lowest border-b border-outline-variant/30 flex items-center justify-between shrink-0 shadow-xs z-10">
              {/* Left: Model RAG Status & Sidebar Re-open */}
              <div className="flex items-center gap-3 min-w-0">
                {!sidebarOpen && (
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant transition-colors"
                    title="Open Workspaces Sidebar"
                  >
                    <span className="material-symbols-outlined text-[20px]">dock_to_right</span>
                  </button>
                )}
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container/60 text-on-secondary-fixed">
                  <span className="material-symbols-outlined text-primary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    dataset
                  </span>
                  <span className="font-label-sm uppercase tracking-wider text-xs font-bold hidden sm:inline">
                    AntherXH Scientific Assistant
                  </span>
                  <span className="font-data-tabular text-[11px] font-medium text-secondary">
                    • RAG-Connected to 27 Curated Repository Chunks
                  </span>
                </div>
              </div>

              {/* Right Controls: Mode Toggle, Language, Clear */}
              <div className="flex items-center gap-2.5">
                {/* Explanation Mode Switch */}
                <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-container-low text-xs">
                  <button
                    type="button"
                    onClick={() => setMode('TECHNICAL_RIGOR')}
                    className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1 transition-all ${
                      mode === 'TECHNICAL_RIGOR'
                        ? 'bg-surface-container-lowest text-primary shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">science</span>
                    <span className="hidden sm:inline">Technical Rigor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('SIMPLE_PUBLIC')}
                    className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1 transition-all ${
                      mode === 'SIMPLE_PUBLIC'
                        ? 'bg-surface-container-lowest text-tertiary shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">school</span>
                    <span className="hidden sm:inline">Simple / Public</span>
                  </button>
                </div>

                {/* Clear Active Session */}
                <button
                  type="button"
                  onClick={startNewInquiry}
                  className="p-2 rounded-lg text-on-surface-variant hover:bg-error-container hover:text-error transition-colors flex items-center"
                  title="Clear Active Session"
                >
                  <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
                </button>
              </div>
            </header>

            {/* Scrollable Conversation Thread */}
            <div className="flex-1 overflow-y-auto px-4 md:px-12 py-6 space-y-6" id="chat-messages">
              {/* Welcome Hero Banner (when empty) */}
              {messages.length === 0 && (
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-surface-container to-surface-container-low p-6 md:p-8 shadow-xs border border-outline-variant/30 space-y-6">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-xs">
                          <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                            ac_unit
                          </span>
                        </span>
                        <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
                          NCPOR Polar Intelligence System
                        </span>
                      </div>
                      <h1 className="font-headline-md text-2xl md:text-3xl text-on-surface font-serif font-bold">
                        Ask AntherXH Polar Intelligence
                      </h1>
                      <p className="font-body-md text-sm md:text-base text-secondary leading-relaxed">
                        Query four decades of Indian and international cryospheric datasets, ice core stratigraphy, telemetry feeds, and published monographs from Antarctica, the Arctic, and the Himalayas.
                      </p>
                    </div>

                    {/* Polar Data Lake Gauge Card */}
                    <div className="shrink-0 p-4 rounded-xl bg-surface-container-lowest/90 backdrop-blur shadow-sm space-y-2 border border-outline-variant/30 min-w-[200px]">
                      <div className="flex items-center justify-between gap-4 text-xs font-mono text-outline">
                        <span>POLAR DATA LAKE</span>
                        <span className="font-data-tabular text-tertiary font-bold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />
                          ONLINE
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-headline-sm text-2xl font-data-tabular text-on-surface font-bold">
                          27 Chunks
                        </span>
                        <span className="text-xs text-secondary">Curated Records (Demo)</span>
                      </div>
                      <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                        <div className="w-full h-full bg-primary-container rounded-full" />
                      </div>
                      <span className="font-data-tabular text-[10px] text-outline block">
                        IndARC • Bharati • Maitri • Larsemann
                      </span>
                    </div>
                  </div>

                  {/* Suggested Polar Inquiries Starter Grid */}
                  <div className="pt-4 border-t border-outline-variant/30 space-y-2.5">
                    <span className="font-mono text-xs text-outline uppercase tracking-wider block font-semibold">
                      Suggested Polar Inquiries
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {STARTER_QUESTIONS.map((q, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSend(q)}
                          className="text-left p-3 rounded-xl bg-surface-container-lowest hover:bg-surface-bright text-on-surface text-xs md:text-sm font-sans shadow-xs hover:shadow-sm border border-outline-variant/30 transition-all flex items-center justify-between group"
                        >
                          <span className="truncate pr-2 font-medium">{q}</span>
                          <span className="material-symbols-outlined text-outline group-hover:text-primary text-[18px] shrink-0 transition-transform group-hover:translate-x-0.5">
                            arrow_forward
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Message Turns */}
              {messages.map((msg) => (
                <div key={msg.id} className="space-y-4">
                  {msg.role === 'USER' ? (
                    /* User Turn */
                    <div className="flex items-start justify-end gap-3">
                      <div className="max-w-2xl bg-secondary-container text-on-secondary-fixed p-4 rounded-2xl rounded-tr-xs shadow-xs space-y-1">
                        <div className="flex items-center justify-between gap-4 text-xs font-semibold text-on-secondary-fixed/70 mb-1">
                          <span>Researcher Query</span>
                          <span className="font-data-tabular text-[11px]">{msg.createdAt}</span>
                        </div>
                        <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-on-secondary shrink-0 shadow-xs">
                        <span className="material-symbols-outlined text-[18px]">person</span>
                      </div>
                    </div>
                  ) : (
                    /* Assistant Turn */
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm">
                        <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                          auto_awesome
                        </span>
                      </div>
                      <div className="flex-1 max-w-4xl space-y-3">
                        {/* Header metadata */}
                        <div className="flex items-center gap-2 text-xs font-mono text-outline">
                          <span className="text-on-surface font-semibold">AntherXH Polar AI</span>
                          <span>•</span>
                          <span className="text-primary font-medium">{msg.model || 'Gemini Polar Cascade'}</span>
                          {msg.confidenceScore &&
                            !msg.content.toLowerCase().includes("don't have that in the archive") &&
                            !msg.content.toLowerCase().includes('not in the archive') && (
                            <>
                              <span>•</span>
                              <span className="text-tertiary font-medium">
                                Confidence: {Math.round(msg.confidenceScore * 100)}% (AI-estimated)
                              </span>
                            </>
                          )}
                        </div>

                        {/* Synthesis Response Card */}
                        <div className="bg-surface-container-lowest p-5 md:p-6 rounded-2xl border border-outline-variant/30 shadow-xs space-y-4 text-on-surface">
                          {/* Markdown formatted response */}
                          <div className="text-sm md:text-base leading-relaxed whitespace-pre-wrap font-sans text-on-surface">
                            {msg.content || (
                              <span className="inline-flex items-center gap-2 text-secondary">
                                <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                                Retrieving verified polar chunks and synthesizing response...
                              </span>
                            )}
                          </div>

                          {/* "In Simpler Terms" Accordion (For technical answers) */}
                          {mode === 'TECHNICAL_RIGOR' && msg.content && (
                            <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenSimpleExpIds((prev) => ({
                                    ...prev,
                                    [msg.id]: !prev[msg.id],
                                  }))
                                }
                                className="w-full p-3 flex items-center justify-between text-left hover:bg-surface-container transition-colors"
                              >
                                <div className="flex items-center gap-2 text-xs md:text-sm font-semibold text-on-surface">
                                  <span className="material-symbols-outlined text-tertiary text-[18px]">
                                    school
                                  </span>
                                  <span>In Simpler Terms (Educator Summary)</span>
                                </div>
                                <span className="text-xs text-primary font-medium flex items-center gap-0.5">
                                  {openSimpleExpIds[msg.id] ? 'Hide' : 'Explain Simply'}
                                  <span className="material-symbols-outlined text-[16px]">
                                    {openSimpleExpIds[msg.id] ? 'expand_less' : 'expand_more'}
                                  </span>
                                </span>
                              </button>
                              {openSimpleExpIds[msg.id] && (
                                <div className="p-3.5 pt-0 text-xs md:text-sm text-secondary leading-relaxed border-t border-outline-variant/20">
                                  This scientific record reflects natural climate cycles captured in ice and snow layers. When snow settles and packs under heavy pressure, it locks in ancient atmospheric bubbles. By analyzing the oxygen and hydrogen isotopic ratios alongside methane traces, scientists trace historical climate swings without guessing.
                                </div>
                              )}
                            </div>
                          )}

                          {/* Clickable Source Citation Chips */}
                          {msg.citations && msg.citations.length > 0 && (
                            <div className="pt-2 border-t border-outline-variant/20 space-y-2">
                              <span className="text-[11px] font-mono text-outline uppercase tracking-wider block font-semibold">
                                Referenced NCPOR Datasets &amp; Monographs
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {msg.citations.map((cite, cIdx) => (
                                  <Link
                                    key={cIdx}
                                    href={`/repository/${cite.slug}`}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-mono font-medium border border-outline-variant/20 transition-colors group"
                                  >
                                    <span className="material-symbols-outlined text-primary text-[15px]">
                                      dataset
                                    </span>
                                    <span className="truncate max-w-[240px]">{cite.title}</span>
                                    <span className="material-symbols-outlined text-outline group-hover:text-primary text-[13px]">
                                      north_east
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Response Action Toolbar */}
                          {msg.content && (
                            <div className="flex flex-wrap items-center justify-between pt-2 border-t border-outline-variant/20 gap-2">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleFeedback(msg.id, 'UP')}
                                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                    msg.feedback === 'UP'
                                      ? 'bg-primary text-on-primary'
                                      : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                                  }`}
                                  title="Accurate and helpful"
                                >
                                  <span
                                    className="material-symbols-outlined text-[15px]"
                                    style={{
                                      fontVariationSettings: msg.feedback === 'UP' ? "'FILL' 1" : "'FILL' 0",
                                    }}
                                  >
                                    thumb_up
                                  </span>
                                  <span>Helpful</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFeedback(msg.id, 'DOWN')}
                                  className={`p-1.5 rounded-lg text-xs transition-colors ${
                                    msg.feedback === 'DOWN'
                                      ? 'bg-error text-on-error'
                                      : 'text-outline hover:text-on-surface hover:bg-surface-container'
                                  }`}
                                  title="Inaccurate or incomplete"
                                >
                                  <span
                                    className="material-symbols-outlined text-[15px]"
                                    style={{
                                      fontVariationSettings: msg.feedback === 'DOWN' ? "'FILL' 1" : "'FILL' 0",
                                    }}
                                  >
                                    thumb_down
                                  </span>
                                </button>
                                <div className="h-4 w-px bg-outline-variant/40 mx-1" />
                                <button
                                  type="button"
                                  onClick={() => handleCopy(msg.id, msg.content)}
                                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-secondary hover:text-on-surface hover:bg-surface-container text-xs transition-colors"
                                  title="Copy response text"
                                >
                                  <span className="material-symbols-outlined text-[15px]">
                                    {copiedId === msg.id ? 'check' : 'content_copy'}
                                  </span>
                                  <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                                </button>
                              </div>

                              <span className="text-[10px] font-mono text-outline">
                                Demo ID / not a registered DOI
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Bottom Floating Prompt Console */}
            <footer className="p-4 md:p-6 bg-gradient-to-t from-surface via-surface/95 to-transparent shrink-0">
              <div className="max-w-4xl mx-auto space-y-2">
                {/* Large Input Capsule */}
                <div className="p-2.5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-md space-y-2 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                  {/* Dynamic Input Area */}
                  <div className="px-2 pt-1">
                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      rows={2}
                      disabled={isLoading}
                      maxLength={1000}
                      placeholder="Ask anything across NCPOR cryosphere archives, monographs, or station logs... (e.g. 'Plot δD vs δ18O for Maitri firn')"
                      className="w-full bg-transparent resize-none text-sm md:text-base text-on-surface placeholder:text-outline focus:outline-none leading-relaxed"
                    />
                  </div>

                  {/* Toolbar inside Capsule */}
                  <div className="flex items-center justify-between px-1.5 pt-1 border-t border-outline-variant/20">
                    <div className="flex items-center gap-1.5">
                      {/* Attachment Button */}
                      <button
                        type="button"
                        className="p-1.5 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors flex items-center"
                        title="Attach NetCDF, CSV, or Specimen ID"
                      >
                        <span className="material-symbols-outlined text-[19px]">attach_file</span>
                      </button>

                      {/* Corpus Scope Selector */}
                      <div className="relative">
                        <select
                          value={scopeFilter}
                          onChange={(e) => setScopeFilter(e.target.value)}
                          aria-label="Select Dataset Filter Scope"
                          className="appearance-none bg-surface-container-low text-on-surface text-xs font-mono pl-2.5 pr-7 py-1.5 rounded-lg focus:outline-none hover:bg-surface-container cursor-pointer transition-colors border border-outline-variant/30"
                        >
                          <option value="ALL">All Repositories (27 Chunks)</option>
                          <option value="ICE_CORES">Ice Cores Only (Larsemann, Schirmacher)</option>
                          <option value="OCEANOGRAPHY">Ocean Moorings (IndARC, CTD)</option>
                          <option value="METEOROLOGY">Atmospheric Sensors (Bharati AWS)</option>
                        </select>
                        <span className="material-symbols-outlined absolute right-1.5 top-1.5 text-outline pointer-events-none text-[16px]">
                          expand_more
                        </span>
                      </div>
                    </div>

                    {/* Submit Button & Character Counter */}
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-outline">
                        {input.length} / 1000
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSend()}
                        disabled={isLoading || !input.trim()}
                        className="px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-on-primary-container disabled:opacity-40 font-semibold text-xs md:text-sm flex items-center gap-1.5 transition-all shadow-xs group"
                      >
                        <span>Inquire</span>
                        <span className="material-symbols-outlined text-[17px] transition-transform group-hover:translate-x-0.5">
                          keyboard_return
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Institutional Governance Footnote */}
                <div className="flex items-center justify-between px-2 text-[11px] text-outline font-data-tabular">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px] text-tertiary">check_circle</span>
                    Archival boundary: answers grounded in repository knowledge chunks. Demo IDs are marked as Demo ID / simulated DOI.
                  </span>
                  <span className="hidden sm:inline font-mono">NCPOR Node #09</span>
                </div>
              </div>
            </footer>
          </section>
        </div>
      </main>

      <PortalFooter />
    </div>
  );
}
