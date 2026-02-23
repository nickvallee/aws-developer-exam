"use client";

import { useState, useEffect, useCallback } from "react";

interface TimerProps {
  startedAt: string;
  timeLimitSeconds: number;
  totalPausedSeconds: number;
  paused: boolean;
  onTimeUp: () => void;
}

export default function Timer({
  startedAt,
  timeLimitSeconds,
  totalPausedSeconds,
  paused,
  onTimeUp,
}: TimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(timeLimitSeconds);

  const calculateRemaining = useCallback(() => {
    const start = new Date(startedAt).getTime();
    const now = Date.now();
    const elapsed = Math.floor((now - start) / 1000);
    return Math.max(0, timeLimitSeconds - (elapsed - totalPausedSeconds));
  }, [startedAt, timeLimitSeconds, totalPausedSeconds]);

  useEffect(() => {
    setSecondsLeft(calculateRemaining());

    if (paused) return;

    const interval = setInterval(() => {
      const remaining = calculateRemaining();
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        onTimeUp();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [calculateRemaining, onTimeUp, paused]);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const isLow = secondsLeft < 300; // under 5 minutes

  return (
    <div
      className={`font-mono text-lg font-bold tabular-nums ${
        paused
          ? "text-yellow-600"
          : isLow
            ? "text-red-500 animate-pulse"
            : "text-gray-700"
      }`}
    >
      {hours > 0 && `${hours}:`}
      {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      {paused && <span className="ml-2 text-sm font-medium">PAUSED</span>}
    </div>
  );
}
