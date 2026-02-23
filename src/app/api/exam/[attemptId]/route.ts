import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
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
          orderBy: { position: "asc" },
        },
      },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    const isActive = !attempt.completedAt;

    const questions = attempt.questions.map((eq) => ({
      id: eq.id,
      position: eq.position,
      questionId: eq.questionId,
      selectedAnswers: eq.selectedAnswers ? JSON.parse(eq.selectedAnswers) : [],
      flagged: eq.flagged,
      isCorrect: isActive ? undefined : eq.isCorrect,
      stem: eq.question.stem,
      options: JSON.parse(eq.question.options),
      domain: eq.question.domain,
      task: eq.question.task,
      type: eq.question.type,
      difficulty: eq.question.difficulty,
      // Only include answers/explanations for completed exams
      ...(isActive
        ? {}
        : {
            correctAnswers: JSON.parse(eq.question.correctAnswers),
            explanation: eq.question.explanation,
          }),
    }));

    return NextResponse.json({
      id: attempt.id,
      startedAt: attempt.startedAt.toISOString(),
      completedAt: attempt.completedAt?.toISOString() || null,
      timeLimitSeconds: attempt.timeLimitSeconds,
      totalQuestions: attempt.totalQuestions,
      totalScore: attempt.totalScore,
      rawScore: attempt.rawScore,
      passed: attempt.passed,
      domain1Score: attempt.domain1Score,
      domain2Score: attempt.domain2Score,
      domain3Score: attempt.domain3Score,
      domain4Score: attempt.domain4Score,
      pausedAt: attempt.pausedAt?.toISOString() || null,
      totalPausedSeconds: attempt.totalPausedSeconds,
      questions,
    });
  } catch (error) {
    console.error("Failed to get exam:", error);
    return NextResponse.json(
      { error: "Failed to get exam" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await params;

  try {
    const body = await request.json();
    const { position, selectedAnswers, flagged } = body;

    // Find the exam question by attempt and position
    const examQuestion = await prisma.examQuestion.findUnique({
      where: {
        attemptId_position: { attemptId, position },
      },
    });

    if (!examQuestion) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    // Check if exam is still active
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
    });

    if (attempt?.completedAt) {
      return NextResponse.json(
        { error: "Exam already submitted" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (selectedAnswers !== undefined) {
      updateData.selectedAnswers = JSON.stringify(selectedAnswers);
    }
    if (flagged !== undefined) {
      updateData.flagged = flagged;
    }

    await prisma.examQuestion.update({
      where: { id: examQuestion.id },
      data: updateData,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update answer:", error);
    return NextResponse.json(
      { error: "Failed to update answer" },
      { status: 500 }
    );
  }
}
