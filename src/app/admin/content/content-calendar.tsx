'use client';

import React, { useState } from 'react';
import { ContentPlatform, ContentStatus } from '@prisma/client';

export interface CalendarItem {
  id: string;
  title: string;
  platform: ContentPlatform;
  status: ContentStatus;
  scheduledAt: string | null;
  authorName?: string;
}

interface ContentCalendarProps {
  items: CalendarItem[];
  onSelectItem: (item: CalendarItem) => void;
  onScheduleDateChange?: (itemId: string, newDateIso: string) => void;
}

export function ContentCalendar({
  items,
  onSelectItem,
  onScheduleDateChange,
}: ContentCalendarProps) {
  const [viewMode, setViewMode] = useState<'MONTH' | 'WEEK'>('MONTH');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Navigation handlers
  const handlePrev = () => {
    if (viewMode === 'MONTH') {
      setCurrentDate(new Date(year, month - 1, 1));
    } else {
      const nextDate = new Date(currentDate);
      nextDate.setDate(nextDate.getDate() - 7);
      setCurrentDate(nextDate);
    }
  };

  const handleNext = () => {
    if (viewMode === 'MONTH') {
      setCurrentDate(new Date(year, month + 1, 1));
    } else {
      const nextDate = new Date(currentDate);
      nextDate.setDate(nextDate.getDate() + 7);
      setCurrentDate(nextDate);
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Helper to get platform pill colors
  const getPlatformBadge = (platform: ContentPlatform) => {
    switch (platform) {
      case 'TWITTER':
        return { label: 'X', bg: 'bg-black text-white border-neutral-700' };
      case 'INSTAGRAM':
        return { label: 'IG', bg: 'bg-pink-600 text-white border-pink-700' };
      case 'LINKEDIN':
        return { label: 'IN', bg: 'bg-blue-600 text-white border-blue-700' };
      case 'FACEBOOK':
        return { label: 'FB', bg: 'bg-blue-800 text-white border-blue-900' };
      case 'BLOG':
        return { label: 'Blog', bg: 'bg-emerald-700 text-white border-emerald-800' };
      case 'NEWSLETTER':
        return { label: 'Email', bg: 'bg-purple-700 text-white border-purple-800' };
    }
  };

  const getStatusDot = (status: ContentStatus) => {
    switch (status) {
      case 'PUBLISHED':
        return 'bg-tertiary';
      case 'APPROVED':
        return 'bg-primary';
      case 'IN_REVIEW':
        return 'bg-amber-400';
      case 'REJECTED':
        return 'bg-error';
      default:
        return 'bg-outline';
    }
  };

  // Build days for Month View
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const monthGridDays: { day: number; isCurrentMonth: boolean; dateObj: Date }[] = [];

  // Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    monthGridDays.push({
      day: daysInPrevMonth - i,
      isCurrentMonth: false,
      dateObj: new Date(year, month - 1, daysInPrevMonth - i),
    });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    monthGridDays.push({
      day: i,
      isCurrentMonth: true,
      dateObj: new Date(year, month, i),
    });
  }

  // Next month leading days (fill up to 35 or 42 cells)
  const remainingCells = (7 - (monthGridDays.length % 7)) % 7;
  for (let i = 1; i <= remainingCells; i++) {
    monthGridDays.push({
      day: i,
      isCurrentMonth: false,
      dateObj: new Date(year, month + 1, i),
    });
  }

  // Build days for Week View (7 days starting Sunday of current week)
  const currentDayOfWeek = currentDate.getDay();
  const weekStart = new Date(currentDate);
  weekStart.setDate(currentDate.getDate() - currentDayOfWeek);

  const weekDays: { dateObj: Date; dayName: string; dayNumber: number }[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    weekDays.push({
      dateObj: d,
      dayName: dayNames[i],
      dayNumber: d.getDate(),
    });
  }

  // Filter items matching a specific calendar day
  const getItemsForDate = (dateObj: Date) => {
    const y = dateObj.getFullYear();
    const m = dateObj.getMonth();
    const d = dateObj.getDate();

    return items.filter((item) => {
      if (!item.scheduledAt) return false;
      const itemDate = new Date(item.scheduledAt);
      return (
        itemDate.getFullYear() === y &&
        itemDate.getMonth() === m &&
        itemDate.getDate() === d
      );
    });
  };

  const isToday = (dateObj: Date) => {
    const now = new Date();
    return (
      dateObj.getFullYear() === now.getFullYear() &&
      dateObj.getMonth() === now.getMonth() &&
      dateObj.getDate() === now.getDate()
    );
  };

  return (
    <div className="flex flex-col gap-4 bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-xs">
      {/* Calendar Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center font-bold">
            <span className="material-symbols-outlined text-[20px]">calendar_month</span>
          </div>
          <div>
            <h3 className="font-headline-sm text-lg font-serif font-semibold text-on-surface">
              {monthNames[month]} {year}
            </h3>
            <span className="text-secondary text-xs">
              {items.filter((it) => it.scheduledAt).length} Dispatches Scheduled
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Today button */}
          <button
            onClick={handleToday}
            className="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold transition-colors"
          >
            Today
          </button>

          {/* Prev / Next buttons */}
          <div className="flex items-center bg-surface-container-low rounded-lg p-0.5 border border-outline-variant/30">
            <button
              onClick={handlePrev}
              className="w-8 h-8 flex items-center justify-center rounded hover:bg-surface-container text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <button
              onClick={handleNext}
              className="w-8 h-8 flex items-center justify-center rounded hover:bg-surface-container text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-surface-container-low rounded-lg p-0.5 border border-outline-variant/30 text-xs font-semibold">
            <button
              onClick={() => setViewMode('MONTH')}
              className={`px-3 py-1 rounded transition-colors ${
                viewMode === 'MONTH'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-secondary hover:text-on-surface'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('WEEK')}
              className={`px-3 py-1 rounded transition-colors ${
                viewMode === 'WEEK'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-secondary hover:text-on-surface'
              }`}
            >
              Week
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MONTH VIEW                                                        */}
      {/* ================================================================= */}
      {viewMode === 'MONTH' ? (
        <div className="flex flex-col">
          {/* Day Name Headers */}
          <div className="grid grid-cols-7 gap-px mb-2 text-center text-xs font-bold uppercase tracking-wider text-outline">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>

          {/* Month Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {monthGridDays.map((cell, idx) => {
              const dayItems = getItemsForDate(cell.dateObj);
              const isCellToday = isToday(cell.dateObj);

              return (
                <div
                  key={idx}
                  className={`min-h-[105px] p-2 rounded-xl border flex flex-col justify-between transition-colors ${
                    cell.isCurrentMonth
                      ? 'bg-surface-container-lowest border-outline-variant/30'
                      : 'bg-surface-container-low/40 border-outline-variant/15 text-outline/50'
                  } ${isCellToday ? 'ring-2 ring-primary/40 bg-primary/5' : ''}`}
                >
                  {/* Date number */}
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span
                      className={`font-data-tabular font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                        isCellToday
                          ? 'bg-primary text-on-primary'
                          : cell.isCurrentMonth
                          ? 'text-on-surface'
                          : 'text-outline/60'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {dayItems.length > 0 && (
                      <span className="text-[10px] font-bold text-secondary">
                        {dayItems.length}
                      </span>
                    )}
                  </div>

                  {/* Scheduled Items in cell */}
                  <div className="flex flex-col gap-1 overflow-y-auto max-h-20 scrollbar-none">
                    {dayItems.slice(0, 3).map((item) => {
                      const badge = getPlatformBadge(item.platform);
                      return (
                        <div
                          key={item.id}
                          onClick={() => onSelectItem(item)}
                          className="px-1.5 py-0.5 rounded text-[10px] bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 flex items-center gap-1 cursor-pointer transition-colors truncate"
                          title={item.title}
                        >
                          <span className={`px-1 rounded text-[8px] font-bold ${badge.bg}`}>
                            {badge.label}
                          </span>
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getStatusDot(item.status)}`} />
                          <span className="truncate text-on-surface font-medium">
                            {item.title}
                          </span>
                        </div>
                      );
                    })}
                    {dayItems.length > 3 && (
                      <span className="text-[9px] text-primary font-bold px-1">
                        +{dayItems.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ================================================================= */
        /* WEEK VIEW                                                         */
        /* ================================================================= */
        <div className="grid grid-cols-1 sm:grid-cols-7 gap-3">
          {weekDays.map((col, idx) => {
            const dayItems = getItemsForDate(col.dateObj);
            const isColToday = isToday(col.dateObj);

            return (
              <div
                key={idx}
                className={`p-3 rounded-xl border flex flex-col min-h-[360px] ${
                  isColToday
                    ? 'bg-primary/5 border-primary shadow-xs ring-1 ring-primary/20'
                    : 'bg-surface-container-lowest border-outline-variant/30'
                }`}
              >
                {/* Column header */}
                <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20 mb-3">
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-outline">
                      {col.dayName}
                    </span>
                    <span
                      className={`text-lg font-bold font-data-tabular ${
                        isColToday ? 'text-primary' : 'text-on-surface'
                      }`}
                    >
                      {col.dayNumber}
                    </span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant text-[10px] font-bold">
                    {dayItems.length}
                  </span>
                </div>

                {/* Items in column */}
                <div className="flex flex-col gap-2 flex-1 overflow-y-auto">
                  {dayItems.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-center text-outline/50 text-xs italic py-10">
                      No dispatches
                    </div>
                  ) : (
                    dayItems.map((item) => {
                      const badge = getPlatformBadge(item.platform);
                      return (
                        <div
                          key={item.id}
                          onClick={() => onSelectItem(item)}
                          className="p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 cursor-pointer flex flex-col gap-1.5 transition-all shadow-xs"
                        >
                          <div className="flex items-center justify-between text-[10px]">
                            <span className={`px-1.5 py-0.2 rounded font-bold ${badge.bg}`}>
                              {item.platform}
                            </span>
                            <div className="flex items-center gap-1">
                              <span className={`w-2 h-2 rounded-full ${getStatusDot(item.status)}`} />
                              <span className="font-semibold text-outline text-[9px]">
                                {item.status}
                              </span>
                            </div>
                          </div>

                          <h5 className="font-semibold text-xs text-on-surface line-clamp-2 leading-tight">
                            {item.title}
                          </h5>

                          <div className="text-[10px] text-secondary font-mono">
                            {new Date(item.scheduledAt!).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
