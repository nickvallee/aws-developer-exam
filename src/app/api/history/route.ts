import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const attempts = await prisma.examAttempt.findMany({
      where: { completedAt: { not: null } },
      orderBy: { completedAt: "desc" },
      select: {
        id: true,
        startedAt: true,
        completedAt: true,
        totalScore: true,
        rawScore: true,
        totalQuestions: true,
        passed: true,
        domain1Score: true,
        domain2Score: true,
        domain3Score: true,
        domain4Score: true,
      },
    });

    return NextResponse.json(attempts);
  } catch (error) {
    console.error("Failed to get history:", error);
    return NextResponse.json(
      { error: "Failed to get history" },
      { status: 500 }
    );
  }
}
