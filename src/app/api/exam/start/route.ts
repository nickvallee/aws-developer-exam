import { NextResponse } from "next/server";
import { createExamAttempt } from "@/lib/exam-engine";

export async function POST() {
  try {
    const attemptId = await createExamAttempt();
    return NextResponse.json({ attemptId });
  } catch (error) {
    console.error("Failed to start exam:", error);
    return NextResponse.json(
      { error: "Failed to start exam" },
      { status: 500 }
    );
  }
}
