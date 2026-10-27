import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { auth } from '@/lib/auth';

const QuizSubmitSchema = z.object({
  candidateName: z.string().optional().default('Visiting Researcher'),
  answers: z.record(z.string(), z.number()).refine((obj) => Object.keys(obj).length > 0, {
    message: 'Answers must be provided',
  }),
  quizSlug: z.string().optional().default('polar-science-comprehension-quiz'),
});

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const parseResult = QuizSubmitSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.issues[0]?.message || 'Invalid quiz submission' }, { status: 400 });
    }

    const { candidateName, answers, quizSlug } = parseResult.data;

    const quiz = await prisma.cryosphereQuiz.findUnique({
      where: { slug: quizSlug || 'polar-science-comprehension-quiz' },
      include: {
        questions: { orderBy: { orderIndex: 'asc' } },
      },
    });

    if (!quiz || quiz.questions.length === 0) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    // Evaluate answers
    let correctCount = 0;
    const totalQuestions = quiz.questions.length;
    const detailedReview = [];

    for (let i = 0; i < quiz.questions.length; i++) {
      const q = quiz.questions[i];
      const selectedIndex = answers[q.id] !== undefined ? answers[q.id] : -1;
      const isCorrect = selectedIndex === q.correctOptionIndex;

      if (isCorrect) {
        correctCount++;
      }

      detailedReview.push({
        questionId: q.id,
        questionText: q.questionText,
        options: q.optionsJson,
        correctOptionIndex: q.correctOptionIndex,
        selectedOptionIndex: selectedIndex,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const scorePercent = Number(((correctCount / totalQuestions) * 100).toFixed(1));
    const passed = scorePercent >= quiz.passingScorePercent;

    // Check optional user session
    const session = await auth();
    const userId = session?.user?.id || null;

    // Generate unique demo certificate code
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const certificateCode = `DEMO-CERT-2025-${randomHex}`;

    const attempt = await prisma.quizAttempt.create({
      data: {
        userId,
        quizId: quiz.id,
        candidateName: candidateName?.trim() || session?.user?.name || 'Polar Scholar',
        scorePercent,
        totalQuestions,
        passed,
        certificateCode,
        answersJson: detailedReview,
      },
    });

    return NextResponse.json({
      success: true,
      attemptId: attempt.id,
      scorePercent,
      correctCount,
      totalQuestions,
      passed,
      certificateCode,
      candidateName: attempt.candidateName,
      completedAt: attempt.completedAt,
      detailedReview,
      disclaimer: 'Demo certificate, not an official NCPOR credential',
    });
  } catch (err: any) {
    console.error('Quiz submission error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to process quiz submission' },
      { status: 500 }
    );
  }
}
