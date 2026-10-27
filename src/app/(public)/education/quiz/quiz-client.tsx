'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface QuestionItem {
  id: string;
  questionText: string;
  explanation: string;
  options: string[];
  correctOptionIndex: number;
  orderIndex: number;
}

interface CryosphereQuizClientProps {
  quizId: string;
  quizTitle: string;
  questions: QuestionItem[];
  passingScorePercent: number;
}

interface QuizResultState {
  attemptId: string;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  certificateCode: string;
  candidateName: string;
  completedAt: string;
  detailedReview: Array<{
    questionId: string;
    questionText: string;
    options: string[];
    correctOptionIndex: number;
    selectedOptionIndex: number;
    isCorrect: boolean;
    explanation: string;
  }>;
}

export function CryosphereQuizClient({
  quizId,
  quizTitle,
  questions,
  passingScorePercent,
}: CryosphereQuizClientProps) {
  const router = useRouter();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [candidateName, setCandidateName] = useState('Polar Scholar');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [quizResult, setQuizResult] = useState<QuizResultState | null>(null);
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIdx];

  const handleSelectOption = (qId: string, optIdx: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [qId]: optIdx,
    }));
  };

  const handleNext = () => {
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/education/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName,
          answers: selectedAnswers,
          quizSlug: 'polar-science-comprehension-quiz',
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to evaluate quiz responses. Please try again.');
      }

      const data = await res.json();
      setQuizResult(data);
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setErrorMessage(err.message || 'Error submitting assessment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="flex flex-col w-full">
      {/* Sub-Navigation & System Status Bar */}
      <div className="w-full bg-surface-container-low px-margin-mobile md:px-margin-tablet lg:px-margin py-3 border-b border-outline-variant/30">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-secondary">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/education" className="hover:text-primary transition-colors">
              Education
            </Link>
            <span>/</span>
            <span className="text-on-surface font-semibold">Knowledge Assessment</span>
          </nav>
          <div className="flex items-center gap-3 text-secondary">
            <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface font-bold uppercase tracking-wider">
              NCPOR ED-TR-2025-08
            </span>
            <span>•</span>
            <span>Inspired by SCAR Antarctic Fellowship Learning Goals (Demo)</span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin py-8 flex flex-col gap-8">
        {/* Top Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 bg-surface-container-lowest p-6 md:p-8 rounded-2xl border border-outline-variant/30 shadow-xs">
          <div className="max-w-3xl flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-tertiary" />
              <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
                Module 02 Assessment • National Cryospheric Education
              </span>
            </div>
            <h1 className="font-headline-lg text-2xl md:text-3xl text-on-surface font-serif font-bold tracking-tight">
              {quizTitle}
            </h1>
            <p className="font-body-md text-sm md:text-base text-on-surface-variant max-w-2xl leading-relaxed">
              Five evaluation strata assessing analytical comprehension of firn sintering mechanics, Rayleigh isotopic fractionation (δ¹⁸O / δD), and Antarctic Treaty protocols.
            </p>
          </div>

          {/* Telemetry Strip */}
          <div className="flex items-center gap-6 bg-surface-container p-4 rounded-xl shrink-0 font-mono text-xs border border-outline-variant/30">
            <div className="flex flex-col">
              <span className="text-[10px] text-secondary uppercase font-bold">Academic Rigor</span>
              <span className="font-semibold text-on-surface text-sm">Undergraduate L3</span>
              <span className="text-[10px] text-tertiary font-bold">Curated Strata (Demo)</span>
            </div>
            <div className="w-px h-9 bg-outline-variant/40" />
            <div className="flex flex-col">
              <span className="text-[10px] text-secondary uppercase font-bold">Progress</span>
              <span className="font-bold text-primary text-sm">
                {quizResult ? 'Completed' : `${answeredCount} / ${totalQuestions} Answered`}
              </span>
              <span className="text-[10px] text-secondary">Step {currentIdx + 1} of {totalQuestions}</span>
            </div>
          </div>
        </div>

        {/* Candidate Name Input (Before or After Test) */}
        {!quizResult && (
          <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">badge</span>
              <label htmlFor="candidate-name" className="text-xs font-mono font-bold text-on-surface">
                Candidate Name for Certificate:
              </label>
            </div>
            <input
              id="candidate-name"
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="Your Full Name"
              className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 w-full sm:w-64"
            />
          </div>
        )}

        {errorMessage && (
          <div className="p-4 rounded-xl bg-error-container text-on-error-container text-sm font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">error</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* ========================================================= */}
        {/* QUIZ IN PROGRESS VIEW                                     */}
        {/* ========================================================= */}
        {!quizResult && currentQuestion && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Active Question Workspace (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-6 relative overflow-hidden">
                {/* Stratigraphy Indicator Stripe */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-surface-container-high">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${((currentIdx + 1) / totalQuestions) * 100}%` }}
                  />
                </div>

                {/* Question Header */}
                <div className="flex items-center justify-between pt-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-secondary font-bold">
                    Stratum 0{currentQuestion.orderIndex} of 0{totalQuestions}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-mono text-[11px] font-semibold">
                    Core Horizon Assessment
                  </span>
                </div>

                {/* Question Text */}
                <h2 className="font-headline-sm text-lg md:text-xl text-on-surface font-serif font-bold leading-relaxed">
                  {currentQuestion.questionText}
                </h2>

                {/* Options List */}
                <div className="flex flex-col gap-3" role="radiogroup">
                  {currentQuestion.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[currentQuestion.id] === optIdx;
                    const optionLetter = String.fromCharCode(65 + optIdx);

                    return (
                      <label
                        key={optIdx}
                        onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                        className={`group flex items-start gap-3.5 p-4 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-secondary-container/40 border-primary shadow-xs'
                            : 'bg-surface-container-low border-outline-variant/20 hover:bg-surface-container hover:border-outline-variant/40'
                        }`}
                      >
                        <div
                          className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isSelected ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest border border-outline'
                          }`}
                        >
                          {isSelected && <span className="w-2 h-2 rounded-full bg-on-primary" />}
                        </div>
                        <div className="flex-1 text-xs md:text-sm text-on-surface leading-relaxed">
                          <strong className="mr-1.5 font-mono text-primary">{optionLetter})</strong>
                          {opt}
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Stepper Buttons */}
                <div className="flex items-center justify-between pt-4 border-t border-outline-variant/20">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={currentIdx === 0}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed text-on-surface font-label-md text-xs font-semibold transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {currentIdx < totalQuestions - 1 ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-on-primary font-label-md text-xs font-semibold transition-colors shadow-sm"
                      >
                        <span>Next Stratum</span>
                        <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-tertiary hover:bg-tertiary/90 text-on-tertiary font-label-md text-xs font-bold transition-colors shadow-sm"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
                            <span>Evaluating Responses...</span>
                          </>
                        ) : (
                          <>
                            <span>Submit Assessment</span>
                            <span className="material-symbols-outlined text-[16px]">verified</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Question Navigator & Scientific Overview (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-4">
                <span className="font-mono text-xs uppercase tracking-widest text-secondary font-bold">
                  Evaluation Overview
                </span>

                <div className="grid grid-cols-5 gap-2">
                  {questions.map((q, idx) => {
                    const isAnswered = selectedAnswers[q.id] !== undefined;
                    const isCurrent = idx === currentIdx;

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`p-3 rounded-xl font-mono text-xs font-bold text-center border transition-all ${
                          isCurrent
                            ? 'bg-primary text-on-primary border-primary shadow-xs'
                            : isAnswered
                            ? 'bg-secondary-container text-on-secondary-fixed border-outline-variant/40'
                            : 'bg-surface-container-low text-secondary border-outline-variant/20 hover:bg-surface-container'
                        }`}
                      >
                        Q0{idx + 1}
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Questions assess understanding of Larsemann Hills blue ice cores, δ¹⁸O temperature proxies, cryo-vault storage baseline temperatures, and the Antarctic Treaty.
                </p>

                <div className="pt-3 border-t border-outline-variant/20 flex flex-col gap-2 font-mono text-xs text-secondary">
                  <div className="flex items-center justify-between">
                    <span>Passing Criteria:</span>
                    <strong className="text-on-surface">75% (4 of 5 Correct)</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Credential Format:</span>
                    <strong className="text-tertiary">Demo Certificate (PDF/View)</strong>
                  </div>
                </div>
              </div>

              {/* Ask AntherXH Copilot Card */}
              <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-tertiary-container flex items-center justify-center text-on-tertiary-container">
                    <span className="material-symbols-outlined text-[16px]">psychology</span>
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-on-surface">Need help reviewing?</span>
                    <span className="text-[10px] text-secondary font-mono">Ask AntherXH AI Research Assistant</span>
                  </div>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Uncertain about Rayleigh isotopic fractionation or firn densification? Consult the full RAG AI assistant.
                </p>
                <Link
                  href="/ask-antherxh"
                  className="inline-flex items-center gap-1 text-primary hover:underline font-mono text-xs font-semibold"
                >
                  <span>Open Ask AntherXH Assistant</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* QUIZ RESULTS & CERTIFICATION OUTCOME VIEW                 */}
        {/* ========================================================= */}
        {quizResult && (
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Score & Certification Outcome Summary (7 cols) */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs uppercase tracking-widest text-secondary font-bold">
                      Module Evaluation Outcome
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full font-mono text-xs font-bold ${
                        quizResult.passed
                          ? 'bg-tertiary text-on-tertiary'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {quizResult.passed ? 'PASS GRADE A' : 'REVIEW REQUIRED'}
                    </span>
                  </div>

                  {/* Quantitative Score Display */}
                  <div className="flex items-baseline gap-4">
                    <div className="font-display-xl text-5xl font-serif font-bold text-primary">
                      {quizResult.correctCount}{' '}
                      <span className="text-2xl font-normal text-secondary font-sans">
                        / {quizResult.totalQuestions}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-headline-sm text-xl font-bold text-on-surface font-serif">
                        {quizResult.scorePercent}% Accuracy
                      </span>
                      <span className="text-xs font-mono text-tertiary font-bold">
                        {quizResult.passed ? 'Demonstrated Cryospheric Comprehension (Demo)' : 'Passing Threshold: 75%'}
                      </span>
                    </div>
                  </div>

                  {/* Competency Taxonomy */}
                  <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 flex flex-col gap-3 text-xs">
                    <div className="flex items-center justify-between font-mono font-bold">
                      <span className="text-on-surface uppercase tracking-wider">
                        Assessed Candidate: {quizResult.candidateName}
                      </span>
                      <span className="text-secondary">{quizResult.certificateCode}</span>
                    </div>
                    <div className="h-px bg-outline-variant/30" />
                    <div className="flex flex-col gap-1.5 text-on-surface-variant">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-tertiary text-[16px]">check_circle</span>
                        <span>Oxygen Isotope (δ¹⁸O) Rayleigh Temperature Scaling</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-tertiary text-[16px]">check_circle</span>
                        <span>Firn Sintering & Pore Close-Off Horizon Dynamics</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-tertiary text-[16px]">check_circle</span>
                        <span>Antarctic Treaty (1959) Article III Open Data Mandate</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                    {quizResult.passed && (
                      <button
                        type="button"
                        onClick={() => setShowCertificateModal(true)}
                        className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-xs font-bold transition-colors shadow-sm"
                      >
                        <span className="material-symbols-outlined text-[18px]">workspace_premium</span>
                        <span>View Demo Certificate</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setQuizResult(null);
                        setSelectedAnswers({});
                        setCurrentIdx(0);
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">replay</span>
                      <span>Retake Assessment</span>
                    </button>
                  </div>
                </div>

                {/* Review All 5 Questions & Explanations */}
                <div className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col gap-6">
                  <h3 className="font-headline-sm text-lg font-serif font-bold text-on-surface">
                    Pedagogical Review & Explanations (All 5 Questions)
                  </h3>

                  <div className="flex flex-col gap-5">
                    {quizResult.detailedReview.map((rev, idx) => (
                      <div
                        key={rev.questionId}
                        className={`p-4 rounded-xl border flex flex-col gap-2 ${
                          rev.isCorrect
                            ? 'bg-surface-container-low border-tertiary/40'
                            : 'bg-error-container/20 border-error/40'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-on-surface">Question 0{idx + 1}</span>
                          <span
                            className={`font-bold flex items-center gap-1 ${
                              rev.isCorrect ? 'text-tertiary' : 'text-error'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              {rev.isCorrect ? 'check_circle' : 'cancel'}
                            </span>
                            {rev.isCorrect ? 'Correct' : 'Incorrect'}
                          </span>
                        </div>

                        <p className="text-xs md:text-sm font-semibold text-on-surface">
                          {rev.questionText}
                        </p>

                        <div className="text-xs font-mono text-secondary">
                          Your Answer: Option {String.fromCharCode(65 + rev.selectedOptionIndex)} | Correct: Option {String.fromCharCode(65 + rev.correctOptionIndex)}
                        </div>

                        <div className="p-3 rounded-lg bg-surface-container-lowest text-xs text-on-surface-variant border border-outline-variant/20 mt-1">
                          <strong className="text-primary font-bold">Scientific Explanation:</strong> {rev.explanation}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Certificate Preview Card (Right Column) */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="bg-surface-container-lowest p-6 rounded-2xl border-2 border-primary/30 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-primary uppercase">Certificate Preview</span>
                    <span className="text-[10px] text-outline">Digital Record</span>
                  </div>

                  {/* Certificate Mock Card */}
                  <div className="bg-[#081d30] text-inverse-on-surface p-6 rounded-xl border border-white/20 flex flex-col gap-4 relative overflow-hidden text-center">
                    <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
                      <span className="text-6xl font-serif font-bold">NCPOR</span>
                    </div>

                    {/* Watermark Banner */}
                    <div className="bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-mono font-bold py-1 px-2 rounded uppercase tracking-wider">
                      Demo certificate, not an official NCPOR credential
                    </div>

                    <div className="flex flex-col gap-1 items-center mt-2">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-primary-fixed-dim">
                        National Centre for Polar and Ocean Research
                      </span>
                      <h4 className="font-headline-sm text-lg font-serif font-bold text-white">
                        Certificate of Polar Comprehension
                      </h4>
                      <span className="text-xs text-white/70">Awarded to:</span>
                      <span className="font-serif text-xl font-bold text-[#72d2fa]">
                        {quizResult.candidateName}
                      </span>
                    </div>

                    <p className="text-[11px] text-white/80 leading-relaxed">
                      For demonstrating analytical competence in ice core paleoclimatology, firn sintering mechanics, and stable isotope thermometry with a score of <strong>{quizResult.scorePercent}%</strong>.
                    </p>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-white/60">
                      <span>Ref: {quizResult.certificateCode}</span>
                      <span>Verified: {new Date(quizResult.completedAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowCertificateModal(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-md text-xs font-semibold transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">fullscreen</span>
                    <span>Expand Full Certificate</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* FULL CERTIFICATE MODAL VIEW                               */}
      {/* ========================================================= */}
      {showCertificateModal && quizResult && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="relative w-full max-w-2xl bg-surface-container-lowest rounded-2xl shadow-2xl border-4 border-primary/30 p-8 flex flex-col gap-6 text-center animate-in fade-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button
              onClick={() => setShowCertificateModal(false)}
              className="absolute right-4 top-4 p-2 text-outline hover:text-on-surface rounded-full transition-colors"
              aria-label="Close Certificate Modal"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>

            {/* Prominent Demo Notice */}
            <div className="w-full py-1.5 px-4 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 font-mono text-xs font-bold uppercase tracking-widest">
              Demo certificate, not an official NCPOR credential
            </div>

            {/* Emblem & Institutional Header */}
            <div className="flex flex-col items-center gap-1.5">
              <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
                Government of India • Ministry of Earth Sciences
              </span>
              <h2 className="font-headline-lg text-2xl md:text-3xl font-serif font-bold text-on-surface">
                National Centre for Polar and Ocean Research
              </h2>
              <span className="text-xs font-mono text-secondary">
                Headland Sada, Vasco da Gama, Goa 403804, India
              </span>
            </div>

            <div className="w-24 h-0.5 bg-primary mx-auto" />

            {/* Certificate Title */}
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs uppercase tracking-wider text-secondary">
                This is to certify that
              </span>
              <h3 className="font-headline-lg text-3xl font-serif font-bold text-primary my-1">
                {quizResult.candidateName}
              </h3>
              <p className="text-xs md:text-sm text-on-surface-variant max-w-lg mx-auto leading-relaxed">
                has successfully achieved an evaluated accuracy score of <strong>{quizResult.scorePercent}%</strong> in the <strong>Interactive Polar Science & Cryosphere Comprehension Assessment</strong>, demonstrating mastery of ice core paleoclimatology, firn sintering dynamics, and polar treaty frameworks.
              </p>
            </div>

            {/* Metadata Badges */}
            <div className="grid grid-cols-3 gap-3 p-3 bg-surface-container-low rounded-xl text-xs font-mono border border-outline-variant/30">
              <div>
                <span className="text-secondary text-[10px] block">Certificate Code</span>
                <strong className="text-on-surface">{quizResult.certificateCode}</strong>
              </div>
              <div>
                <span className="text-secondary text-[10px] block">Evaluation Score</span>
                <strong className="text-tertiary">{quizResult.scorePercent}% Grade A</strong>
              </div>
              <div>
                <span className="text-secondary text-[10px] block">Issue Date</span>
                <strong className="text-on-surface">
                  {new Date(quizResult.completedAt).toLocaleDateString()}
                </strong>
              </div>
            </div>

            {/* Footer with Print / Save Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-outline-variant/20">
              <span className="text-[11px] font-mono text-outline">
                NCPOR Academic Outreach • Verification Node 04
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">print</span>
                  <span>Print Certificate</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCertificateModal(false)}
                  className="px-4 py-2 rounded-xl bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
