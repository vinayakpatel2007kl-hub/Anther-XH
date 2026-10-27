'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface LessonItem {
  id: string;
  title: string;
  slug: string;
  track: string;
  moduleNumber: number;
  summary: string;
  estimatedMinutes: number;
  dataDisclaimer: string;
}

interface QuizItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  passingScorePercent: number;
  _count?: { questions: number; attempts: number };
}

interface GlossaryItem {
  id: string;
  term: string;
  slug: string;
  category: string;
  definition: string;
  formulaSymbol?: string | null;
  datasetSlug?: string | null;
}

interface TeacherResourceItem {
  id: string;
  title: string;
  curriculumCode: string;
  gradeLevel: string;
  resourceType: string;
  fileFormat: string;
  fileSizeMb: number;
  downloadUrl: string;
  description: string;
}

interface EducationHubClientProps {
  lessons: LessonItem[];
  quiz: QuizItem | null;
  glossaryTerms: GlossaryItem[];
  teacherResources: TeacherResourceItem[];
}

export function EducationHubClient({
  lessons,
  quiz,
  glossaryTerms,
  teacherResources,
}: EducationHubClientProps) {
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [selectedGlossaryCategory, setSelectedGlossaryCategory] = useState('ALL');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('ALL');

  // Categories in Glossary
  const glossaryCategories = [
    'ALL',
    ...Array.from(new Set(glossaryTerms.map((t) => t.category))),
  ];

  const filteredGlossary = glossaryTerms.filter((term) => {
    const matchesCategory =
      selectedGlossaryCategory === 'ALL' || term.category === selectedGlossaryCategory;
    const matchesSearch =
      term.term.toLowerCase().includes(glossaryQuery.toLowerCase()) ||
      term.definition.toLowerCase().includes(glossaryQuery.toLowerCase()) ||
      (term.formulaSymbol && term.formulaSymbol.toLowerCase().includes(glossaryQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const filteredTeacherResources = teacherResources.filter((r) => {
    if (selectedGradeFilter === 'ALL') return true;
    return r.gradeLevel.toLowerCase().includes(selectedGradeFilter.toLowerCase());
  });

  return (
    <div className="flex flex-col w-full">
      {/* ========================================================= */}
      {/* HERO MASTHEAD SECTION                                      */}
      {/* ========================================================= */}
      <section className="relative w-full bg-surface-container-low px-margin-mobile md:px-margin-tablet lg:px-margin py-12 md:py-16">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
          {/* Breadcrumb & Identity Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <nav aria-label="Breadcrumbs" className="flex items-center gap-2 font-label-md text-label-md text-secondary">
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <span className="material-symbols-outlined text-[14px] text-outline-variant">chevron_right</span>
              <span className="text-on-surface font-semibold">Smart Polar Education Hub</span>
            </nav>
            <div className="flex items-center gap-2 bg-surface-container-lowest px-3 py-1 rounded-full shadow-xs text-secondary font-label-sm text-label-sm uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-tertiary" />
              <span>NCPOR Academic Outreach Directorate • 2025 Cycle</span>
            </div>
          </div>

          {/* Masthead Split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 flex flex-col gap-4">
              <span className="font-label-md text-label-md uppercase tracking-widest text-primary font-bold">
                Academic Open Access Initiative
              </span>
              <h1 className="font-display-xl text-display-xl text-on-surface font-serif font-normal leading-[1.08] tracking-tight">
                Deciphering the Cryosphere: Polar Science Curriculum & Educator Hub
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl leading-relaxed">
                The National Centre for Polar and Ocean Research (NCPOR) delivers primary-source empirical datasets,
                field telemetry simulators, and structured classroom curricula. Aligned with CBSE, ICSE, and international
                Earth System Science standards for educators and secondary-to-undergraduate investigators.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-2 font-label-sm text-label-sm text-on-surface-variant">
                <span className="px-2.5 py-1 rounded bg-surface-container-high font-medium">
                  CBSE XII Environmental Geosciences
                </span>
                <span className="px-2.5 py-1 rounded bg-surface-container-high font-medium">
                  ICSE Earth Systems Module
                </span>
                <span className="px-2.5 py-1 rounded bg-surface-container-high font-medium">
                  WCRP Polar Climate Standards
                </span>
              </div>
            </div>

            {/* Field Observation Callout Card */}
            <div className="lg:col-span-4 flex flex-col justify-end">
              <div className="relative overflow-hidden rounded-xl shadow-md bg-inverse-surface text-inverse-on-surface p-6 border border-white/10">
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary-fixed-dim font-bold">
                      Field Observation Drill Log
                    </span>
                    <span className="material-symbols-outlined text-tertiary-fixed text-[18px]">satellite_alt</span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm font-serif text-surface-container-lowest">
                    Borehole IND-BH-23 • 69°24′S
                  </h3>
                  <p className="font-body-sm text-body-sm text-surface-variant">
                    Continuous core extraction active at 284.6m depth. Stratigraphy reveals late Holocene methane and stable isotope horizons.
                  </p>
                  <div className="pt-2 flex items-center justify-between font-data-tabular text-data-tabular text-tertiary-fixed">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed animate-ping" />
                      Larsemann Blue Ice Trench
                    </span>
                    <span className="text-xs text-outline-variant">Sample content</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Database Metrics Bar (Calculated directly from DB records) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div className="bg-surface-container-lowest p-5 rounded-xl shadow-xs flex flex-col gap-1 border border-outline-variant/30">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                  Instructional Modules
                </span>
                <span className="material-symbols-outlined text-primary text-[20px]">account_tree</span>
              </div>
              <span className="font-headline-lg text-headline-lg font-bold text-on-surface font-serif">
                {String(lessons.length).padStart(2, '0')}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Structured Learning Pathways</span>
            </div>

            <div className="bg-surface-container-lowest p-5 rounded-xl shadow-xs flex flex-col gap-1 border border-outline-variant/30">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                  Practicum Material
                </span>
                <span className="material-symbols-outlined text-primary text-[20px]">assignment</span>
              </div>
              <span className="font-headline-lg text-headline-lg font-bold text-on-surface font-serif">
                {String(teacherResources.length).padStart(2, '0')}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Classroom Lab Sheets & Guides</span>
            </div>

            <div className="bg-surface-container-lowest p-5 rounded-xl shadow-xs flex flex-col gap-1 border border-outline-variant/30">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                  Lexical Database
                </span>
                <span className="material-symbols-outlined text-primary text-[20px]">menu_book</span>
              </div>
              <span className="font-headline-lg text-headline-lg font-bold text-on-surface font-serif">
                {String(glossaryTerms.length).padStart(2, '0')}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Peer-Reviewed Terms & Formulas</span>
            </div>

            <div className="bg-surface-container-lowest p-5 rounded-xl shadow-xs flex flex-col gap-1 border border-outline-variant/30">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                  Demo Certificate
                </span>
                <span className="material-symbols-outlined text-tertiary text-[20px]">workspace_premium</span>
              </div>
              <span className="font-headline-lg text-headline-lg font-bold text-tertiary font-serif">
                {quiz ? '05' : '00'}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Assessed Strata Evaluation</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 1: CURATED STUDENT INVESTIGATION TRACKS           */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin py-16 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
              Primary Knowledge Pipelines
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-serif font-medium">
              Curated Student Investigation Tracks
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
              Self-paced inquiry modules featuring interactive laboratory instruments, telemetry streams, and paleoclimate simulators.
            </p>
          </div>
        </div>

        {lessons.length === 0 ? (
          <div className="p-12 text-center bg-surface-container-low rounded-2xl border border-dashed border-outline-variant text-secondary">
            No lessons available yet. Please check back shortly.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lessons.map((lesson) => (
              <article
                key={lesson.id}
                className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/30 flex flex-col justify-between hover:shadow-md hover:border-primary/40 transition-all group"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-mono text-[11px] font-bold uppercase tracking-wider">
                      Module {lesson.moduleNumber} • {lesson.track.replace('_', ' ')}
                    </span>
                    <span className="text-secondary font-mono text-xs flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">schedule</span>
                      {lesson.estimatedMinutes} min
                    </span>
                  </div>

                  <h3 className="font-headline-sm text-headline-sm font-serif text-on-surface group-hover:text-primary transition-colors leading-snug">
                    {lesson.title}
                  </h3>

                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3 leading-relaxed">
                    {lesson.summary}
                  </p>
                </div>

                <div className="pt-6 border-t border-outline-variant/20 mt-4 flex items-center justify-between">
                  <span className="text-[10px] text-outline font-mono">
                    {lesson.dataDisclaimer}
                  </span>
                  <Link
                    href={`/education/lessons/${lesson.slug}`}
                    className="inline-flex items-center gap-1 text-primary font-label-md text-label-md font-semibold group-hover:translate-x-0.5 transition-transform"
                  >
                    <span>Launch Lesson</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ========================================================= */}
      {/* SECTION 2: INTERACTIVE ASSESSMENT BANNER                  */}
      {/* ========================================================= */}
      <section className="w-full bg-[#081d30] text-inverse-on-surface px-margin-mobile md:px-margin-tablet lg:px-margin py-16">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-tertiary-fixed animate-ping" />
              <span className="font-mono text-xs text-tertiary-fixed uppercase tracking-widest font-bold">
                Polar Comprehension Evaluation
              </span>
            </div>
            <h2 className="font-display-xl text-3xl md:text-5xl font-serif text-inverse-on-surface font-normal leading-tight">
              Interactive Polar Science & Cryosphere Assessment
            </h2>
            <p className="font-body-lg text-sm md:text-base text-inverse-on-surface/80 max-w-2xl leading-relaxed">
              Test your understanding of ice core isotopic ratios, firn densification physics, and Antarctic treaties across 5 evaluation strata. Score 75% or higher to generate your personalized Certificate of Polar Comprehension.
            </p>
            <div className="flex items-center gap-4 text-xs font-mono text-secondary-fixed-dim pt-2">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">quiz</span>
                5 Multiple-Choice Strata
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">timer</span>
                ~5 Minutes Duration
              </span>
              <span>•</span>
              <span className="text-tertiary-fixed font-semibold">Immediate Scoring</span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center">
            <div className="bg-white/10 backdrop-blur p-6 rounded-2xl border border-white/20 flex flex-col gap-4 w-full max-w-sm">
              <div className="flex items-center justify-between text-xs font-mono text-primary-fixed-dim">
                <span>ACADEMIC EVALUATION</span>
                <span className="px-2 py-0.5 rounded bg-tertiary-container/30 text-tertiary-fixed font-bold">
                  PASS: 75%
                </span>
              </div>
              <p className="text-xs text-inverse-on-surface/70">
                Certificates include a unique verification code and state: <em>&ldquo;Demo certificate, not an official NCPOR credential&rdquo;</em>.
              </p>
              <Link
                href="/education/quiz"
                className="w-full text-center px-6 py-3.5 rounded-xl bg-primary-fixed-dim hover:bg-white text-on-primary-fixed font-label-lg font-bold transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Take the 5-Question Quiz</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 3: TEACHER RESOURCES SECTION                      */}
      {/* ========================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin py-16 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
              Pedagogical Toolkit
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-serif font-medium">
              Teacher & Classroom Resources
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
              Curriculum-aligned lab exercises, lesson plans, and real data extracts designed for classroom execution.
            </p>
          </div>

          {/* Grade Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['ALL', 'Grade 11–12', 'Secondary', 'Undergraduate'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedGradeFilter(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedGradeFilter === lvl
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTeacherResources.map((res) => (
            <div
              key={res.id}
              className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-surface-container-high text-primary font-mono text-[11px] font-bold">
                    {res.curriculumCode}
                  </span>
                  <span className="text-secondary font-mono text-xs">{res.gradeLevel}</span>
                </div>
                <h3 className="font-headline-sm text-base md:text-lg font-serif font-semibold text-on-surface">
                  {res.title}
                </h3>
                <p className="font-body-sm text-xs md:text-sm text-on-surface-variant leading-relaxed">
                  {res.description}
                </p>
              </div>

              <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-mono text-outline">
                  <span className="px-1.5 py-0.5 rounded bg-surface-container">{res.fileFormat}</span>
                  <span>{res.fileSizeMb} MB</span>
                </div>
                <a
                  href={res.downloadUrl}
                  download
                  onClick={(e) => {
                    // Alert friendly demo note if mock file
                    if (res.downloadUrl.startsWith('#') || res.downloadUrl.includes('/data/samples/')) {
                      e.preventDefault();
                      alert('Demo classroom resource download: Educational curriculum file is staged in sample repository.');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-primary hover:text-on-primary text-primary text-xs font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  <span>Download Lab Sheet</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 4: SEARCHABLE GLOSSARY OF POLAR TERMS             */}
      {/* ========================================================= */}
      <section className="w-full bg-surface-container-low px-margin-mobile md:px-margin-tablet lg:px-margin py-16">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
                Lexical Reference Database
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface font-serif font-medium">
                Searchable Glossary of Polar Terms
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
                Rigorous definitions, mathematical symbols, and formulas linking directly to published NCPOR repository datasets.
              </p>
            </div>

            {/* Live Search Input */}
            <div className="w-full md:w-80 relative">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-outline text-[20px]">
                search
              </span>
              <input
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Search term, proxy, or symbol..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-xs"
              />
              {glossaryQuery && (
                <button
                  onClick={() => setGlossaryQuery('')}
                  className="absolute right-3 top-2.5 text-outline hover:text-on-surface text-xs"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {glossaryCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedGlossaryCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedGlossaryCategory === cat
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Glossary Terms Grid */}
          {filteredGlossary.length === 0 ? (
            <div className="p-10 text-center bg-surface-container-lowest rounded-2xl border border-dashed border-outline-variant text-secondary">
              No polar terms matched &ldquo;{glossaryQuery}&rdquo;. Try another scientific term or category.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredGlossary.map((t) => (
                <div
                  key={t.id}
                  className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/30 shadow-xs flex flex-col justify-between gap-3 hover:border-primary/40 transition-colors"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-secondary font-bold">
                        {t.category}
                      </span>
                      {t.formulaSymbol && (
                        <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-mono text-xs font-bold">
                          {t.formulaSymbol}
                        </span>
                      )}
                    </div>
                    <h3 className="font-headline-sm text-base font-serif font-bold text-on-surface">
                      {t.term}
                    </h3>
                    <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                      {t.definition}
                    </p>
                  </div>

                  {t.datasetSlug && (
                    <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between">
                      <Link
                        href={`/repository/${t.datasetSlug}`}
                        className="text-primary hover:underline text-[11px] font-mono font-semibold flex items-center gap-1"
                      >
                        <span>View Related Dataset</span>
                        <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
