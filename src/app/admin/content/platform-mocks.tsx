'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ContentPlatform } from '@prisma/client';
import { PLATFORM_LIMITS } from '@/lib/content-engine/types';

interface PlatformMockProps {
  platform: ContentPlatform;
  title: string;
  content: string;
  thread?: string[];
  hashtags?: string[];
  excerpt?: string;
  authorName?: string;
  sourceTitle?: string;
  dateStr?: string;
}

export function PlatformMockPreview({
  platform,
  title,
  content,
  thread = [],
  hashtags = [],
  excerpt,
  authorName = 'National Centre for Polar and Ocean Research',
  sourceTitle = 'Larsemann Hills Cryospheric Study',
  dateStr = 'Just now',
}: PlatformMockProps) {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Extract main tweet and thread tweets
  const parts = content.split(/\n\s*---\s*THREAD\s*---\s*\n/);
  const mainTweet = parts[0]?.trim() || content.trim();
  const threadItems =
    thread.length > 0
      ? thread
      : parts.length > 1
      ? parts[1].split(/\n\n+/).map((t) => t.trim()).filter(Boolean)
      : [];

  const charLimit = PLATFORM_LIMITS[platform];
  const mainCharCount = mainTweet.length;
  const isMainOverLimit = charLimit ? mainCharCount > charLimit : false;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Reusable demo disclaimer banner
  const DemoDisclaimerBanner = () => (
    <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-300 text-[11px] font-medium">
      <span className="flex items-center gap-1.5">
        <span className="material-symbols-outlined text-[14px]">science</span>
        Sample content for demonstration
      </span>
      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 uppercase tracking-wider font-semibold">
        Demo account
      </span>
    </div>
  );

  // =========================================================================
  // 1. X / TWITTER MOCK
  // =========================================================================
  if (platform === ContentPlatform.TWITTER) {
    return (
      <div className="flex flex-col gap-3 max-w-xl mx-auto w-full">
        <DemoDisclaimerBanner />

        {/* Mock Window Header */}
        <div className="flex items-center justify-between text-xs text-secondary font-mono px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500/80" />
            <span className="font-bold text-sky-400">X / Twitter Live Canvas</span>
            <span className="text-[10px] text-outline font-sans">(Demo account)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={isMainOverLimit ? 'text-error font-bold' : 'text-neutral-400'}>
              Main: {mainCharCount} / {charLimit} chars
            </span>
            <button
              onClick={handleCopy}
              className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface text-[11px] font-sans font-semibold transition-colors"
            >
              {copied ? '✓ Copied' : 'Copy Post'}
            </button>
          </div>
        </div>

        {/* Tweet Card */}
        <div className="bg-black text-white p-4 rounded-2xl border border-neutral-800 shadow-xl font-sans">
          {/* Tweet Author Row - Demo account, NO verified badge, NO real handle */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-600 to-cyan-400 flex items-center justify-center font-bold text-sm shrink-0">
              NC
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1 text-sm">
                <span className="font-bold text-neutral-100 truncate">NCPOR Polar Science</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-400 border border-neutral-700">
                  Demo account
                </span>
                <span className="text-neutral-500 text-xs">@ncpor_polar_demo · {dateStr}</span>
              </div>

              {/* Main Tweet Body */}
              <p className="mt-2 text-sm text-neutral-100 whitespace-pre-wrap leading-relaxed">
                {mainTweet}
              </p>

              {/* Thread Indicator & Separate Thread Tweet Character Counters */}
              {threadItems.length > 0 && (
                <div className="mt-3 pt-3 border-t border-neutral-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs text-sky-400 font-semibold mb-2">
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">forum</span>
                      Thread ({threadItems.length} follow-up tweets)
                    </span>
                    <span className="text-[11px] text-neutral-400 font-mono">
                      Separate character counters
                    </span>
                  </div>
                  <div className="space-y-3 pl-3 border-l-2 border-neutral-800">
                    {threadItems.map((tweet, idx) => {
                      const tCount = tweet.length;
                      const tOver = tCount > 280;
                      return (
                        <div key={idx} className="text-xs text-neutral-300 py-1 space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className="text-sky-400 font-bold">{idx + 2}/ Follow-up</span>
                            <span className={tOver ? 'text-error font-bold' : 'text-neutral-400'}>
                              {tCount} / 280 chars
                            </span>
                          </div>
                          <p className="text-neutral-200 leading-relaxed">{tweet}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tweet Action Icons */}
              <div className="flex items-center justify-between text-neutral-500 mt-4 pt-2 border-t border-neutral-900 text-xs">
                <button className="flex items-center gap-1 hover:text-sky-400 transition-colors">
                  <span className="material-symbols-outlined text-[18px]">chat_bubble_outline</span>
                  <span>14</span>
                </button>
                <button className="flex items-center gap-1 hover:text-emerald-400 transition-colors">
                  <span className="material-symbols-outlined text-[18px]">repeat</span>
                  <span>42</span>
                </button>
                <button
                  onClick={() => setLiked(!liked)}
                  className={`flex items-center gap-1 transition-colors ${
                    liked ? 'text-pink-500' : 'hover:text-pink-500'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {liked ? 'favorite' : 'favorite_border'}
                  </span>
                  <span>{liked ? 183 : 182}</span>
                </button>
                <button className="flex items-center gap-1 hover:text-sky-400 transition-colors">
                  <span className="material-symbols-outlined text-[18px]">analytics</span>
                  <span>2.4K</span>
                </button>
                <button className="flex items-center gap-1 hover:text-sky-400 transition-colors">
                  <span className="material-symbols-outlined text-[18px]">bookmark_border</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. INSTAGRAM MOCK
  // =========================================================================
  if (platform === ContentPlatform.INSTAGRAM) {
    return (
      <div className="flex flex-col gap-3 max-w-md mx-auto w-full">
        <DemoDisclaimerBanner />

        {/* Mock Window Header */}
        <div className="flex items-center justify-between text-xs text-secondary font-mono px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-pink-500/80" />
            <span className="font-bold text-pink-500">Instagram Post Preview</span>
            <span className="text-[10px] text-outline font-sans">(Demo account)</span>
          </div>
          <button
            onClick={handleCopy}
            className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface text-[11px] font-sans font-semibold transition-colors"
          >
            {copied ? '✓ Copied' : 'Copy Caption'}
          </button>
        </div>

        {/* Instagram Post Box */}
        <div className="bg-white text-neutral-900 rounded-2xl border border-neutral-200 overflow-hidden shadow-lg font-sans">
          {/* IG Header - Demo account, no real handle */}
          <div className="p-3 flex items-center justify-between border-b border-neutral-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full p-[2px] bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-[10px] text-primary">
                  NC
                </div>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-xs text-neutral-900">ncpor_polar_demo</span>
                  <span className="text-[9px] font-mono px-1 rounded bg-neutral-100 text-neutral-600 border border-neutral-200">
                    Demo account
                  </span>
                </div>
                <span className="text-[10px] text-neutral-500">Bharati Research Station, Antarctica</span>
              </div>
            </div>
            <span className="material-symbols-outlined text-neutral-500 text-[18px]">more_horiz</span>
          </div>

          {/* IG Media Photo Simulation */}
          <div className="relative aspect-square bg-[#0b1f33] overflow-hidden group">
            <Image
              src="/images/glaciologist-fieldwork.jpg"
              alt="Polar Fieldwork Expedition"
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
              <div className="text-white text-xs">
                <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] uppercase font-bold tracking-wider">
                  NCPOR Polar Science (Demo)
                </span>
              </div>
            </div>
          </div>

          {/* IG Action Icons */}
          <div className="p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3 text-neutral-800">
                <button
                  onClick={() => setLiked(!liked)}
                  className={liked ? 'text-red-500' : 'hover:text-neutral-500'}
                >
                  <span className="material-symbols-outlined text-[24px]">
                    {liked ? 'favorite' : 'favorite_border'}
                  </span>
                </button>
                <button className="hover:text-neutral-500">
                  <span className="material-symbols-outlined text-[24px]">chat_bubble_outline</span>
                </button>
                <button className="hover:text-neutral-500">
                  <span className="material-symbols-outlined text-[24px]">send</span>
                </button>
              </div>
              <button className="hover:text-neutral-500">
                <span className="material-symbols-outlined text-[24px]">bookmark_border</span>
              </button>
            </div>

            <div className="text-xs font-bold text-neutral-900 mb-1">
              {liked ? '483 likes' : '482 likes'}
            </div>

            <div className="text-xs text-neutral-800 leading-relaxed">
              <span className="font-bold text-neutral-900 mr-1.5">ncpor_polar_demo</span>
              <span className={expanded ? '' : 'line-clamp-3'}>{mainTweet}</span>
              {mainTweet.length > 140 && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="text-neutral-500 text-[11px] font-semibold ml-1 block mt-0.5 hover:underline"
                >
                  {expanded ? 'less' : 'more'}
                </button>
              )}
            </div>

            {hashtags.length > 0 && (
              <div className="mt-2 text-xs text-sky-700 font-medium flex flex-wrap gap-1">
                {hashtags.map((tag, i) => (
                  <span key={i}>{tag.startsWith('#') ? tag : `#${tag}`}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. LINKEDIN MOCK
  // =========================================================================
  if (platform === ContentPlatform.LINKEDIN) {
    return (
      <div className="flex flex-col gap-3 max-w-xl mx-auto w-full">
        <DemoDisclaimerBanner />

        <div className="flex items-center justify-between text-xs text-secondary font-mono px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <span className="font-bold text-blue-600">LinkedIn Article & Post</span>
            <span className="text-[10px] text-outline font-sans">(Demo account)</span>
          </div>
          <button
            onClick={handleCopy}
            className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface text-[11px] font-sans font-semibold transition-colors"
          >
            {copied ? '✓ Copied' : 'Copy Post'}
          </button>
        </div>

        <div className="bg-white text-neutral-900 rounded-xl border border-neutral-300 shadow-sm font-sans p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded bg-[#006783] text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                NCPOR
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm text-neutral-900 leading-tight">
                    National Centre for Polar and Ocean Research (Demo Account)
                  </span>
                </div>
                <span className="text-[11px] text-neutral-500">Autonomous R&D Institution · Ministry of Earth Sciences</span>
                <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                  <span>{dateStr}</span>
                  <span>·</span>
                  <span className="material-symbols-outlined text-[13px]">public</span>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 text-xs md:text-sm text-neutral-800 whitespace-pre-wrap leading-relaxed">
            {content}
          </div>

          <div className="mt-3 p-3 rounded-lg border border-neutral-200 bg-neutral-50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-primary text-[22px]">dataset</span>
              <div className="min-w-0">
                <strong className="block text-xs text-neutral-900 truncate font-semibold">
                  {sourceTitle}
                </strong>
                <span className="text-[10px] text-neutral-500 font-mono">
                  Demo DOI: 10.5065/demo · (Demo ID / not a registered DOI)
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-neutral-400 text-[18px]">open_in_new</span>
          </div>

          <div className="mt-3 pt-2 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
            <div className="flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">👍</span>
              <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">👏</span>
              <span className="ml-1 text-[11px] font-semibold text-neutral-700">124 reactions</span>
            </div>
            <span className="text-[11px]">18 comments</span>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. FACEBOOK MOCK
  // =========================================================================
  if (platform === ContentPlatform.FACEBOOK) {
    return (
      <div className="flex flex-col gap-3 max-w-xl mx-auto w-full">
        <DemoDisclaimerBanner />

        <div className="flex items-center justify-between text-xs text-secondary font-mono px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-700" />
            <span className="font-bold text-blue-700">Facebook Outreach Post</span>
            <span className="text-[10px] text-outline font-sans">(Demo account)</span>
          </div>
          <button
            onClick={handleCopy}
            className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface text-[11px] font-sans font-semibold transition-colors"
          >
            {copied ? '✓ Copied' : 'Copy Post'}
          </button>
        </div>

        <div className="bg-white text-neutral-900 rounded-xl border border-neutral-300 shadow-sm font-sans p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#006783] text-white flex items-center justify-center font-bold text-xs shrink-0">
              NCPOR
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm text-neutral-900">
                NCPOR Polar Outreach (Demo Account)
              </span>
              <div className="flex items-center gap-1 text-[11px] text-neutral-500">
                <span>{dateStr}</span>
                <span>·</span>
                <span className="material-symbols-outlined text-[12px]">public</span>
              </div>
            </div>
          </div>

          <div className="mt-3 text-xs md:text-sm text-neutral-800 whitespace-pre-wrap leading-relaxed">
            {content}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. BLOG / NEWSLETTER MOCK
  // =========================================================================
  return (
    <div className="flex flex-col gap-3 max-w-2xl mx-auto w-full">
      <DemoDisclaimerBanner />

      <div className="flex items-center justify-between text-xs text-secondary font-mono px-1">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          <span className="font-bold text-emerald-600">
            {platform === ContentPlatform.BLOG ? 'Public Media Hub Article' : 'Email Newsletter Digest'}
          </span>
          <span className="text-[10px] text-outline font-sans">(Demo account)</span>
        </div>
        <button
          onClick={handleCopy}
          className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface text-[11px] font-sans font-semibold transition-colors"
        >
          {copied ? '✓ Copied' : 'Copy Content'}
        </button>
      </div>

      <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/40 shadow-sm text-on-surface">
        <h2 className="text-xl font-bold font-serif mb-3 text-on-surface">{title}</h2>
        <div className="text-sm font-sans text-on-surface-variant whitespace-pre-wrap leading-relaxed">
          {content}
        </div>
      </div>
    </div>
  );
}
