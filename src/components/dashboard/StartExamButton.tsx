"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function StartExamButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleStart() {
    setLoading(true);
    try {
      const res = await fetch("/api/exam/start", { method: "POST" });
      const data = await res.json();
      if (data.attemptId) {
        router.push(`/exam/${data.attemptId}`);
      }
    } catch (error) {
      console.error("Failed to start exam:", error);
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleStart}
      disabled={loading}
      className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm disabled:opacity-50"
    >
      {loading ? "Starting..." : "Start New Exam"}
    </button>
  );
}
