import { redirect } from "next/navigation";

export default async function HistoryAttemptPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  redirect(`/exam/${attemptId}/results`);
}
