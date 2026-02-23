import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await params;

  try {
    const { action } = await request.json();

    if (action !== "pause" && action !== "resume") {
      return NextResponse.json(
        { error: "Invalid action. Use 'pause' or 'resume'." },
        { status: 400 }
      );
    }

    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    if (attempt.completedAt) {
      return NextResponse.json(
        { error: "Exam already completed" },
        { status: 400 }
      );
    }

    if (action === "pause") {
      if (attempt.pausedAt) {
        return NextResponse.json(
          { error: "Exam is already paused" },
          { status: 400 }
        );
      }

      const updated = await prisma.examAttempt.update({
        where: { id: attemptId },
        data: { pausedAt: new Date() },
      });

      return NextResponse.json({
        paused: true,
        pausedAt: updated.pausedAt!.toISOString(),
        totalPausedSeconds: updated.totalPausedSeconds,
      });
    }

    // action === "resume"
    if (!attempt.pausedAt) {
      return NextResponse.json(
        { error: "Exam is not paused" },
        { status: 400 }
      );
    }

    const pausedDuration = Math.floor(
      (Date.now() - attempt.pausedAt.getTime()) / 1000
    );

    const updated = await prisma.examAttempt.update({
      where: { id: attemptId },
      data: {
        pausedAt: null,
        totalPausedSeconds: attempt.totalPausedSeconds + pausedDuration,
      },
    });

    return NextResponse.json({
      paused: false,
      pausedAt: null,
      totalPausedSeconds: updated.totalPausedSeconds,
    });
  } catch (error) {
    console.error("Failed to pause/resume exam:", error);
    return NextResponse.json(
      { error: "Failed to pause/resume exam" },
      { status: 500 }
    );
  }
}
