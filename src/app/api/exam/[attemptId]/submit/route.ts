import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { gradeQuestion, calculateScaledScore, isPassing, calculateDomainScores } from "@/lib/scoring";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await params;

  try {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        questions: {
          include: { question: true },
        },
      },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    if (attempt.completedAt) {
      return NextResponse.json(
        { error: "Exam already submitted" },
        { status: 400 }
      );
    }

    // Grade each question
    const gradedQuestions: Array<{ domain: number; isCorrect: boolean }> = [];

    for (const eq of attempt.questions) {
      const selectedAnswers: number[] = eq.selectedAnswers
        ? JSON.parse(eq.selectedAnswers)
        : [];
      const correctAnswers: number[] = JSON.parse(eq.question.correctAnswers);
      const isCorrect = gradeQuestion(selectedAnswers, correctAnswers);

      await prisma.examQuestion.update({
        where: { id: eq.id },
        data: { isCorrect },
      });

      gradedQuestions.push({ domain: eq.question.domain, isCorrect });
    }

    const rawScore = gradedQuestions.filter((q) => q.isCorrect).length;
    const totalScore = calculateScaledScore(rawScore, attempt.totalQuestions);
    const passed = isPassing(totalScore);
    const domainScores = calculateDomainScores(gradedQuestions);

    await prisma.examAttempt.update({
      where: { id: attemptId },
      data: {
        completedAt: new Date(),
        rawScore,
        totalScore,
        passed,
        domain1Score: domainScores[1] ?? 0,
        domain2Score: domainScores[2] ?? 0,
        domain3Score: domainScores[3] ?? 0,
        domain4Score: domainScores[4] ?? 0,
      },
    });

    return NextResponse.json({
      totalScore,
      rawScore,
      passed,
      domainScores,
    });
  } catch (error) {
    console.error("Failed to submit exam:", error);
    return NextResponse.json(
      { error: "Failed to submit exam" },
      { status: 500 }
    );
  }
}
